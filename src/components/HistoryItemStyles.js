import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  timeContainer: {
    backgroundColor: '#2E8B57',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    padding: 15,
    justifyContent: 'center',
    minWidth: 80,
  },
  time: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 5,
  },
  medication: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  status: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  details: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  takenStatus: {
    color: '#28A745',
  },
  ignoredStatus: {
    color: '#DC3545',
  },
  delayedStatus: {
    color: '#FFC107',
  },
  defaultStatus: {
    color: '#6C757D',
  },
});