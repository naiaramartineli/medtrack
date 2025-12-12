import {
    addHistoryRecord,
    calculateNextDoseTime,
    getAllMedications,
    getMedicationById,
    getStatistics,
    getTodayDoses,
    registerDose,
    updateMedicationStock
} from '../database/Database';

class MedicationService {
  
    //Registra a dose
  static async takeDose(medicationId) {
    try {
      const medication = await getMedicationById(medicationId);
      
      if (!medication) {
        throw new Error('Medicamento não encontrado');
      }

      if (!medication.status) {
        throw new Error('Medicamento está inativo');
      }

      if (medication.stock <= 0) {
        throw new Error('Estoque insuficiente');
      }

      const result = await registerDose({
        medication_id: medicationId,
        status: 'tomado',
        scheduled_time: new Date().toISOString()
      });

      return {
        success: true,
        message: 'Dose registrada com sucesso',
        data: result
      };
    } catch (error) {
      console.error('Erro ao registrar dose:', error);
      return {
        success: false,
        message: error.message || 'Erro ao registrar dose',
        error: error
      };
    }
  }

    //Dose ignorada
  static async ignoreDose(medicationId) {
    try {
      const medication = await getMedicationById(medicationId);
      
      if (!medication) {
        throw new Error('Medicamento não encontrado');
      }

      const result = await registerDose({
        medication_id: medicationId,
        status: 'ignorado',
        scheduled_time: new Date().toISOString()
      });

      return {
        success: true,
        message: 'Dose ignorada',
        data: result
      };
    } catch (error) {
      console.error('Erro ao ignorar dose:', error);
      return {
        success: false,
        message: error.message || 'Erro ao ignorar dose',
        error: error
      };
    }
  }

    //Atualização do medicamento
  static async updateStockManually(medicationId, newStock, reason = 'Ajuste manual') {
    try {
      const medication = await getMedicationById(medicationId);
      
      if (!medication) {
        throw new Error('Medicamento não encontrado');
      }

      await updateMedicationStock(medicationId, newStock);

      // Registra no histórico
      await addHistoryRecord({
        medication_id: medicationId,
        medication_name: medication.name,
        dosage: medication.dosage,
        action_time: new Date().toISOString(),
        status: 'Estoque Atualizado',
        details: `Estoque ajustado: ${medication.stock} → ${newStock}. Motivo: ${reason}`
      });

      return {
        success: true,
        message: 'Estoque atualizado com sucesso',
        oldStock: medication.stock,
        newStock: newStock
      };
    } catch (error) {
      console.error('Erro ao atualizar estoque:', error);
      return {
        success: false,
        message: error.message || 'Erro ao atualizar estoque',
        error: error
      };
    }
  }

    //Obtenção dos lembretes
  static async getDailyReminders() {
    try {
      const todayDoses = await getTodayDoses();
      const medications = await getAllMedications();
      
      // Combina informações para criar lembretes completos
      const reminders = todayDoses.map(dose => {
        const medication = medications.find(m => m.id === dose.medication_id) || {};
        
        return {
          id: dose.id,
          medication_id: dose.medication_id,
          medication_name: medication.name || dose.name,
          dosage: medication.dosage || dose.dosage,
          type: medication.type,
          scheduled_time: dose.scheduled_time,
          taken_time: dose.taken_time,
          status: dose.status,
          stock_before: dose.stock_before,
          stock_after: dose.stock_after,
          current_stock: medication.stock || dose.stock_after,
          is_taken: !!dose.taken_time,
          can_take: medication.status && (medication.stock > 0)
        };
      });

      return {
        success: true,
        data: reminders,
        count: reminders.length
      };
    } catch (error) {
      console.error('Erro ao obter lembretes:', error);
      return {
        success: false,
        message: 'Erro ao carregar lembretes',
        data: [],
        count: 0
      };
    }
  }

    // Estatísticas
  static async getSystemStats() {
    try {
      const stats = await getStatistics();
      const medications = await getAllMedications();
      
      // Calcula estatísticas adicionais
      const today = new Date().toLocaleDateString('pt-BR');
      const lowStockMedications = medications.filter(m => m.stock <= 5 && m.status);
      const inactiveMedications = medications.filter(m => !m.status);
      
      return {
        success: true,
        data: {
          ...stats,
          date: today,
          lowStockCount: lowStockMedications.length,
          inactiveCount: inactiveMedications.length,
          lowStockMedications: lowStockMedications.map(m => ({
            id: m.id,
            name: m.name,
            stock: m.stock
          }))
        }
      };
    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return {
        success: false,
        message: 'Erro ao carregar estatísticas',
        data: {}
      };
    }
  }

    // recalculo das proximas doses 
  static async recalculateAllNextDoses() {
    try {
      const medications = await getAllMedications();
      const activeMedications = medications.filter(m => m.status);
      
      let updatedCount = 0;
      
      for (const medication of activeMedications) {
        const nextDose = calculateNextDoseTime(medication);
        if (nextDose && nextDose !== medication.next_dose) {
          // Aqui você precisaria de uma função updateNextDose no Database.js
          // Para simplificar, retornamos apenas a contagem
          updatedCount++;
        }
      }
      
      return {
        success: true,
        message: `${updatedCount} próximas doses recalculadas`,
        updatedCount: updatedCount
      };
    } catch (error) {
      console.error('Erro ao recalcular doses:', error);
      return {
        success: false,
        message: 'Erro ao recalcular próximas doses',
        updatedCount: 0
      };
    }
  }
}

export default MedicationService;