import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Colors } from '../constants/colors';

import type {
    Computer,
    ComputerStatus,
} from '../types/computer';

interface ComputerCardProps {
    computer: Computer;
    isAdmin?: boolean;
    busy?: boolean;
    onEdit?: (computer: Computer) => void;
    onChangeStatus?: (computer: Computer) => void;
    onAssign?: (computer: Computer) => void;
}

const statusColors: Record<
    ComputerStatus,
    { background: string; text: string }
> = {
    DISPONIBLE: {
        background: '#E7F7F5',
        text: Colors.success,
    },
    OCUPADA: {
        background: '#FFF1F2',
        text: Colors.error,
    },
    MANTENIMIENTO: {
        background: '#FFF4E5',
        text: '#B45309',
    },
};

export default function ComputerCard({
    computer,
    isAdmin = false,
    busy = false,
    onEdit,
    onChangeStatus,
    onAssign
}: ComputerCardProps) {
    const status = statusColors[computer.estatus];
    const isOccupied = computer.estatus === 'OCUPADA';
    const isAvailable = computer.estatus === 'DISPONIBLE';
    const isMaintenance = computer.estatus === 'MANTENIMIENTO';

    return (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.inventory}>
                    {computer.numeroInventario}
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
                        {computer.estatus}
                    </Text>
                </View>
            </View>

            <View style={styles.body}>
                <Text style={styles.label}>Laboratorio</Text>

                <Text style={styles.lab}>
                    {computer.laboratorio}
                </Text>

                <Text style={styles.label}>Especificaciones</Text>

                <Text style={styles.value}>
                    {computer.especificaciones}
                </Text>

                <Text style={styles.label}>
                    Periféricos incluidos
                </Text>

                <View style={styles.peripherals}>
                    {computer.perifericosIncluidos?.length > 0 ? (
                        computer.perifericosIncluidos.map((item, index) => (
                            <View key={index} style={styles.peripheralTag}>
                                <Text style={styles.peripheralText}>
                                    {item}
                                </Text>
                            </View>
                        ))
                    ) : (
                        <Text style={styles.value}>
                            Sin periféricos registrados.
                        </Text>
                    )}
                </View>

                {!!computer.ultimoReporteFalla && (
                    <View style={styles.report}>
                        <Text style={styles.reportTitle}>
                            Último reporte de falla
                        </Text>

                        <Text style={styles.value}>
                            {computer.ultimoReporteFalla}
                        </Text>
                    </View>
                )}
            </View>

            {isAvailable && onAssign && (
                <View style={styles.cardActions}>
                    <Pressable
                        style={styles.assignButton}
                        onPress={() => onAssign(computer)}
                        disabled={busy}
                    >
                        <Text style={styles.assignText}>
                            Asignar computadora
                        </Text>
                    </Pressable>
                </View>
            )}

            {isAdmin && (
                <View style={styles.cardActions}>
                    <Pressable
                        style={styles.editButton}
                        onPress={() => onEdit?.(computer)}
                        disabled={busy}
                    >
                        <Text style={styles.editText}>
                            Editar computadora
                        </Text>
                    </Pressable>

                    {!isOccupied && (isAvailable || isMaintenance) && (
                        <Pressable
                            style={
                                isAvailable
                                    ? styles.maintenanceButton
                                    : styles.availableButton
                            }
                            onPress={() => onChangeStatus?.(computer)}
                            disabled={busy}
                        >
                            <Text
                                style={
                                    isAvailable
                                        ? styles.maintenanceText
                                        : styles.availableText
                                }
                            >
                                {isAvailable
                                    ? 'Enviar a mantenimiento'
                                    : 'Marcar disponible'}
                            </Text>
                        </Pressable>
                    )}

                    {isOccupied && (
                        <Text style={styles.actionHint}>
                            El estado se gestiona desde las asignaciones.
                        </Text>
                    )}
                </View>
            )}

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
    inventory: {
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
        fontSize: 12,
        color: Colors.textSecondary,
        marginTop: 10,
        marginBottom: 4,
    },
    lab: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    value: {
        fontSize: 14,
        color: Colors.text,
    },
    peripherals: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    peripheralTag: {
        backgroundColor: Colors.background,
        borderRadius: 5,
        paddingHorizontal: 9,
        paddingVertical: 5,
    },
    peripheralText: {
        fontSize: 12,
        color: Colors.text,
    },
    report: {
        backgroundColor: '#FFF1F2',
        borderLeftWidth: 3,
        borderLeftColor: Colors.secondary,
        padding: 10,
        marginTop: 15,
    },
    reportTitle: {
        fontWeight: 'bold',
        color: Colors.error,
        marginBottom: 5,
    },

    cardActions: {
        padding: 15,
        gap: 10,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    editButton: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 7,
        padding: 12,
        alignItems: 'center',
    },
    editText: {
        color: Colors.primary,
        fontWeight: '600',
    },
    maintenanceButton: {
        backgroundColor: '#FFF4E5',
        borderRadius: 7,
        padding: 12,
        alignItems: 'center',
    },
    maintenanceText: {
        color: '#B45309',
        fontWeight: '600',
    },
    availableButton: {
        backgroundColor: '#E7F7F5',
        borderRadius: 7,
        padding: 12,
        alignItems: 'center',
    },
    availableText: {
        color: Colors.success,
        fontWeight: '600',
    },
    actionHint: {
        color: Colors.textSecondary,
        fontSize: 12,
        textAlign: 'center',
    },
    assignButton: {
        backgroundColor: Colors.primary,
        padding: 13,
        borderRadius: 8,
        alignItems: 'center',
    },
    assignText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
});