import { FontAwesome5 } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import { Text, TouchableOpacity, View } from 'react-native';
import styles from './MedicationCardStyles';

const MedicationCard = ({ 
  medication, 
  onPress, 
  showStockStatus = true,
  compact = false
}) => {
  const getStockStyle = () => {
    if (medication.stock <= 3) return styles.criticalStock;
    if (medication.stock <= 8) return styles.lowStock;
    return styles.stock;
  };

  const getStockStatus = () => {
    if (medication.stock === 0) return { text: 'Sem Estoque', color: '#DC3545', icon: 'exclamation-triangle' };
    if (medication.stock <= 3) return { text: 'Crítico', color: '#DC3545', icon: 'exclamation-triangle' };
    if (medication.stock <= 8) return { text: 'Baixo', color: '#FFA500', icon: 'exclamation-circle' };
    return { text: 'Adequado', color: '#28A745', icon: 'check-circle' };
  };

  const formatNextDose = (nextDose) => {
    if (!nextDose || nextDose === '') return 'Não agendado';
    if (nextDose.includes(':')) return nextDose;
    return `${nextDose}:00`;
  };

  const stockStatus = getStockStatus();

  return (
    <TouchableOpacity 
      style={[
        styles.card,
        !medication.status && styles.cardDisabled,
        compact && styles.cardCompact
      ]}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!medication.status}
    >
      <View style={styles.cardHeader}>
        <View style={styles.nameContainer}>
          <View style={[
            styles.statusIndicator,
            medication.status ? styles.statusIndicatorActive : styles.statusIndicatorInactive
          ]} />
          <Text style={[
            styles.medName,
            !medication.status && styles.textDisabled
          ]} numberOfLines={1}>
            {medication.name}
          </Text>
        </View>
        <Text style={styles.dosage}>
          {medication.dosage}
        </Text>
      </View>
      
      <View style={styles.typeRow}>
        <Text style={styles.type}>
          {medication.type}
        </Text>
        
        {!medication.status ? (
          <View style={styles.inactiveBadge}>
            <FontAwesome5 name="times-circle" size={10} color="#fff" />
            <Text style={styles.inactiveText}>Inativo</Text>
          </View>
        ) : medication.stock === 0 ? (
          <View style={styles.outOfStockBadge}>
            <FontAwesome5 name="exclamation-triangle" size={10} color="#fff" />
            <Text style={styles.outOfStockText}>Sem Estoque</Text>
          </View>
        ) : (
          showStockStatus && (
            <View style={[styles.stockBadge, { backgroundColor: stockStatus.color }]}>
              <FontAwesome5 name={stockStatus.icon} size={10} color="#fff" />
              <Text style={styles.stockBadgeText}>{stockStatus.text}</Text>
            </View>
          )
        )}
      </View>
      
      {!compact && (
        <View style={styles.cardFooter}>
          <View style={styles.stockInfo}>
            <FontAwesome5 name="boxes" size={12} color="#666" />
            <Text style={[styles.stockText, getStockStyle()]}>
              {medication.stock} unidades
            </Text>
          </View>
          
          <View style={styles.nextDoseInfo}>
            <FontAwesome5 name="clock" size={12} color="#2E8B57" />
            <Text style={styles.nextDoseText}>
              {formatNextDose(medication.next_dose)}
            </Text>
          </View>
        </View>
      )}
      
      {/* Indicador de urgência para doses próximas */}
      {medication.status && medication.next_dose && !compact && (
        <View style={styles.urgentIndicator}>
          <Text style={styles.urgentIndicatorText}>
            {(() => {
              const now = new Date();
              const currentHour = now.getHours();
              const [nextHour] = medication.next_dose.split(':').map(Number);
              const diff = nextHour - currentHour;
              
              if (diff === 1) return '1h';
              if (diff > 0 && diff <= 3) return `${diff}h`;
              return '';
            })()}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

MedicationCard.propTypes = {
  medication: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string.isRequired,
    dosage: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    stock: PropTypes.number.isRequired,
    status: PropTypes.bool,
    next_dose: PropTypes.string,
    created_at: PropTypes.string,
  }).isRequired,
  onPress: PropTypes.func,
  showStockStatus: PropTypes.bool,
  compact: PropTypes.bool,
};

MedicationCard.defaultProps = {
  onPress: () => {},
  showStockStatus: true,
  compact: false,
};

export default MedicationCard;