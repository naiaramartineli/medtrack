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
import { DoseCard } from '../components';
import {
  getAllMedications,
  getTodayDoses,
  registerDose
} from '../database/Database';
import styles from './styles/ReminderScreenStyles';

export default function ReminderScreen({ navigation }) {
  const [doses, setDoses] = useState([]);
  const [medications, setMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    taken: 0,
    pending: 0,
    lowStock: 0,
    active: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [todayDosesData, allMedications] = await Promise.all([
        getTodayDoses(),
        getAllMedications()
      ]);
      
      // Filtra apenas medicamentos ativos para os lembretes
      const activeMedications = allMedications.filter(m => m.status);
      
      // Processa as doses do dia
      const processedDoses = todayDosesData.map(dose => {
        const medication = activeMedications.find(m => m.id === dose.medication_id);
        if (!medication) return null;
        
        const stock = medication.stock || 0;
        let stockStatus = 'ADEQUADO';
        if (stock <= 2) stockStatus = 'CRITICO';
        else if (stock <= 5) stockStatus = 'BAIXO';
        
        const taken = dose.taken_time ? 1 : 0;
        const remaining = Math.max(stock - taken, 0);
        
        return {
          id: dose.id,
          medication_id: dose.medication_id,
          name: medication.name,
          dosage: medication.dosage,
          type: medication.type,
          stock: stock,
          remaining: remaining,
          taken: taken,
          scheduled_time: dose.scheduled_time,
          taken_time: dose.taken_time,
          dose_status: dose.status,
          stockStatus: stockStatus,
          time: dose.scheduled_time ? 
            new Date(dose.scheduled_time).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit'
            }) : '--:--'
        };
      }).filter(Boolean); // Remove valores nulos
      
      // Calcula estatísticas
      const takenCount = processedDoses.filter(d => d.taken_time).length;
      const pendingCount = processedDoses.filter(d => !d.taken_time).length;
      const lowStockCount = activeMedications.filter(m => m.stock <= 5).length;
      
      setDoses(processedDoses);
      setMedications(activeMedications);
      setStats({
        total: activeMedications.length,
        taken: takenCount,
        pending: pendingCount,
        lowStock: lowStockCount,
        active: activeMedications.length
      });
      
    } catch (error) {
      console.error('Error loading reminder data:', error);
      Alert.alert(
        'Erro', 
        'Não foi possível carregar os lembretes',
        [{ text: 'Tentar Novamente', onPress: () => loadData() }]
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleDoseAction = async (dose, action) => {
    try {
      // Verifica se pode tomar a dose (tem estoque)
      if (action === 'tomado' && dose.stock <= 0) {
        Alert.alert('Estoque Insuficiente', 'Não é possível registrar dose sem estoque.');
        return;
      }

      const result = await registerDose({
        medication_id: dose.medication_id,
        status: action,
        scheduled_time: dose.scheduled_time || new Date().toISOString()
      });

      if (result.success) {
        Alert.alert(
          'Sucesso', 
          action === 'tomado' ? 'Dose registrada com sucesso!' : 'Dose ignorada',
          [{ text: 'OK', onPress: () => loadData() }]
        );
      } else {
        Alert.alert('Erro', result.message || 'Não foi possível registrar a dose');
      }
    } catch (error) {
      console.error('Error recording dose:', error);
      Alert.alert('Erro', 'Não foi possível registrar a dose');
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const formatTodayDate = () => {
    const today = new Date();
    return today.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
    });
  };

  const getUpcomingMedications = () => {
    return medications
      .filter(med => med.next_dose)
      .sort((a, b) => {
        const timeA = a.next_dose ? parseInt(a.next_dose.split(':')[0]) : 24;
        const timeB = b.next_dose ? parseInt(b.next_dose.split(':')[0]) : 24;
        return timeA - timeB;
      })
      .slice(0, 3); // Limita a 3 medicamentos
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>MedTrack</Text>
          <Text style={styles.screenTitle}>LEMBRETES</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E8B57" />
          <Text style={styles.loadingText}>Carregando lembretes...</Text>
        </View>
      </View>
    );
  }

  const upcomingMedications = getUpcomingMedications();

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
        <View style={styles.headerContent}>
          <Text style={styles.title}>MedTrack</Text>
          <Text style={styles.screenTitle}>LEMBRETES</Text>
        </View>
      </View>

      <View style={styles.greetingContainer}>
        <FontAwesome5 name="sun" size={24} color="#FFA500" />
        <Text style={styles.greetingText}>
          {getGreeting()}! Hora de cuidar da saúde
        </Text>
      </View>

      <View style={styles.dateContainer}>
        <FontAwesome5 name="calendar-alt" size={18} color="#666" />
        <Text style={styles.dateText}>{formatTodayDate()}</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <FontAwesome5 name="pills" size={20} color="#2E8B57" />
            <Text style={styles.statNumber}>{stats.active}</Text>
            <Text style={styles.statLabel}>Ativos</Text>
          </View>
          
          <View style={styles.statCard}>
            <FontAwesome5 name="check-circle" size={20} color="#28A745" />
            <Text style={styles.statNumber}>{stats.taken}</Text>
            <Text style={styles.statLabel}>Tomados</Text>
          </View>
          
          <View style={styles.statCard}>
            <FontAwesome5 name="clock" size={20} color="#FFA500" />
            <Text style={styles.statNumber}>{stats.pending}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
          
          <View style={styles.statCard}>
            <FontAwesome5 name="exclamation-triangle" size={20} color="#DC3545" />
            <Text style={styles.statNumber}>{stats.lowStock}</Text>
            <Text style={styles.statLabel}>Estoque Baixo</Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        {doses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome5 name="bell-slash" size={64} color="#e0e0e0" />
            <Text style={styles.emptyTitle}>Nenhum lembrete para hoje</Text>
            <Text style={styles.emptyText}>
              Você não tem medicamentos agendados para hoje.
              Aproveite para descansar!
            </Text>
            
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('MEDICAMENTOS')}
            >
              <FontAwesome5 name="capsules" size={16} color="#2E8B57" />
              <Text style={styles.addButtonText}>Ver meus medicamentos</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="clock" size={18} color="#2E8B57" />
              <Text style={styles.sectionTitle}>Lembretes do Dia</Text>
              <Text style={styles.sectionCount}>({doses.length})</Text>
            </View>
            
            {doses.map((dose) => (
              <DoseCard
                key={dose.id}
                dose={dose}
                onTaken={() => handleDoseAction(dose, 'tomado')}
                onIgnored={() => handleDoseAction(dose, 'ignorado')}
                isDisabled={dose.taken_time || dose.dose_status === 'tomado'}
              />
            ))}
          </>
        )}

        {upcomingMedications.length > 0 && (
          <View style={styles.medicationsSection}>
            <View style={styles.sectionHeader}>
              <FontAwesome5 name="capsules" size={18} color="#4A90E2" />
              <Text style={styles.sectionTitle}>Próximas Doses</Text>
            </View>
            
            <View style={styles.medicationsList}>
              {upcomingMedications.map((med) => (
                <TouchableOpacity 
                  key={med.id}
                  style={styles.medicationItem}
                  onPress={() => navigation.navigate('Details', { medicationId: med.id })}
                >
                  <View style={styles.medicationInfo}>
                    <Text style={styles.medicationName} numberOfLines={1}>
                      {med.name}
                    </Text>
                    <Text style={styles.medicationDosage}>
                      {med.dosage} • {med.type}
                    </Text>
                  </View>
                  <View style={styles.medicationTime}>
                    <FontAwesome5 name="clock" size={14} color="#666" />
                    <Text style={styles.timeText}>{med.next_dose || '--:--'}</Text>
                  </View>
                </TouchableOpacity>
              ))}
              
              {medications.length > 3 && (
                <TouchableOpacity 
                  style={styles.viewAllButton}
                  onPress={() => navigation.navigate('MEDICAMENTOS')}
                >
                  <Text style={styles.viewAllText}>
                    Ver todos os {medications.length} medicamentos
                  </Text>
                  <FontAwesome5 name="chevron-right" size={14} color="#2E8B57" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
}