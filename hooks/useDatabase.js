import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { initDatabase } from '../database/Database';
import MedicationService from '../services/MedicationService';

/**
 * Hook personalizado para gerenciar operações do banco de dados
 */
export const useDatabase = () => {
  const [dbInitialized, setDbInitialized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Inicializa o banco de dados quando o hook é usado
  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      setLoading(true);
      await initDatabase();
      setDbInitialized(true);
      console.log('Banco de dados inicializado com sucesso');
    } catch (err) {
      console.error('Erro ao inicializar banco de dados:', err);
      setError(err);
      Alert.alert(
        'Erro de Banco de Dados',
        'Não foi possível inicializar o banco de dados. O app pode não funcionar corretamente.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Registra uma dose como tomada
   */
  const takeDose = async (medicationId) => {
    try {
      setLoading(true);
      const result = await MedicationService.takeDose(medicationId);
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      return result;
    } catch (err) {
      console.error('Erro ao tomar dose:', err);
      setError(err);
      return {
        success: false,
        message: err.message || 'Erro ao registrar dose'
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Ignora uma dose
   */
  const ignoreDose = async (medicationId) => {
    try {
      setLoading(true);
      const result = await MedicationService.ignoreDose(medicationId);
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      return result;
    } catch (err) {
      console.error('Erro ao ignorar dose:', err);
      setError(err);
      return {
        success: false,
        message: err.message || 'Erro ao ignorar dose'
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Atualiza estoque manualmente
   */
  const updateStock = async (medicationId, newStock, reason) => {
    try {
      setLoading(true);
      const result = await MedicationService.updateStockManually(medicationId, newStock, reason);
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      return result;
    } catch (err) {
      console.error('Erro ao atualizar estoque:', err);
      setError(err);
      return {
        success: false,
        message: err.message || 'Erro ao atualizar estoque'
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Obtém lembretes do dia
   */
  const getReminders = async () => {
    try {
      setLoading(true);
      const result = await MedicationService.getDailyReminders();
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      return result;
    } catch (err) {
      console.error('Erro ao obter lembretes:', err);
      setError(err);
      return {
        success: false,
        message: 'Erro ao carregar lembretes',
        data: [],
        count: 0
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Obtém estatísticas do sistema
   */
  const getStats = async () => {
    try {
      setLoading(true);
      const result = await MedicationService.getSystemStats();
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      return result;
    } catch (err) {
      console.error('Erro ao obter estatísticas:', err);
      setError(err);
      return {
        success: false,
        message: 'Erro ao carregar estatísticas',
        data: {}
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Recalcula todas as próximas doses
   */
  const recalculateDoses = async () => {
    try {
      setLoading(true);
      const result = await MedicationService.recalculateAllNextDoses();
      
      if (!result.success) {
        throw new Error(result.message);
      }
      
      return result;
    } catch (err) {
      console.error('Erro ao recalcular doses:', err);
      setError(err);
      return {
        success: false,
        message: 'Erro ao recalcular doses',
        updatedCount: 0
      };
    } finally {
      setLoading(false);
    }
  };

  return {
    // Estado
    dbInitialized,
    loading,
    error,
    
    // Métodos
    initializeDatabase,
    takeDose,
    ignoreDose,
    updateStock,
    getReminders,
    getStats,
    recalculateDoses,
    
    // Funções auxiliares
    resetError: () => setError(null)
  };
};

/**
 * Hook específico para medicamentos
 */
export const useMedications = () => {
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadMedications = async () => {
    try {
      setLoading(true);
      const { getAllMedications } = await import('../database/Database');
      const data = await getAllMedications();
      setMedications(data);
      setError(null);
      return data;
    } catch (err) {
      console.error('Erro ao carregar medicamentos:', err);
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const refreshMedications = async () => {
    return await loadMedications();
  };

  return {
    medications,
    loading,
    error,
    loadMedications,
    refreshMedications
  };
};

/**
 * Hook específico para histórico
 */
export const useHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHistory = async (limit = 50) => {
    try {
      setLoading(true);
      const { getHistory } = await import('../database/Database');
      const data = await getHistory(limit);
      setHistory(data);
      setError(null);
      return data;
    } catch (err) {
      console.error('Erro ao carregar histórico:', err);
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  };

  return {
    history,
    loading,
    error,
    loadHistory
  };
};