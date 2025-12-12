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
import { MedicationCard } from '../components';
import { getActiveMedications, getAllMedications } from '../database/Database';
import styles from './styles/MedicationsScreenStyles';

export default function MedicationsScreen({ navigation }) {
  const [medications, setMedications] = useState([]);
  const [activeMedications, setActiveMedications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'active', 'inactive'

  useEffect(() => {
    loadMedications();
  }, []);

  const loadMedications = async () => {
    try {
      const [allMeds, activeMeds] = await Promise.all([
        getAllMedications(),
        getActiveMedications()
      ]);
      
      setMedications(allMeds);
      setActiveMedications(activeMeds);
    } catch (error) {
      console.error('Error loading medications:', error);
      Alert.alert(
        'Erro',
        'Não foi possível carregar os medicamentos. Tente novamente.',
        [{ text: 'OK', onPress: () => loadMedications() }]
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadMedications();
  };

  const getFilteredMedications = () => {
    switch (filter) {
      case 'active':
        return medications.filter(m => m.status);
      case 'inactive':
        return medications.filter(m => !m.status);
      default:
        return medications;
    }
  };

  const getMedicationStats = () => {
    const total = medications.length;
    const active = medications.filter(m => m.status).length;
    const inactive = medications.filter(m => !m.status).length;
    const lowStock = medications.filter(m => m.stock <= 5 && m.status).length;
    const outOfStock = medications.filter(m => m.stock === 0 && m.status).length;
    
    return { total, active, inactive, lowStock, outOfStock };
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>MedTrack</Text>
          <Text style={styles.screenTitle}>MEUS MEDICAMENTOS</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E8B57" />
          <Text style={styles.loadingText}>Carregando medicamentos...</Text>
        </View>
      </View>
    );
  }

  const stats = getMedicationStats();
  const filteredMedications = getFilteredMedications();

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
        <Text style={styles.title}>MedTrack</Text>
        <Text style={styles.screenTitle}>MEUS MEDICAMENTOS</Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <FontAwesome5 name="pills" size={18} color="#2E8B57" />
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          
          <View style={styles.statItem}>
            <FontAwesome5 name="check-circle" size={18} color="#28A745" />
            <Text style={styles.statNumber}>{stats.active}</Text>
            <Text style={styles.statLabel}>Ativos</Text>
          </View>
          
          <View style={styles.statItem}>
            <FontAwesome5 name="exclamation-triangle" size={18} color="#FFA500" />
            <Text style={styles.statNumber}>{stats.lowStock}</Text>
            <Text style={styles.statLabel}>Baixo Estoque</Text>
          </View>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            Todos ({stats.total})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'active' && styles.filterButtonActive]}
          onPress={() => setFilter('active')}
        >
          <FontAwesome5 name="check-circle" size={12} color={filter === 'active' ? '#fff' : '#28A745'} />
          <Text style={[styles.filterText, filter === 'active' && styles.filterTextActive]}>
            Ativos ({stats.active})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.filterButton, filter === 'inactive' && styles.filterButtonActive]}
          onPress={() => setFilter('inactive')}
        >
          <FontAwesome5 name="times-circle" size={12} color={filter === 'inactive' ? '#fff' : '#DC3545'} />
          <Text style={[styles.filterText, filter === 'inactive' && styles.filterTextActive]}>
            Inativos ({stats.inactive})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {filteredMedications.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome5 
              name={filter === 'inactive' ? "ban" : "pills"} 
              size={64} 
              color="#ddd" 
            />
            <Text style={styles.emptyTitle}>
              {filter === 'all' 
                ? 'Nenhum medicamento cadastrado' 
                : filter === 'active' 
                  ? 'Nenhum medicamento ativo' 
                  : 'Nenhum medicamento inativo'}
            </Text>
            <Text style={styles.emptyText}>
              {filter === 'all' 
                ? 'Comece cadastrando seu primeiro medicamento.' 
                : filter === 'active' 
                  ? 'Ative um medicamento ou cadastre um novo.' 
                  : 'Todos os medicamentos estão ativos.'}
            </Text>
            
            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('Register')}
            >
              <FontAwesome5 name="plus" size={16} color="#2E8B57" />
              <Text style={styles.addButtonText}>
                {filter === 'all' 
                  ? 'Adicionar primeiro medicamento' 
                  : 'Adicionar novo medicamento'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.medicationsList}>
              {filteredMedications.map((medication) => (
                <MedicationCard
                  key={medication.id}
                  medication={medication}
                  onPress={() => navigation.navigate('Details', { medicationId: medication.id })}
                />
              ))}
            </View>

            <TouchableOpacity 
              style={styles.addButton}
              onPress={() => navigation.navigate('Register')}
            >
              <FontAwesome5 name="plus" size={16} color="#2E8B57" />
              <Text style={styles.addButtonText}>Adicionar novo medicamento</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}