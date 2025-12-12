import * as SQLite from 'expo-sqlite';

// Abre o banco de dados
const db = SQLite.openDatabase('medtrack.db');

// Inicializa o banco de dados com suas tabelas
export const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      // Ativa foreign keys
      tx.executeSql('PRAGMA foreign_keys = ON;', [], 
        () => console.log('Foreign keys ativadas'),
        (_, error) => console.error('Erro ao ativar foreign keys:', error)
      );

      // Cria tabela medications
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS medications (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          dosage TEXT NOT NULL,
          type TEXT NOT NULL,
          stock INTEGER NOT NULL,
          frequency TEXT NOT NULL,
          interval_hours INTEGER,
          start_hour INTEGER,
          next_dose TEXT,
          status INTEGER DEFAULT 1,
          observations TEXT,
          created_at DATETIME DEFAULT (datetime('now'))
        )`,
        [],
        () => console.log('Tabela medications criada/verificada'),
        (_, error) => {
          console.error('Erro ao criar tabela medications:', error);
          reject(error);
        }
      );

      // Cria tabela doses
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS doses (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          medication_id INTEGER NOT NULL,
          scheduled_time DATETIME NOT NULL,
          taken_time DATETIME,
          status TEXT NOT NULL,
          stock_before INTEGER,
          stock_after INTEGER,
          created_at DATETIME DEFAULT (datetime('now')),
          FOREIGN KEY (medication_id) REFERENCES medications(id) ON DELETE CASCADE
        )`,
        [],
        () => console.log('Tabela doses criada/verificada'),
        (_, error) => {
          console.error('Erro ao criar tabela doses:', error);
          reject(error);
        }
      );

      // Cria tabela history
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          medication_id INTEGER NOT NULL,
          medication_name TEXT NOT NULL,
          dosage TEXT NOT NULL,
          action_time DATETIME NOT NULL,
          status TEXT NOT NULL,
          details TEXT,
          created_at DATETIME DEFAULT (datetime('now'))
        )`,
        [],
        () => {
          console.log('Tabela history criada/verificada');
          resolve();
        },
        (_, error) => {
          console.error('Erro ao criar tabela history:', error);
          reject(error);
        }
      );
    }, 
    (error) => {
      console.error('Erro na transação de inicialização:', error);
      reject(error);
    },
    () => {
      console.log('Banco de dados inicializado com sucesso');
    });
  });
};

// ============================================================================
// OPERAÇÕES PARA MEDICAMENTOS 
// ============================================================================

export const getAllMedications = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM medications ORDER BY name',
        [],
        (_, { rows }) => {
          const medications = rows._array.map(med => ({
            ...med,
            status: med.status === 1 // Converte 1/0 para true/false
          }));
          resolve(medications);
        },
        (_, error) => {
          console.error('Erro ao buscar medicamentos:', error);
          reject(error);
        }
      );
    });
  });
};

export const getActiveMedications = () => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM medications WHERE status = 1 ORDER BY name',
        [],
        (_, { rows }) => {
          const medications = rows._array.map(med => ({
            ...med,
            status: true
          }));
          resolve(medications);
        },
        (_, error) => {
          console.error('Erro ao buscar medicamentos ativos:', error);
          reject(error);
        }
      );
    });
  });
};

export const getMedicationById = (id) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM medications WHERE id = ?',
        [id],
        (_, { rows }) => {
          if (rows.length > 0) {
            const medication = rows._array[0];
            medication.status = medication.status === 1; // Converte para boolean
            resolve(medication);
          } else {
            resolve(null);
          }
        },
        (_, error) => {
          console.error('Erro ao buscar medicamento por ID:', error);
          reject(error);
        }
      );
    });
  });
};

export const addMedication = (medication) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO medications 
        (name, dosage, type, stock, frequency, interval_hours, start_hour, next_dose, status, observations) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          medication.name,
          medication.dosage,
          medication.type,
          medication.stock,
          medication.frequency,
          medication.interval_hours,
          medication.start_hour,
          medication.next_dose,
          medication.status ? 1 : 0,
          medication.observations || ''
        ],
        (_, { insertId }) => {
          console.log('Medicamento adicionado com ID:', insertId);
          resolve(insertId);
        },
        (_, error) => {
          console.error('Erro ao adicionar medicamento:', error);
          reject(error);
        }
      );
    });
  });
};

export const updateMedication = (id, medication) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `UPDATE medications SET 
        name = ?, dosage = ?, type = ?, stock = ?, frequency = ?, 
        interval_hours = ?, start_hour = ?, next_dose = ?, status = ?, observations = ? 
        WHERE id = ?`,
        [
          medication.name,
          medication.dosage,
          medication.type,
          medication.stock,
          medication.frequency,
          medication.interval_hours,
          medication.start_hour,
          medication.next_dose,
          medication.status ? 1 : 0,
          medication.observations || '',
          id
        ],
        (_, { rowsAffected }) => {
          console.log('Medicamento atualizado. Linhas afetadas:', rowsAffected);
          resolve(rowsAffected);
        },
        (_, error) => {
          console.error('Erro ao atualizar medicamento:', error);
          reject(error);
        }
      );
    });
  });
};

export const deleteMedication = (id) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'DELETE FROM medications WHERE id = ?',
        [id],
        (_, { rowsAffected }) => {
          console.log('Medicamento excluído. Linhas afetadas:', rowsAffected);
          resolve(rowsAffected);
        },
        (_, error) => {
          console.error('Erro ao excluir medicamento:', error);
          reject(error);
        }
      );
    });
  });
};

// ============================================================================
// OPERAÇÕES PARA DOSES - REGISTRO/UPDATE DE DOSES
// ============================================================================

export const registerDose = async (doseData) => {
  return new Promise(async (resolve, reject) => {
    try {
      // 1. Primeiro, obtém o medicamento para verificar estoque
      const medication = await getMedicationById(doseData.medication_id);
      
      if (!medication) {
        throw new Error('Medicamento não encontrado');
      }

      if (medication.stock <= 0 && doseData.status === 'tomado') {
        throw new Error('Estoque insuficiente para registrar dose');
      }

      // 2. Calcula novo estoque se a dose foi tomada
      const newStock = doseData.status === 'tomado' 
        ? medication.stock - 1 
        : medication.stock;

      // 3. Inicia transação para garantir consistência
      db.transaction(tx => {
        // 4. Insere registro da dose
        tx.executeSql(
          `INSERT INTO doses 
          (medication_id, scheduled_time, taken_time, status, stock_before, stock_after) 
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            doseData.medication_id,
            doseData.scheduled_time || new Date().toISOString(),
            doseData.status === 'tomado' ? new Date().toISOString() : null,
            doseData.status,
            medication.stock,
            newStock
          ],
          async (_, { insertId }) => {
            try {
              // 5. Atualiza estoque do medicamento se dose foi tomada
              if (doseData.status === 'tomado') {
                await updateMedicationStock(doseData.medication_id, newStock);
              }

              // 6. Registra no histórico
              await addHistoryRecord({
                medication_id: doseData.medication_id,
                medication_name: medication.name,
                dosage: medication.dosage,
                action_time: new Date().toISOString(),
                status: doseData.status === 'tomado' ? 'Tomado' : 'Ignorado',
                details: doseData.status === 'tomado' 
                  ? `Tomado às ${new Date().getHours().toString().padStart(2, '0')}:${new Date().getMinutes().toString().padStart(2, '0')}\nEstoque atualizado: ${medication.stock} → ${newStock}`
                  : 'Dose ignorada'
              });

              resolve({
                success: true,
                doseId: insertId,
                newStock: newStock,
                medication: {
                  ...medication,
                  stock: newStock
                }
              });
            } catch (error) {
              reject(error);
            }
          },
          (_, error) => {
            console.error('Erro ao registrar dose:', error);
            reject(error);
          }
        );
      });
    } catch (error) {
      console.error('Erro no processo de registro de dose:', error);
      reject(error);
    }
  });
};

