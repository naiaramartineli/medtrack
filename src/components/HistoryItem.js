import PropTypes from 'prop-types';
import { Text, View } from 'react-native';
import styles from './HistoryItemStyles';

const HistoryItem = ({ item, showDate = false }) => {
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'tomado':
        return styles.takenStatus;
      case 'ignorado':
        return styles.ignoredStatus;
      case 'atrasado':
        return styles.delayedStatus;
      default:
        return styles.defaultStatus;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '--:--';
    
    // Se ja esta formatado
    if (timeString.includes(':')) return timeString;
    
    // Tenta converter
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

  return (
    <View style={styles.card}>
      <View style={styles.timeContainer}>
        <Text style={styles.time}>{formatTime(item.time)}</Text>
      </View>
      
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.medication} numberOfLines={2}>
            {item.medication}
          </Text>
          <Text style={[styles.status, getStatusStyle(item.status)]}>
            {item.status}
          </Text>
        </View>
        
        {item.details ? (
          <Text style={styles.details}>{item.details}</Text>
        ) : null}
        
        {showDate && item.date ? (
          <Text style={[styles.details, { marginTop: 5 }]}>
            {item.date}
          </Text>
        ) : null}
      </View>
    </View>
  );
};

HistoryItem.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    time: PropTypes.string,
    medication: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    details: PropTypes.string,
    date: PropTypes.string,
  }).isRequired,
  showDate: PropTypes.bool,
};

HistoryItem.defaultProps = {
  showDate: false,
};

export default HistoryItem;