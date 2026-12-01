import { View, Text, StyleSheet } from 'react-native';

import { Colors } from '../constants/colors';

import type {
  Equipment,
  EquipmentStatus,
} from '../types/equipment';

interface EquipmentCardProps {
  equipment: Equipment;
}

const statusColors: Record<
  EquipmentStatus,
  { background: string; text: string }
> = {
  DISPONIBLE: {
    background: '#E7F7F5',
    text: Colors.success,
  },
  EN_USO: {
    background: '#EDF2F8',
    text: Colors.primary,
  },
  MANTENIMIENTO: {
    background: '#FFF4E5',
    text: '#B45309',
  },
  BAJA: {
    background: '#FFF1F2',
    text: Colors.error,
  },
};

export default function EquipmentCard({
  equipment,
}: EquipmentCardProps) {
  const status = statusColors[equipment.estatus] ?? {
    background: Colors.background,
    text: Colors.textSecondary,
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>
          {equipment.tipo}
        </Text>

        <View
          style={[
            styles.statusBadge,
            { backgroundColor: status.background },
          ]}
        >
          <Text
            style={[
              styles.statusText,
              { color: status.text },
            ]}
          >
            {equipment.estatus.replaceAll('_', ' ')}
          </Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.label}>
          Número de serie
        </Text>

        <Text style={styles.serialNumber}>
          {equipment.numeroSerie}
        </Text>

        <Text style={styles.label}>
          Laboratorio
        </Text>

        <Text style={styles.value}>
          {equipment.laboratorio}
        </Text>

        <Text style={styles.label}>
          Descripción
        </Text>

        <Text style={styles.value}>
          {equipment.descripcion || 'Sin descripción.'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 15,
    backgroundColor: '#EDF2F8',
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Colors.primary,
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  body: {
    padding: 15,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 10,
    marginBottom: 4,
  },
  serialNumber: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  value: {
    color: Colors.text,
    fontSize: 14,
  },
});