export const updateMedicationStock = (medicationId, newStock) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        'UPDATE medications SET stock = ? WHERE id = ?',
        [newStock, medicationId],
        (_, { rowsAffected }) => {
          console.log(`Estoque do medicamento ${medicationId} atualizado para ${newStock}`);
          resolve(rowsAffected);
        },
        (_, error) => {
          console.error('Erro ao atualizar estoque:', error);
          reject(error);
        }
      );
    });
  });
};

export const getTodayDoses = () => {
  return new Promise((resolve, reject) => {
    const today = new Date().toISOString().split('T')[0];
    
    db.transaction(tx => {
      tx.executeSql(
        `SELECT d.*, m.name, m.dosage, m.type, m.stock, m.status
         FROM doses d 
         JOIN medications m ON d.medication_id = m.id 
         WHERE DATE(d.scheduled_time) = DATE(?)
         AND m.status = 1
         ORDER BY d.scheduled_time`,
        [today],
        (_, { rows }) => {
          const doses = rows._array.map(dose => ({
            ...dose,
            status: dose.status === 1
          }));
          resolve(doses);
        },
        (_, error) => {
          console.error('Erro ao buscar doses do dia:', error);
          reject(error);
        }
      );
    });
  });
};


export const getMedicationDoses = (medicationId) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM doses 
         WHERE medication_id = ? 
         ORDER BY scheduled_time DESC`,
        [medicationId],
        (_, { rows }) => resolve(rows._array),
        (_, error) => {
          console.error('Erro ao buscar doses do medicamento:', error);
          reject(error);
        }
      );
    });
  });
};

// ============================================================================
// OPERAÇÕES PARA HISTÓRICO 
// ============================================================================

//add registro no histórico
export const addHistoryRecord = (historyData) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO history 
        (medication_id, medication_name, dosage, action_time, status, details) 
        VALUES (?, ?, ?, ?, ?, ?)`,
        [
          historyData.medication_id,
          historyData.medication_name,
          historyData.dosage,
          historyData.action_time,
          historyData.status,
          historyData.details || ''
        ],
        (_, { insertId }) => {
          console.log('Registro histórico adicionado com ID:', insertId);
          resolve(insertId);
        },
        (_, error) => {
          console.error('Erro ao adicionar registro histórico:', error);
          reject(error);
        }
      );
    });
  });
};

