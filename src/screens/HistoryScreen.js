import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { HistoryItem } from '../components';
import { getHistory } from '../database/Database';
import styles from './styles/HistoryScreenStyles';

export default function HistoryScreen() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // 'all', 'taken', 'ignored'
  const [dateFilter, setDateFilter] = useState('30'); // '7', '30', '90', 'all'
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    taken: 0,
    ignored: 0,
    lastUpdated: null
  });

  useEffect(() => {
    loadHistory();
  }, [filter, dateFilter]);

  const loadHistory = async () => {
    try {
      setLoading(true);
      
      // Obtém todos os registros históricos
      const allHistory = await getHistory(200); // Limita a 200 registros
      
      // Filtra por status
      let filteredHistory = allHistory;
      if (filter !== 'all') {
        filteredHistory = filteredHistory.filter(item => 
          item.status.toLowerCase() === filter
        );
      }
      
      // Filtra por data
      if (dateFilter !== 'all') {
        const daysAgo = parseInt(dateFilter);
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysAgo);
        
        filteredHistory = filteredHistory.filter(item => {
          try {
            const itemDate = new Date(item.action_time);
            return itemDate >= cutoffDate;
          } catch {
            return true;
          }
        });
      }
      
      // Calcula estatísticas
      const takenCount = allHistory.filter(h => h.status.toLowerCase() === 'tomado').length;
      const ignoredCount = allHistory.filter(h => h.status.toLowerCase() === 'ignorado').length;
      
      setStats({
        total: allHistory.length,
        taken: takenCount,
        ignored: ignoredCount,
        lastUpdated: new Date().toISOString()
      });
      
      // Agrupa por data
      const groupedByDate = filteredHistory.reduce((acc, record) => {
        try {
          const date = new Date(record.action_time).toLocaleDateString('pt-BR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
          
          if (!acc[date]) {
            acc[date] = [];
          }
          
          acc[date].push({
            id: record.id,
            time: new Date(record.action_time).toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit'
            }),
            medication: `${record.medication_name} ${record.dosage}`,
            status: record.status,
            details: record.details,
            rawDate: record.action_time
          });
          
          return acc;
        } catch {
          return acc;
        }
      }, {});
      
      // Converte para array e ordena
      const historyArray = Object.entries(groupedByDate)
        .map(([date, entries]) => ({
          date,
          entries: entries.sort((a, b) => new Date(b.rawDate) - new Date(a.rawDate))
        }))
        .sort((a, b) => {
          try {
            const dateA = new Date(a.entries[0]?.rawDate || 0);
            const dateB = new Date(b.entries[0]?.rawDate || 0);
            return dateB - dateA;
          } catch {
            return 0;
          }
        });
      
      setHistory(historyArray);
      
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadHistory();
  };

  const getFilterLabel = () => {
    const statusLabels = {
      'all': 'Todos',
      'tomado': 'Tomados',
      'ignorado': 'Ignorados'
    };
    
    const dateLabels = {
      '7': '7 dias',
      '30': '30 dias',
      '90': '90 dias',
      'all': 'Todo período'
    };
    
    return `${statusLabels[filter]} • ${dateLabels[dateFilter]}`;
  };

  const clearFilters = () => {
    setFilter('all');
    setDateFilter('30');
  };

  const formatLastUpdated = () => {
    if (!stats.lastUpdated) return '';
    
    try {
      const date = new Date(stats.lastUpdated);
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>MedTrack</Text>
          <Text style={styles.screenTitle}>HISTÓRICO</Text>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2E8B57" />
          <Text style={styles.loadingText}>Carregando histórico...</Text>
        </View>
      </View>
    );
  }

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
          <Text style={styles.screenTitle}>HISTÓRICO</Text>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <FontAwesome5 name="history" size={18} color="#2E8B57" />
            <Text style={styles.statNumber}>{stats.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          
          <View style={styles.statCard}>
            <FontAwesome5 name="check-circle" size={18} color="#28A745" />
            <Text style={styles.statNumber}>{stats.taken}</Text>
            <Text style={styles.statLabel}>Tomados</Text>
          </View>
          
          <View style={styles.statCard}>
            <FontAwesome5 name="times-circle" size={18} color="#DC3545" />
            <Text style={styles.statNumber}>{stats.ignored}</Text>
            <Text style={styles.statLabel}>Ignorados</Text>
          </View>
          
          <View style={styles.statCard}>
            <FontAwesome5 name="sync-alt" size={18} color="#666" />
            <Text style={styles.statNumber}>{formatLastUpdated()}</Text>
            <Text style={styles.statLabel}>Atualizado</Text>
          </View>
        </View>
      </View>

      <View style={styles.filterContainer}>
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <FontAwesome5 name="filter" size={16} color="#2E8B57" />
          <Text style={styles.filterText}>{getFilterLabel()}</Text>
          <FontAwesome5 name="chevron-down" size={14} color="#2E8B57" />
        </TouchableOpacity>
        
        {(filter !== 'all' || dateFilter !== '30') && (
          <TouchableOpacity 
            style={styles.clearFilterButton}
            onPress={clearFilters}
          >
            <FontAwesome5 name="times" size={14} color="#666" />
            <Text style={styles.clearFilterText}>Limpar</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.content}>
        {history.length === 0 ? (
          <View style={styles.emptyContainer}>
            <FontAwesome5 name="history" size={64} color="#e0e0e0" />
            <Text style={styles.emptyTitle}>
              {filter !== 'all' || dateFilter !== '30' 
                ? 'Nenhum registro com os filtros atuais' 
                : 'Nenhum registro no histórico'}
            </Text>
            <Text style={styles.emptyText}>
              {filter !== 'all' || dateFilter !== '30' 
                ? 'Tente alterar os filtros para ver mais registros.' 
                : 'As doses registradas aparecerão aqui.'}
            </Text>
            
            {(filter !== 'all' || dateFilter !== '30') && (
              <TouchableOpacity 
                style={styles.clearFilterButtonLarge}
                onPress={clearFilters}
              >
                <FontAwesome5 name="filter" size={16} color="#2E8B57" />
                <Text style={styles.clearFilterTextLarge}>Limpar filtros</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          history.map((day, dayIndex) => (
            <View key={dayIndex} style={styles.dayContainer}>
              <View style={styles.dateHeader}>
                <FontAwesome5 name="calendar-alt" size={16} color="#2E8B57" />
                <Text style={styles.date}>{day.date}</Text>
                <Text style={styles.dayCount}>({day.entries.length})</Text>
              </View>
              
              <View style={styles.entriesContainer}>
                {day.entries.map((entry, entryIndex) => (
                  <HistoryItem
                    key={`${entry.id || entryIndex}`}
                    item={entry}
                    showDate={false}
                  />
                ))}
              </View>
            </View>
          ))
        )}
      </View>

      {/* Modal de Filtros */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showFilters}
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filtrar Histórico</Text>
              <TouchableOpacity onPress={() => setShowFilters(false)}>
                <FontAwesome5 name="times" size={20} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Status</Text>
              <View style={styles.filterOptions}>
                {['all', 'tomado', 'ignorado'].map((status) => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterOption,
                      filter === status && styles.filterOptionActive
                    ]}
                    onPress={() => {
                      setFilter(status);
                      setShowFilters(false);
                    }}
                  >
                    <FontAwesome5 
                      name={status === 'tomado' ? 'check-circle' : 
                            status === 'ignorado' ? 'times-circle' : 'list'} 
                      size={16} 
                      color={filter === status ? '#fff' : 
                             status === 'tomado' ? '#28A745' : 
                             status === 'ignorado' ? '#DC3545' : '#666'} 
                    />
                    <Text style={[
                      styles.filterOptionText,
                      filter === status && styles.filterOptionTextActive
                    ]}>
                      {status === 'all' ? 'Todos' : 
                       status === 'tomado' ? 'Tomados' : 'Ignorados'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Período</Text>
              <View style={styles.filterOptions}>
                {[
                  { value: '7', label: 'Últimos 7 dias' },
                  { value: '30', label: 'Últimos 30 dias' },
                  { value: '90', label: 'Últimos 90 dias' },
                  { value: 'all', label: 'Todo período' }
                ].map((period) => (
                  <TouchableOpacity
                    key={period.value}
                    style={[
                      styles.filterOption,
                      dateFilter === period.value && styles.filterOptionActive
                    ]}
                    onPress={() => {
                      setDateFilter(period.value);
                      setShowFilters(false);
                    }}
                  >
                    <FontAwesome5 
                      name="calendar" 
                      size={16} 
                      color={dateFilter === period.value ? '#fff' : '#666'} 
                    />
                    <Text style={[
                      styles.filterOptionText,
                      dateFilter === period.value && styles.filterOptionTextActive
                    ]}>
                      {period.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyButtonText}>Aplicar Filtros</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}