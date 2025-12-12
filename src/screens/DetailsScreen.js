import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import {
  deleteMedication,
  getMedicationById,
  getMedicationDoses,
  getMedicationHistory,
  updateMedicationStock
} from '../database/Database';
import styles from './styles/DetailsScreenStyles';

export default function DetailsScreen({ navigation, route }) {
  const { medicationId } = route.params;
  const [medication, setMedication] = useState(null);
  const [doses, setDoses] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('details'); // 'details', 'doses', 'history'

  useEffect(() => {
    if (medicationId) {
      loadMedicationData();
    }
  }, [medicationId]);

  const loadMedicationData = async () => {
    try {
      setLoading(true);
      
      const [medData, dosesData, historyData] = await Promise.all([
        getMedicationById(medicationId),
        getMedicationDoses(medicationId),
        getMedicationHistory(medicationId)
      ]);
      
      setMedication(medData);
      setDoses(dosesData);
      setHistory(historyData);
    } catch (error) {
      console.error('Error loading medication details:', error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes do medicamento');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadMedicationData();
  };

  const handleEdit = () => {
    navigation.navigate('Register', { medicationId });
  };

  const handleDelete = () => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir "${medication?.name}"?\n\nEsta ação não pode ser desfeita e excluirá todos os registros relacionados.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await deleteMedication(medicationId);
              if (result > 0) {
                Alert.alert(
                  'Sucesso', 
                  'Medicamento excluído com sucesso!',
                  [{ text: 'OK', onPress: () => navigation.goBack() }]
                );
              } else {
                throw new Error('Não foi possível excluir o medicamento');
              }
            } catch (error) {
              console.error('Error deleting medication:', error);
              Alert.alert('Erro', error.message || 'Não foi possível excluir o medicamento');
            }
          }
        }
      ]
    );
  };

  const handleUpdateStock = () => {
    Alert.prompt(
      'Atualizar Estoque',
      `Digite a nova quantidade em estoque para "${medication?.name}":`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Atualizar', 
          onPress: async (newStock) => {
            if (!newStock || isNaN(newStock) || parseInt(newStock) < 0) {
              Alert.alert('Erro', 'Por favor, digite um número válido');
              return;
            }
            
            try {
              await updateMedicationStock(medicationId, parseInt(newStock));
              Alert.alert(
                'Sucesso', 
                `Estoque atualizado para ${newStock} unidades`,
                [{ text: 'OK', onPress: () => loadMedicationData() }]
              );
            } catch (error) {
              console.error('Error updating stock:', error);
              Alert.alert('Erro', 'Não foi possível atualizar o estoque');
            }
          }
        }
      ],
      'plain-text',
      medication?.stock?.toString() || '0'
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return '--/--/----';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    if (timeString.includes(':')) return timeString;
    
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return timeString;
    }
  };

  const getStatusColor = (status) => {
    return status ? '#28A745' : '#DC3545';
  };

  const getStatusIcon = (status) => {
    return status ? 'check-circle' : 'times-circle';
  };

  const getStockStatus = () => {
    if (!medication?.stock) return { text: 'Indisponível', color: '#666' };
    
    if (medication.stock === 0) {
      return { text: 'Sem Estoque', color: '#DC3545' };
    } else if (medication.stock <= 3) {
      return { text: 'Crítico', color: '#DC3545' };
    } else if (medication.stock <= 8) {
      return { text: 'Baixo', color: '#FFA500' };
    } else {
      return { text: 'Adequado', color: '#28A745' };
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>MedTrack</Text>
          <Text style={styles.screenTitle}>DETALHES</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E8B57" />
          <Text style={styles.loadingText}>Carregando detalhes...</Text>
        </View>
      </View>
    );
  }

  if (!medication) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>MedTrack</Text>
          <Text style={styles.screenTitle}>DETALHES</Text>
        </View>
        <View style={styles.errorContainer}>
          <FontAwesome5 name="exclamation-triangle" size={64} color="#FFA500" />
          <Text style={styles.errorTitle}>Medicamento não encontrado</Text>
          <Text style={styles.errorText}>
            O medicamento que você está tentando acessar não existe ou foi removido.
          </Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <FontAwesome5 name="arrow-left" size={16} color="#2E8B57" />
            <Text style={styles.backButtonText}>Voltar para a lista</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const stockStatus = getStockStatus();

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={['#2E8B57']}
          tintColor="#2E8B57"
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <FontAwesome5 name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>MedTrack</Text>
        <Text style={styles.screenTitle}>DETALHES</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.medHeader}>
          <Text style={styles.medName}>{medication.name.toUpperCase()}</Text>
          <View style={styles.medBadge}>
            <FontAwesome5 
              name={getStatusIcon(medication.status)} 
              size={14} 
              color={getStatusColor(medication.status)} 
            />
            <Text style={[styles.medStatus, { color: getStatusColor(medication.status) }]}>
              {medication.status ? 'ATIVO' : 'INATIVO'}
            </Text>
          </View>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'details' && styles.tabActive]}
            onPress={() => setActiveTab('details')}
          >
            <FontAwesome5 
              name="info-circle" 
              size={16} 
              color={activeTab === 'details' ? '#2E8B57' : '#666'} 
            />
            <Text style={[styles.tabText, activeTab === 'details' && styles.tabTextActive]}>
              Informações
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'doses' && styles.tabActive]}
            onPress={() => setActiveTab('doses')}
          >
            <FontAwesome5 
              name="history" 
              size={16} 
              color={activeTab === 'doses' ? '#2E8B57' : '#666'} 
            />
            <Text style={[styles.tabText, activeTab === 'doses' && styles.tabTextActive]}>
              Doses ({doses.length})
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'history' && styles.tabActive]}
            onPress={() => setActiveTab('history')}
          >
            <FontAwesome5 
              name="clipboard-list" 
              size={16} 
              color={activeTab === 'history' ? '#2E8B57' : '#666'} 
            />
            <Text style={[styles.tabText, activeTab === 'history' && styles.tabTextActive]}>
              Histórico ({history.length})
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'details' && (
          <>
            <View style={styles.detailsSection}>
              <Text style={styles.sectionTitle}>Informações Básicas</Text>
              
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Dosagem</Text>
                <Text style={styles.detailValue}>{medication.dosage}</Text>
              </View>

              <View style={styles.row}>
                <View style={styles.column}>
                  <Text style={styles.detailLabel}>Tipo</Text>
                  <Text style={styles.detailValue}>{medication.type}</Text>
                </View>
                <View style={styles.column}>
                  <Text style={styles.detailLabel}>Estoque</Text>
                  <TouchableOpacity onPress={handleUpdateStock}>
                    <View style={styles.stockContainer}>
                      <Text style={[styles.detailValue, { color: stockStatus.color }]}>
                        {medication.stock} unidades
                      </Text>
                      <View style={[styles.stockBadge, { backgroundColor: stockStatus.color }]}>
                        <Text style={styles.stockBadgeText}>{stockStatus.text}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Frequência</Text>
                <Text style={styles.detailValue}>
                  {medication.frequency === 'hora' ? 'Por hora' : 'Por vezes ao dia'}
                </Text>
              </View>

              <View style={styles.row}>
                <View style={styles.column}>
                  <Text style={styles.detailLabel}>Intervalo</Text>
                  <Text style={styles.detailValue}>{medication.interval_hours} horas</Text>
                </View>
                <View style={styles.column}>
                  <Text style={styles.detailLabel}>Hora Inicial</Text>
                  <Text style={styles.detailValue}>{medication.start_hour}:00</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Próxima Dose</Text>
                <View style={styles.nextDoseContainer}>
                  <FontAwesome5 name="clock" size={16} color="#2E8B57" />
                  <Text style={[styles.detailValue, { marginLeft: 8 }]}>
                    {medication.next_dose || 'Não agendada'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Cadastrado em</Text>
                <Text style={styles.detailValue}>{formatDate(medication.created_at)}</Text>
              </View>
            </View>

            {medication.observations && (
              <View style={styles.notesSection}>
                <Text style={styles.sectionTitle}>Observações</Text>
                <View style={styles.notesContainer}>
                  <Text style={styles.notesText}>{medication.observations}</Text>
                </View>
              </View>
            )}
          </>
        )}

        {activeTab === 'doses' && (
          <View style={styles.dosesSection}>
            <Text style={styles.sectionTitle}>Registro de Doses</Text>
            
            {doses.length === 0 ? (
              <View style={styles.emptyState}>
                <FontAwesome5 name="history" size={48} color="#ddd" />
                <Text style={styles.emptyStateText}>Nenhuma dose registrada</Text>
                <Text style={styles.emptyStateSubtext}>
                  As doses registradas aparecerão aqui
                </Text>
              </View>
            ) : (
              doses.map((dose, index) => (
                <View key={dose.id} style={styles.doseItem}>
                  <View style={styles.doseHeader}>
                    <Text style={styles.doseTime}>
                      {formatTime(dose.scheduled_time)}
                    </Text>
                    <View style={[
                      styles.doseStatus,
                      { backgroundColor: dose.status === 'tomado' ? '#28A745' : '#DC3545' }
                    ]}>
                      <Text style={styles.doseStatusText}>
                        {dose.status === 'tomado' ? 'TOMADO' : 'IGNORADO'}
                      </Text>
                    </View>
                  </View>
                  
                  {dose.taken_time && (
                    <Text style={styles.doseDetail}>
                      Tomado às {formatTime(dose.taken_time)}
                    </Text>
                  )}
                  
                  <Text style={styles.doseDetail}>
                    Estoque: {dose.stock_before} → {dose.stock_after}
                  </Text>
                  
                  <Text style={styles.doseDate}>
                    {formatDate(dose.created_at)}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 'history' && (
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Histórico de Ações</Text>
            
            {history.length === 0 ? (
              <View style={styles.emptyState}>
                <FontAwesome5 name="clipboard-list" size={48} color="#ddd" />
                <Text style={styles.emptyStateText}>Nenhum registro histórico</Text>
                <Text style={styles.emptyStateSubtext}>
                  As ações realizadas aparecerão aqui
                </Text>
              </View>
            ) : (
              history.map((record, index) => (
                <View key={record.id} style={styles.historyItem}>
                  <View style={styles.historyHeader}>
                    <Text style={styles.historyTime}>
                      {formatTime(record.action_time)}
                    </Text>
                    <Text style={[
                      styles.historyStatus,
                      { 
                        color: record.status === 'Tomado' ? '#28A745' : 
                               record.status === 'Ignorado' ? '#DC3545' : '#666'
                      }
                    ]}>
                      {record.status}
                    </Text>
                  </View>
                  
                  {record.details && (
                    <Text style={styles.historyDetail}>{record.details}</Text>
                  )}
                  
                  <Text style={styles.historyDate}>
                    {formatDate(record.action_time)}
                  </Text>
                </View>
              ))
            )}
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <FontAwesome5 name="edit" size={16} color="#fff" />
            <Text style={styles.editButtonText}> Editar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <FontAwesome5 name="trash-alt" size={16} color="#fff" />
            <Text style={styles.deleteButtonText}> Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}