//histórioco de ações 
export const getHistory = (limit = 100) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM history 
         ORDER BY action_time DESC 
         LIMIT ?`,
        [limit],
        (_, { rows }) => resolve(rows._array),
        (_, error) => {
          console.error('Erro ao buscar histórico:', error);
          reject(error);
        }
      );
    });
  });
};

//histórico
export const getMedicationHistory = (medicationId) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `SELECT * FROM history 
         WHERE medication_id = ? 
         ORDER BY action_time DESC`,
        [medicationId],
        (_, { rows }) => resolve(rows._array),
        (_, error) => {
          console.error('Erro ao buscar histórico do medicamento:', error);
          reject(error);
        }
      );
    });
  });
};

// ============================================================================
// FUNÇÕES AUXILIARES E UTILITÁRIAS
// ============================================================================

//calculo da proxima dose 
export const calculateNextDoseTime = (medication) => {
  if (!medication.start_hour || !medication.interval_hours) {
    return '';
  }

  const now = new Date();
  const currentHour = now.getHours();
  const startHour = parseInt(medication.start_hour);
  const interval = parseInt(medication.interval_hours);

  // Encontra a próxima hora baseada no intervalo
  let nextHour = startHour;
  while (nextHour <= currentHour) {
    nextHour += interval;
  }

  // Ajusta para o próximo dia se necessário
  if (nextHour >= 24) {
    nextHour = nextHour % 24;
  }

  return `${nextHour.toString().padStart(2, '0')}:00`;
};

export const scheduleFutureDoses = async (medicationId, daysAhead = 7) => {
  try {
    const medication = await getMedicationById(medicationId);
    if (!medication || !medication.status) {
      return [];
    }

    const scheduledDoses = [];
    const now = new Date();
    
    for (let day = 0; day < daysAhead; day++) {
      const currentDate = new Date(now);
      currentDate.setDate(currentDate.getDate() + day);
      
      if (medication.frequency === 'hora' && medication.interval_hours) {
        const interval = parseInt(medication.interval_hours);
        const startHour = parseInt(medication.start_hour);
        
        // Calcula múltiplos do intervalo até 24h
        for (let hour = startHour; hour < 24; hour += interval) {
          const doseTime = new Date(currentDate);
          doseTime.setHours(hour, 0, 0, 0);
          
          // Não agenda doses no passado
          if (doseTime > now) {
            const doseId = await scheduleDose(medicationId, doseTime);
            scheduledDoses.push(doseId);
          }
        }
      }
    }
    
    return scheduledDoses;
  } catch (error) {
    console.error('Erro ao agendar doses futuras:', error);
    return [];
  }
};

const scheduleDose = (medicationId, scheduledTime) => {
  return new Promise((resolve, reject) => {
    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO doses (medication_id, scheduled_time, status) 
         VALUES (?, ?, 'agendada')`,
        [medicationId, scheduledTime.toISOString()],
        (_, { insertId }) => resolve(insertId),
        (_, error) => {
          console.error('Erro ao agendar dose:', error);
          reject(error);
        }
      );
    });
  });
};

