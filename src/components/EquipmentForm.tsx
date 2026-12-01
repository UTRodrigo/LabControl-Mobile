import { useState } from 'react';

import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '../constants/colors';

import type {
  CreateEquipmentPayload,
} from '../types/equipment';

interface EquipmentFormProps {
  onSave: (payload: CreateEquipmentPayload) => Promise<void>;
  onClose: () => void;
}

export default function EquipmentForm({
  onSave,
  onClose,
}: EquipmentFormProps) {
  const [tipo, setTipo] = useState('');
  const [numeroSerie, setNumeroSerie] = useState('');
  const [laboratorio, setLaboratorio] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async () => {
    if (
      !tipo.trim() ||
      !numeroSerie.trim() ||
      !laboratorio.trim()
    ) {
      setError('Completa los campos obligatorios.');
      return;
    }

    try {
      setSaving(true);
      setError('');

      await onSave({
        tipo: tipo.trim(),
        numeroSerie: numeroSerie.trim(),
        laboratorio: laboratorio.trim(),
        descripcion: descripcion.trim(),
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'No fue posible registrar el periférico.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible
      animationType="slide"
      onRequestClose={() => {
        if (!saving) onClose();
      }}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            LabControl
          </Text>

          <Pressable onPress={onClose} disabled={saving}>
            <Text style={styles.closeText}>Cerrar</Text>
          </Pressable>
        </View>

        <View style={styles.accentLine} />

        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>
              Registrar periférico
            </Text>

            <Text style={styles.subtitle}>
              Completa la información del equipo.
            </Text>

            <View style={styles.form}>
              <Text style={styles.label}>Tipo</Text>

              <TextInput
                style={styles.input}
                value={tipo}
                onChangeText={setTipo}
                placeholder="Ej. Proyector"
                placeholderTextColor={Colors.textSecondary}
                editable={!saving}
              />

              <Text style={styles.label}>
                Número de serie
              </Text>

              <TextInput
                style={styles.input}
                value={numeroSerie}
                onChangeText={setNumeroSerie}
                placeholder="Ej. EPS-12345"
                placeholderTextColor={Colors.textSecondary}
                autoCapitalize="characters"
                editable={!saving}
              />

              <Text style={styles.label}>
                Laboratorio
              </Text>

              <TextInput
                style={styles.input}
                value={laboratorio}
                onChangeText={setLaboratorio}
                placeholder="Ej. Lab-A"
                placeholderTextColor={Colors.textSecondary}
                editable={!saving}
              />

              <Text style={styles.label}>
                Descripción
              </Text>

              <TextInput
                style={[styles.input, styles.textArea]}
                value={descripcion}
                onChangeText={setDescripcion}
                placeholder="Descripción del periférico"
                placeholderTextColor={Colors.textSecondary}
                multiline
                editable={!saving}
              />

              {!!error && (
                <Text style={styles.error}>{error}</Text>
              )}

              <View style={styles.actions}>
                <Pressable
                  style={styles.cancelButton}
                  onPress={onClose}
                  disabled={saving}
                >
                  <Text style={styles.cancelText}>
                    Cancelar
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={Colors.white} />
                  ) : (
                    <Text style={styles.saveText}>
                      Registrar
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    padding: 20,
  },
  headerTitle: {
    color: Colors.white,
    fontSize: 25,
    fontWeight: 'bold',
  },
  closeText: {
    color: Colors.white,
    fontWeight: '600',
  },
  accentLine: {
    height: 4,
    backgroundColor: Colors.secondary,
  },
  content: {
    padding: 20,
    paddingBottom: 35,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginTop: 8,
    marginBottom: 25,
  },
  form: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 18,
  },
  label: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    marginBottom: 18,
  },
  textArea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  error: {
    color: Colors.error,
    backgroundColor: '#FFF1F2',
    borderRadius: 6,
    padding: 12,
    marginTop: 15,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  saveButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  cancelText: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  saveText: {
    color: Colors.white,
    fontWeight: 'bold',
  },
});