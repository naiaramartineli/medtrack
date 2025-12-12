import { FontAwesome5 } from '@expo/vector-icons';
import PropTypes from 'prop-types';
import { Text, TouchableOpacity, View } from 'react-native';
import styles from './DoseCardStyles';

const DoseCard = ({ 
  dose, 
  onTaken, 
  onIgnored,
  isDisabled = false 
}) => {
  const getStockStyle = (status) => {
    switch (status) {
      case 'CRITICO':
        return styles.criticalStock;
      case 'BAIXO':
        return styles.lowStock;
      case 'ADEQUADO':
      default:
        return styles.adequateStock;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    
    if (typeof timeString === 'string' && timeString.includes(':')) {
      return timeString.length === 5 ? timeString : `${timeString}:00`;
    }
    
    try {
      const date = new Date(timeString);
      return date.toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '--:--';
    }
  };

  const getStockStatusText = (status) => {
    const statusMap = {
      'CRITICO': 'CRÍTICO',
      'BAIXO': 'BAIXO',
      'ADEQUADO': 'ADEQUADO',
    };
    return statusMap[status] || 'ADEQUADO';
  };

  const isTaken = dose.taken_time || dose.dose_status === 'tomado';
  const canTake = !isTaken && !isDisabled && dose.stock > 0;
  const timeFormatted = formatTime(dose.scheduled_time || dose.time);
  const currentHour = new Date().getHours();
  const scheduledHour = parseInt(timeFormatted.split(':')[0]);
  const isNow = Math.abs(currentHour - scheduledHour) <= 1;

  return (
    <View style={[
      styles.card,
      isTaken && styles.cardTaken,
      isNow && !isTaken && styles.cardNow
    ]}>
      <View style={styles.header}>
        <View style={styles.medInfo}>
          <Text style={styles.medName}>{dose.name}</Text>
          <Text style={styles.dosage}>{dose.dosage}</Text>
        </View>
        
        <View style={styles.timeContainer}>
          {isNow && !isTaken && (
            <View style={styles.nowIndicator}>
              <FontAwesome5 name="bolt" size={12} color="#fff" />
            </View>
          )}
          <Text style={[
            styles.time,
            isTaken && styles.timeTaken,
            isNow && !isTaken && styles.timeNow
          ]}>
            {timeFormatted}
          </Text>
        </View>
      </View>
      
      <View style={styles.details}>
        <Text style={styles.type}>{dose.type}</Text>
        
        <View style={styles.stockInfo}>
          <FontAwesome5 name="boxes" size={12} color="#666" />
          <Text style={styles.stockText}>
            {dose.stock} unidades restantes
          </Text>
        </View>
      </View>

      <View style={[styles.stockContainer, getStockStyle(dose.stockStatus)]}>
        <Text style={styles.stockStatus}>
          ESTOQUE {getStockStatusText(dose.stockStatus)}
        </Text>
        <Text style={styles.stockCount}>
          {dose.stock} {dose.type}s
        </Text>
      </View>

      {!isTaken ? (
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={[
              styles.takenButton,
              !canTake && styles.buttonDisabled
            ]}
            onPress={() => canTake && onTaken && onTaken(dose)}
            disabled={!canTake}
          >
            <FontAwesome5 
              name="check-circle" 
              size={16} 
              color={canTake ? "#fff" : "#ccc"} 
            />
            <Text style={[
              styles.takenButtonText,
              !canTake && styles.buttonTextDisabled
            ]}>
              {dose.stock <= 0 ? 'SEM ESTOQUE' : 'TOMADO'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.ignoredButton}
            onPress={() => onIgnored && onIgnored(dose)}
            disabled={isDisabled}
          >
            <FontAwesome5 name="times-circle" size={16} color="#fff" />
            <Text style={styles.ignoredButtonText}>IGNORADO</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.takenStatus}>
          <FontAwesome5 name="check-circle" size={20} color="#28A745" />
          <Text style={styles.takenStatusText}>
            Dose tomada {dose.taken_time ? `às ${formatTime(dose.taken_time)}` : ''}
          </Text>
        </View>
      )}
    </View>
  );
};

DoseCard.propTypes = {
  dose: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    medication_id: PropTypes.number,
    name: PropTypes.string.isRequired,
    dosage: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    stock: PropTypes.number,
    remaining: PropTypes.number,
    taken: PropTypes.number,
    scheduled_time: PropTypes.string,
    taken_time: PropTypes.string,
    time: PropTypes.string,
    dose_status: PropTypes.string,
    stockStatus: PropTypes.oneOf(['CRITICO', 'BAIXO', 'ADEQUADO']),
  }).isRequired,
  onTaken: PropTypes.func,
  onIgnored: PropTypes.func,
  isDisabled: PropTypes.bool,
};

DoseCard.defaultProps = {
  onTaken: () => {},
  onIgnored: () => {},
  isDisabled: false,
};

export default DoseCard;