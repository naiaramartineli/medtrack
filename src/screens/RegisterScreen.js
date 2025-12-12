import { FontAwesome5 } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Picker,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import {
  addMedication,
  getMedicationById,
  updateMedication
} from '../database/Database';
import styles from './styles/RegisterScreenStyles';

export default function RegisterScreen({ navigation, route }) {
  const { medicationId } = route.params || {};
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    dosage: '',
    type: 'Comprimido',
    stock: '',
    frequency: 'hora',
    interval_hours: '',
    start_hour: '',
    next_dose: '',
    status: true,
    observations: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (medicationId) {
      loadMedicationData();
      setIsEditing(true);
    }
  }, [medicationId]);

  const loadMedicationData = async () => {
    try {
      setLoading(true);
      const medication = await getMedicationById(medicationId);
      if (medication) {
        setFormData({
          name: medication.name || '',
          dosage: medication.dosage || '',
          type: medication.type || 'Comprimido',
          stock: medication.stock?.toString() || '0',
          frequency: medication.frequency || 'hora',
          interval_hours: medication.interval_hours?.toString() || '8',
          start_hour: medication.start_hour?.toString() || '8',
          next_dose: medication.next_dose || '',
          status: medication.status !== undefined ? medication.status : true,
          observations: medication.observations || ''
        });
      }
    } catch (error) {
      console.error('Error loading medication:', error);
      Alert.alert('Erro', 'Não foi possível carregar os dados do medicamento');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Nome é obrigatório';
    if (!formData.dosage.trim()) newErrors.dosage = 'Dosagem é obrigatória';
    
    if (!formData.stock.trim()) {
      newErrors.stock = 'Estoque é obrigatório';
    } else if (isNaN(formData.stock) || parseInt(formData.stock) < 0) {
      newErrors.stock = 'Estoque inválido';
    }
    
    if (!formData.interval_hours.trim()) {
      newErrors.interval_hours = 'Intervalo é obrigatório';
    } else if (isNaN(formData.interval_hours) || parseInt(formData.interval_hours) <= 0) {
      newErrors.interval_hours = 'Intervalo inválido';
    }
    
    if (!formData.start_hour.trim()) {
      newErrors.start_hour = 'Hora inicial é obrigatória';
    } else if (isNaN(formData.start_hour) || parseInt(formData.start_hour) < 0 || parseInt(formData.start_hour) > 23) {
      newErrors.start_hour = 'Hora inválida (0-23)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateNextDose = () => {
    if (formData.start_hour && formData.interval_hours) {
      const start = parseInt(formData.start_hour);
      const interval = parseInt(formData.interval_hours);
      const next = (start + interval) % 24;
      return `${next.toString().padStart(2, '0')}:00`;
    }
    return '';
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Limpa erro do campo
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    
    // Calcula próxima dose quando alterar hora ou intervalo
    if ((field === 'start_hour' || field === 'interval_hours') && formData.frequency === 'hora') {
      const nextDose = calculateNextDose();
      setFormData(prev => ({ ...prev, next_dose: nextDose }));
    }
    
    // Validação em tempo real para estoque
    if (field === 'stock') {
      const numValue = parseInt(value.replace(/[^0-9]/g, '') || '0');
      if (numValue > 999) {
        setFormData(prev => ({ ...prev, [field]: '999' }));
      }
    }
  };

  const handleSave = async () => {
    if (!validateForm()) {
      Alert.alert('Erro', 'Por favor, corrija os erros no formulário');
      return;
    }

    try {
      setSaving(true);
      
      const medicationData = {
        name: formData.name.trim(),
        dosage: formData.dosage.trim(),
        type: formData.type,
        stock: parseInt(formData.stock),
        frequency: formData.frequency,
        interval_hours: parseInt(formData.interval_hours),
        start_hour: parseInt(formData.start_hour),
        next_dose: formData.next_dose || calculateNextDose(),
        status: formData.status,
        observations: formData.observations.trim()
      };

      let result;
      if (isEditing) {
        result = await updateMedication(medicationId, medicationData);
        if (result > 0) {
          Alert.alert('Sucesso', 'Medicamento atualizado com sucesso!');
        } else {
          throw new Error('Nenhuma alteração foi feita');
        }
      } else {
        result = await addMedication(medicationData);
        if (result) {
          Alert.alert('Sucesso', 'Medicamento cadastrado com sucesso!');
        } else {
          throw new Error('Não foi possível cadastrar o medicamento');
        }
      }

      navigation.goBack();
    } catch (error) {
      console.error('Error saving medication:', error);
      Alert.alert('Erro', error.message || 'Não foi possível salvar o medicamento');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    Alert.alert(
      'Cancelar',
      'Tem certeza que deseja cancelar? As alterações serão perdidas.',
      [
        { text: 'Continuar Editando', style: 'cancel' },
        { 
          text: 'Cancelar', 
          style: 'destructive',
          onPress: () => navigation.goBack()
        }
      ]
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Excluir Medicamento',
      'Tem certeza que deseja excluir este medicamento? Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: () => {
            // Aqui você implementaria a exclusão se tiver essa função
            Alert.alert('Aviso', 'Funcionalidade de exclusão será implementada na tela de detalhes.');
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2E8B57" />
        <Text style={styles.loadingText}>Carregando medicamento...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleCancel}
        >
          <FontAwesome5 name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.title}>MedTrack</Text>
        <Text style={styles.screenTitle}>
          {isEditing ? 'EDITAR MEDICAMENTO' : 'CADASTRAR MEDICAMENTO'}
        </Text>
      </View>

      <View style={styles.form}>
        <View style={styles.formSection}>
          <Text style={styles.sectionLabel}>
            <FontAwesome5 name="info-circle" size={16} color="#2E8B57" /> 
            Informações Básicas
          </Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Nome do Medicamento <Text style={styles.required}>*</Text>
            </Text>
            <TextInput 
              style={[styles.input, errors.name && styles.inputError]} 
              placeholder="Ex: Dipirona, Paracetamol"
              value={formData.name}
              onChangeText={(text) => handleInputChange('name', text)}
              maxLength={100}
              editable={!saving}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Dosagem <Text style={styles.required}>*</Text>
            </Text>
            <TextInput 
              style={[styles.input, errors.dosage && styles.inputError]} 
              placeholder="Ex: 500mg, 750mg, 10ml"
              value={formData.dosage}
              onChangeText={(text) => handleInputChange('dosage', text)}
              maxLength={50}
              editable={!saving}
            />
            {errors.dosage && <Text style={styles.errorText}>{errors.dosage}</Text>}
          </View>

          <View style={styles.row}>
            <View style={styles.column}>
              <Text style={styles.label}>Tipo</Text>
              <View style={styles.pickerContainer}>
                {Platform.OS === 'ios' ? (
                  <Picker
                    selectedValue={formData.type}
                    onValueChange={(value) => handleInputChange('type', value)}
                    style={styles.picker}
                    enabled={!saving}
                  >
                    <Picker.Item label="Comprimido" value="Comprimido" />
                    <Picker.Item label="Cápsula" value="Cápsula" />
                    <Picker.Item label="Líquido" value="Líquido" />
                    <Picker.Item label="Injeção" value="Injeção" />
                    <Picker.Item label="Pomada" value="Pomada" />
                    <Picker.Item label="Gotas" value="Gotas" />
                    <Picker.Item label="Spray" value="Spray" />
                  </Picker>
                ) : (
                  <Picker
                    selectedValue={formData.type}
                    onValueChange={(value) => handleInputChange('type', value)}
                    style={styles.picker}
                    mode="dropdown"
                    enabled={!saving}
                  >
                    <Picker.Item label="Comprimido" value="Comprimido" />
                    <Picker.Item label="Cápsula" value="Cápsula" />
                    <Picker.Item label="Líquido" value="Líquido" />
                    <Picker.Item label="Injeção" value="Injeção" />
                    <Picker.Item label="Pomada" value="Pomada" />
                    <Picker.Item label="Gotas" value="Gotas" />
                    <Picker.Item label="Spray" value="Spray" />
                  </Picker>
                )}
              </View>
            </View>
            <View style={styles.column}>
              <Text style={styles.label}>
                Estoque Atual <Text style={styles.required}>*</Text>
              </Text>
              <TextInput 
                style={[styles.input, errors.stock && styles.inputError]} 
                placeholder="0"
                keyboardType="numeric"
                value={formData.stock}
                onChangeText={(text) => handleInputChange('stock', text.replace(/[^0-9]/g, ''))}
                maxLength={3}
                editable={!saving}
              />
              {errors.stock && <Text style={styles.errorText}>{errors.stock}</Text>}
            </View>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionLabel}>
            <FontAwesome5 name="clock" size={16} color="#2E8B57" /> 
            Frequência e Horários
          </Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Frequência</Text>
            <View style={styles.frequencyContainer}>
              <TouchableOpacity 
                style={[styles.frequencyOption, formData.frequency === 'hora' && styles.frequencyOptionActive]} 
                onPress={() => handleInputChange('frequency', 'hora')}
                disabled={saving}
              >
                <View style={[styles.checkbox, formData.frequency === 'hora' && styles.checkboxChecked]}>
                  {formData.frequency === 'hora' && 
                    <FontAwesome5 name="check" size={12} color="#fff" />}
                </View>
                <Text style={[
                  styles.checkboxLabel,
                  formData.frequency === 'hora' && styles.checkboxLabelActive
                ]}>
                  Por hora
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.frequencyOption, formData.frequency === 'vezes' && styles.frequencyOptionActive]} 
                onPress={() => handleInputChange('frequency', 'vezes')}
                disabled={saving}
              >
                <View style={[styles.checkbox, formData.frequency === 'vezes' && styles.checkboxChecked]}>
                  {formData.frequency === 'vezes' && 
                    <FontAwesome5 name="check" size={12} color="#fff" />}
                </View>
                <Text style={[
                  styles.checkboxLabel,
                  formData.frequency === 'vezes' && styles.checkboxLabelActive
                ]}>
                  Por vezes ao dia
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.column}>
              <Text style={styles.label}>
                Intervalo (horas) <Text style={styles.required}>*</Text>
              </Text>
              <TextInput 
                style={[styles.input, errors.interval_hours && styles.inputError]} 
                placeholder="Ex: 8"
                keyboardType="numeric"
                value={formData.interval_hours}
                onChangeText={(text) => handleInputChange('interval_hours', text.replace(/[^0-9]/g, ''))}
                maxLength={2}
                editable={!saving}
              />
              {errors.interval_hours && (
                <Text style={styles.errorText}>{errors.interval_hours}</Text>
              )}
            </View>
            <View style={styles.column}>
              <Text style={styles.label}>
                Hora Inicial <Text style={styles.required}>*</Text>
              </Text>
              <TextInput 
                style={[styles.input, errors.start_hour && styles.inputError]} 
                placeholder="Ex: 8"
                keyboardType="numeric"
                value={formData.start_hour}
                onChangeText={(text) => handleInputChange('start_hour', text.replace(/[^0-9]/g, ''))}
                maxLength={2}
                editable={!saving}
              />
              {errors.start_hour && <Text style={styles.errorText}>{errors.start_hour}</Text>}
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Próxima Dose Calculada</Text>
            <View style={styles.nextDoseContainer}>
              <FontAwesome5 name="calendar-check" size={18} color="#666" style={styles.nextDoseIcon} />
              <TextInput 
                style={[styles.input, styles.nextDoseInput]} 
                placeholder="Horário calculado"
                value={formData.next_dose || calculateNextDose()}
                editable={false}
              />
            </View>
            <Text style={styles.helpText}>
              A próxima dose é calculada automaticamente baseada na hora inicial e intervalo
            </Text>
          </View>
        </View>

        <View style={styles.formSection}>
          <Text style={styles.sectionLabel}>
            <FontAwesome5 name="sticky-note" size={16} color="#2E8B57" /> 
            Observações
          </Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Status do Medicamento</Text>
            <View style={styles.statusContainer}>
              <View style={styles.statusLabelContainer}>
                <FontAwesome5 
                  name={formData.status ? "check-circle" : "times-circle"} 
                  size={20} 
                  color={formData.status ? "#28A745" : "#DC3545"} 
                />
                <Text style={[
                  styles.statusLabel,
                  { color: formData.status ? "#28A745" : "#DC3545" }
                ]}>
                  {formData.status ? "Ativo" : "Inativo"}
                </Text>
              </View>
              
              <Switch
                value={formData.status}
                onValueChange={(value) => handleInputChange('status', value)}
                trackColor={{ false: "#767577", true: "#81b0ff" }}
                thumbColor={formData.status ? "#2E8B57" : "#f4f3f4"}
                ios_backgroundColor="#3e3e3e"
                style={styles.switch}
                disabled={saving}
              />
            </View>
            
            <Text style={styles.statusHelpText}>
              {formData.status 
                ? "✅ Medicamento ativo - aparecerá nos lembretes"
                : "⛔ Medicamento inativo - não aparecerá nos lembretes"}
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Observações</Text>
            <TextInput 
              style={[styles.input, styles.textArea]} 
              placeholder="Digite observações, efeitos colaterais, precauções, instruções especiais..."
              multiline 
              numberOfLines={6}
              value={formData.observations}
              onChangeText={(text) => handleInputChange('observations', text)}
              textAlignVertical="top"
              maxLength={500}
              editable={!saving}
            />
            <Text style={styles.charCount}>
              {formData.observations.length}/500 caracteres
            </Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          {isEditing && (
            <TouchableOpacity 
              style={[styles.deleteButton, saving && styles.buttonDisabled]} 
              onPress={handleDelete}
              disabled={saving}
            >
              <FontAwesome5 name="trash-alt" size={16} color="#fff" />
              <Text style={styles.deleteButtonText}> Excluir</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity 
            style={[styles.cancelButton, saving && styles.buttonDisabled]} 
            onPress={handleCancel}
            disabled={saving}
          >
            <FontAwesome5 name="times" size={16} color="#dc3545" />
            <Text style={styles.cancelButtonText}> Cancelar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.saveButton, saving && styles.buttonDisabled]} 
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <FontAwesome5 name={isEditing ? "sync-alt" : "check"} size={16} color="#fff" />
                <Text style={styles.saveButtonText}>
                  {isEditing ? ' Atualizar' : ' Salvar'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}