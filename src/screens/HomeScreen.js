import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import {
  getAllMedications,
  getHistory,
  getStatistics,
  getTodayDoses
} from '../database/Database';
import styles from './styles/HomeScreenStyles';

export default function HomeScreen({ navigation }) {
  const [stats, setStats] = useState({
    totalMedications: 0,
    activeMedications: 0,
    lowStockMedications: 0,
    dosesToday: 0,
    dosesTakenToday: 0,
    pendingDoses: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentHistory, setRecentHistory] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Carrega dados em paralelo para melhor performance
      const [allMedications, todayDoses, history, statistics] = await Promise.all([
        getAllMedications(),
        getTodayDoses(),
        getHistory(5), // Apenas 5 registros recentes
        getStatistics()
      ]);
      
      // Calcula estatísticas
      const activeMeds = allMedications.filter(m => m.status);
      const lowStockMeds = activeMeds.filter(m => m.stock <= 5);
      const takenDoses = todayDoses.filter(d => d.taken_time).length;
      const pendingDoses = todayDoses.filter(d => !d.taken_time).length;
      
      setStats({
        totalMedications: allMedications.length,
        activeMedications: activeMeds.length,
        lowStockMedications: lowStockMeds.length,
        dosesToday: todayDoses.length,
        dosesTakenToday: takenDoses,
        pendingDoses: pendingDoses,
        ...statistics
      });
      
      // Processa histórico recente
      const processedHistory = history.slice(0, 3).map(record => ({
        id: record.id,
        medication: record.medication_name,
        action: record.status,
        time: new Date(record.action_time).toLocaleTimeString('pt-BR', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        date: new Date(record.action_time).toLocaleDateString('pt-BR')
      }));
      
      setRecentHistory(processedHistory);
      
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bom dia';
    if (hour < 18) return 'Boa tarde';
    return 'Boa noite';
  };

  const formatDate = () => {
    return new Date().toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E8B57" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>MedTrack</Text>
        <Text style={styles.welcomeText}>
          {getGreeting()}!{'\n'}
          Seu acompanhamento de medicamentos
        </Text>
        <Text style={styles.dateText}>{formatDate()}</Text>
      </View>

      <View style={styles.content}>
        {/* Botão Principal */}
        <TouchableOpacity 
          style={styles.addButton}
          onPress={() => navigation.navigate('Register')}
        >
          <FontAwesome5 name="plus-circle" size={24} color="#fff" />
          <Text style={styles.addButtonText}>Adicionar Medicamento</Text>
        </TouchableOpacity>

        {/* Estatísticas */}
        <View style={styles.statsContainer}>
          <Text style={styles.sectionTitle}>Resumo do Dia</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#2E8B57' }]}>
                <FontAwesome5 name="pills" size={20} color="#fff" />
              </View>
              <Text style={styles.statNumber}>{stats.totalMedications}</Text>
              <Text style={styles.statLabel}>Medicamentos</Text>
            </View>
            
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#28A745' }]}>
                <FontAwesome5 name="check-circle" size={20} color="#fff" />
              </View>
              <Text style={styles.statNumber}>{stats.activeMedications}</Text>
              <Text style={styles.statLabel}>Ativos</Text>
            </View>
            
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#FFA500' }]}>
                <FontAwesome5 name="clock" size={20} color="#fff" />
              </View>
              <Text style={styles.statNumber}>{stats.pendingDoses}</Text>
              <Text style={styles.statLabel}>Pendentes</Text>
            </View>
            
            <View style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: '#DC3545' }]}>
                <FontAwesome5 name="exclamation-triangle" size={20} color="#fff" />
              </View>
              <Text style={styles.statNumber}>{stats.lowStockMedications}</Text>
              <Text style={styles.statLabel}>Baixo Estoque</Text>
            </View>
          </View>
        </View>

        {/* Acesso Rápido */}
        <View style={styles.quickAccessContainer}>
          <Text style={styles.sectionTitle}>Acesso Rápido</Text>
          
          <View style={styles.quickAccessGrid}>
            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => navigation.navigate('MEDICAMENTOS')}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: '#2E8B57' }]}>
                <FontAwesome5 name="capsules" size={24} color="#fff" />
              </View>
              <Text style={styles.quickAccessText}>Meus Medicamentos</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => navigation.navigate('LEMBRETE')}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: '#4A90E2' }]}>
                <FontAwesome5 name="bell" size={24} color="#fff" />
              </View>
              <Text style={styles.quickAccessText}>Lembretes</Text>
              {stats.pendingDoses > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{stats.pendingDoses}</Text>
                </View>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => navigation.navigate('HISTORICO')}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: '#FF6B6B' }]}>
                <FontAwesome5 name="history" size={24} color="#fff" />
              </View>
              <Text style={styles.quickAccessText}>Histórico</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.quickAccessCard}
              onPress={() => navigation.navigate('Register')}
            >
              <View style={[styles.quickAccessIcon, { backgroundColor: '#9B59B6' }]}>
                <FontAwesome5 name="clipboard-list" size={24} color="#fff" />
              </View>
              <Text style={styles.quickAccessText}>Registrar Dose</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Histórico Recente */}
        {recentHistory.length > 0 && (
          <View style={styles.recentHistoryContainer}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Histórico Recente</Text>
              <TouchableOpacity onPress={() => navigation.navigate('HISTORICO')}>
                <Text style={styles.seeAllText}>Ver tudo</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.historyList}>
              {recentHistory.map((item) => (
                <View key={item.id} style={styles.historyItem}>
                  <View style={styles.historyIcon}>
                    <FontAwesome5 
                      name={item.action === 'Tomado' ? 'check-circle' : 'times-circle'} 
                      size={16} 
                      color={item.action === 'Tomado' ? '#28A745' : '#DC3545'} 
                    />
                  </View>
                  <View style={styles.historyContent}>
                    <Text style={styles.historyMedication}>{item.medication}</Text>
                    <Text style={styles.historyAction}>{item.action}</Text>
                  </View>
                  <Text style={styles.historyTime}>{item.time}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Dicas */}
        <View style={styles.tipsContainer}>
          <Text style={styles.sectionTitle}>Dicas do Dia</Text>
          
          <View style={styles.tipCard}>
            <FontAwesome5 name="lightbulb" size={20} color="#FFA500" />
            <Text style={styles.tipText}>
              {stats.lowStockMedications > 0 
                ? `Você tem ${stats.lowStockMedications} medicamento(s) com estoque baixo. Considere repor.`
                : 'Todos os seus medicamentos estão com estoque adequado. Continue assim!'}
            </Text>
          </View>
          
          <View style={styles.tipCard}>
            <FontAwesome5 name="clock" size={20} color="#4A90E2" />
            <Text style={styles.tipText}>
              {stats.pendingDoses > 0 
                ? `Você tem ${stats.pendingDoses} dose(s) pendente(s) para hoje. Não se esqueça!`
                : 'Todas as doses de hoje foram registradas. Bom trabalho!'}
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}