export const cleanupOldDoses = () => {
  return new Promise((resolve, reject) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    db.transaction(tx => {
      tx.executeSql(
        'DELETE FROM doses WHERE scheduled_time < ? AND status != "pendente"',
        [thirtyDaysAgo.toISOString()],
        (_, { rowsAffected }) => {
          console.log(`${rowsAffected} doses antigas removidas`);
          resolve(rowsAffected);
        },
        (_, error) => {
          console.error('Erro ao limpar doses antigas:', error);
          reject(error);
        }
      );
    });
  });
};

export const getStatistics = async () => {
  try {
    // Executa múltiplas queries em uma transação
    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        let stats = {
          totalMedications: 0,
          activeMedications: 0,
          lowStockMedications: 0,
          dosesToday: 0,
          dosesTakenToday: 0
        };

        // 1. Total de medicamentos
        tx.executeSql(
          'SELECT COUNT(*) as count FROM medications',
          [],
          (_, { rows }) => {
            stats.totalMedications = rows._array[0].count;
          }
        );

        // 2. Medicamentos ativos
        tx.executeSql(
          'SELECT COUNT(*) as count FROM medications WHERE status = 1',
          [],
          (_, { rows }) => {
            stats.activeMedications = rows._array[0].count;
          }
        );

        // 3. Medicamentos com estoque baixo (≤ 5)
        tx.executeSql(
          'SELECT COUNT(*) as count FROM medications WHERE stock <= 5 AND status = 1',
          [],
          (_, { rows }) => {
            stats.lowStockMedications = rows._array[0].count;
          }
        );

        // 4. Doses de hoje
        const today = new Date().toISOString().split('T')[0];
        tx.executeSql(
          'SELECT COUNT(*) as count FROM doses WHERE DATE(scheduled_time) = DATE(?)',
          [today],
          (_, { rows }) => {
            stats.dosesToday = rows._array[0].count;
          }
        );

        // 5. Doses tomadas hoje
        tx.executeSql(
          'SELECT COUNT(*) as count FROM doses WHERE DATE(scheduled_time) = DATE(?) AND status = "tomado"',
          [today],
          (_, { rows }) => {
            stats.dosesTakenToday = rows._array[0].count;
            resolve(stats);
          }
        );
      }, 
      (error) => reject(error));
    });
  } catch (error) {
    console.error('Erro ao obter estatísticas:', error);
    return {
      totalMedications: 0,
      activeMedications: 0,
      lowStockMedications: 0,
      dosesToday: 0,
      dosesTakenToday: 0
    };
  }
};

export default db;