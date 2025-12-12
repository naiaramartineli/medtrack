import { StyleSheet } from 'react-native';

export default StyleSheet.create({
  // Container principal do card
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  // Cabeçalho do card (nome + dosagem)
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  // Container para nome do medicamento + indicador de status
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10,
  },

  // Indicador visual de status (bolinha)
  statusIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },

  // Status ativo (verde)
  statusIndicatorActive: {
    backgroundColor: '#28A745',
  },

  // Status inativo (vermelho)
  statusIndicatorInactive: {
    backgroundColor: '#DC3545',
  },

  // Nome do medicamento
  medName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },

  // Dosagem (ex: 500mg)
  dosage: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
  },

  // Linha do tipo + badge inativo
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },

  // Tipo do medicamento (ex: Comprimido)
  type: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },

  // Badge para medicamento inativo
  inactiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DC3545',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },

  // Texto do badge inativo
  inactiveText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 4,
  },

  // Rodapé do card (estoque + próxima dose)
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },

  // Estoque (normal)
  stock: {
    fontSize: 13,
    color: '#555',
  },

  // Estoque baixo (amarelo/laranja)
  lowStock: {
    fontSize: 13,
    color: '#FF9800',
    fontWeight: '600',
  },

  // Estoque crítico (vermelho)
  criticalStock: {
    fontSize: 13,
    color: '#F44336',
    fontWeight: 'bold',
  },

  // Próximo horário
  nextTime: {
    fontSize: 13,
    color: '#2E8B57',
    fontWeight: '600',
  },

  // Estilos para card desabilitado (quando inativo)
  cardDisabled: {
    opacity: 0.7,
    backgroundColor: '#f9f9f9',
  },

  // Estilo para texto desabilitado
  textDisabled: {
    color: '#999',
  },

  // Container para informações extras (opcional)
  extraInfoContainer: {
    marginTop: 5,
    paddingTop: 5,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },

  // Texto de informação extra
  extraInfoText: {
    fontSize: 12,
    color: '#777',
  },

  // Indicador de urgência (para doses próximas)
  urgentIndicator: {
    position: 'absolute',
    top: -5,
    right: -5,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FF5252',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.5,
  },

  // Texto do indicador de urgência
  urgentIndicatorText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },

  // Badge para medicamento sem estoque
  outOfStockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F44336',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginLeft: 8,
  },

  // Texto do badge sem estoque
  outOfStockText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 4,
  },
});