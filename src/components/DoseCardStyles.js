import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  medName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  dosage: {
    fontSize: 16,
    color: '#666',
  },
  type: {
    fontSize: 16,
    color: '#666',
    marginBottom: 5,
  },
  time: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2E8B57',
    marginBottom: 15,
  },
  doseInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  doseText: {
    fontSize: 14,
    color: '#555',
  },
  stockContainer: {
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
  },
  lowStock: {
    backgroundColor: '#FFF3CD',
    borderWidth: 1,
    borderColor: '#FFEEBA',
  },
  adequateStock: {
    backgroundColor: '#D4EDDA',
    borderWidth: 1,
    borderColor: '#C3E6CB',
  },
  criticalStock: {
    backgroundColor: '#F8D7DA',
    borderWidth: 1,
    borderColor: '#F5C6CB',
  },
  stockStatus: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  stockCount: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  takenButton: {
    flex: 1,
    backgroundColor: '#28A745',
    borderRadius: 8,
    padding: 12,
    marginRight: 5,
    alignItems: 'center',
  },
  takenButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  ignoredButton: {
    flex: 1,
    backgroundColor: '#DC3545',
    borderRadius: 8,
    padding: 12,
    marginLeft: 5,
    alignItems: 'center',
  },
  ignoredButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#CCCCCC',
  },
});