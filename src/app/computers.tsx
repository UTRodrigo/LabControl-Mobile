import { useEffect, useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    FlatList,
    StyleSheet,
    ActivityIndicator,
    Alert
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';

import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';

import {
    getComputers,
    getLabs,
    createComputer,
    updateComputer,
} from '../services/computer';

import type {
    Computer,
    ComputerFilters,
    ComputerStatus,
    CreateComputerPayload,
} from '../types/computer';

import ComputerCard from '../components/ComputerCard';
import ComputerForm from '../components/ComputerForm';
import AssignmentForm from '../components/AssignmentForm';
import { createAssignment } from '../services/assignments';

export default function ComputersScreen() {
    const { token, user } = useAuth();
    const isAdmin = user?.rol === 'ADMIN';

    const [computers, setComputers] = useState<Computer[]>([]);
    const [labs, setLabs] = useState<string[]>([]);
    const [selectedComputer, setSelectedComputer] =
        useState<Computer | null>(null);

    const [search, setSearch] = useState('');
    const [laboratorio, setLaboratorio] = useState('');
    const [estatus, setEstatus] = useState<ComputerStatus | ''>('');

    const [filters, setFilters] = useState<ComputerFilters>({});
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [labsError, setLabsError] = useState('');

    const [editor, setEditor] = useState<{
        computer: Computer | null;
    } | null>(null);

    const [actionBusy, setActionBusy] = useState(false);
    const [success, setSuccess] = useState('');

    // Consultar laboratorios
    useEffect(() => {
        if (!token) return;

        let active = true;

        getLabs(token)
            .then((data) => {
                if (active) {
                    setLabs(data);
                    setLabsError('');
                }
            })
            .catch(() => {
                if (active) {
                    setLabsError('No fue posible cargar los laboratorios.');
                }
            });

        return () => {
            active = false;
        };
    }, [token, refreshKey]);

    // Consultar computadoras
    useEffect(() => {
        if (!token) return;

        let active = true;

        getComputers(token, filters)
            .then((data) => {
                if (active) {
                    setComputers(data);
                    setError('');
                }
            })
            .catch((error) => {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'No fue posible consultar las computadoras.'
                    );
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                    setRefreshing(false);
                }
            });

        return () => {
            active = false;
        };
    }, [token, filters, refreshKey]);

    const handleSearch = () => {
        setLoading(true);
        setError('');

        setFilters({
            search: search.trim(),
            laboratorio,
            estatus: estatus || undefined,
        });
    };

    const handleReset = () => {
        setSearch('');
        setLaboratorio('');
        setEstatus('');
        setError('');
        setLoading(true);
        setFilters({});
    };

    const handleRefresh = () => {
        setError('');
        setRefreshing(true);
        setRefreshKey((previous) => previous + 1);
    };


    const handleSaveComputer = async (
        payload: CreateComputerPayload
    ) => {
        if (!isAdmin || !token || !editor) {
            throw new Error('Acceso restringido.');
        }

        setSuccess('');

        if (editor.computer) {
            await updateComputer(token, editor.computer.id, {
                laboratorio: payload.laboratorio,
                especificaciones: payload.especificaciones,
                perifericosIncluidos: payload.perifericosIncluidos,
            });

            setSuccess('Computadora actualizada correctamente.');
        } else {
            await createComputer(token, payload);

            setSuccess('Computadora registrada correctamente.');
        }

        setEditor(null);
        handleRefresh();
    };

    const handleChangeStatus = (computer: Computer) => {
        if (!isAdmin || !token || actionBusy) return;

        if (
            computer.estatus !== 'DISPONIBLE' &&
            computer.estatus !== 'MANTENIMIENTO'
        ) {
            return;
        }

        const newStatus =
            computer.estatus === 'DISPONIBLE'
                ? 'MANTENIMIENTO'
                : 'DISPONIBLE';

        Alert.alert(
            'Confirmar cambio de estado',
            `¿Cambiar ${computer.numeroInventario} a ${newStatus}?`,
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                },
                {
                    text: 'Confirmar',
                    onPress: async () => {
                        try {
                            setActionBusy(true);
                            setSuccess('');

                            await updateComputer(token, computer.id, {
                                estatus: newStatus,
                            });

                            setSuccess('Estado actualizado correctamente.');

                            handleRefresh();
                        } catch (error) {
                            Alert.alert(
                                'Error',
                                error instanceof Error
                                    ? error.message
                                    : 'No fue posible actualizar el estado.'
                            );
                        } finally {
                            setActionBusy(false);
                        }
                    },
                },
            ]
        );
    };


    const handleAssignComputer = async (payload: {
        materia: string;
        horasUso: number;
    }) => {
        if (!token || !user || !selectedComputer) {
            throw new Error('No existe una sesión válida.');
        }

        if (selectedComputer.estatus !== 'DISPONIBLE') {
            throw new Error('La computadora no está disponible.');
        }

        setSuccess('');

        await createAssignment(token, {
            computerId: selectedComputer.id,
            userId: user.id,
            materia: payload.materia,
            horasUso: payload.horasUso,
        });

        setSelectedComputer(null);

        setSuccess('Computadora asignada correctamente.');

        handleRefresh();
    };


    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>LabControl</Text>

                <Pressable onPress={() => router.replace('/')}>
                    <Text style={styles.backButton}>Inicio</Text>
                </Pressable>
            </View>

            <View style={styles.accentLine} />

            <FlatList
                data={loading || error ? [] : computers}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <ComputerCard
                        computer={item}
                        isAdmin={isAdmin}
                        busy={actionBusy || loading || refreshing}
                        onEdit={(computer) => setEditor({ computer })}
                        onChangeStatus={handleChangeStatus}
                        onAssign={setSelectedComputer}
                    />
                )}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListHeaderComponent={
                    <View>
                        <Text style={styles.tag}>INVENTARIO</Text>

                        <Text style={styles.title}>Computadoras</Text>

                        <Text style={styles.subtitle}>
                            Consulta los equipos de los laboratorios.
                        </Text>

                        {isAdmin && (
                            <Pressable
                                style={styles.registerButton}
                                onPress={() => setEditor({ computer: null })}
                                disabled={actionBusy}
                            >
                                <Text style={styles.buttonText}>
                                    + Registrar computadora
                                </Text>
                            </Pressable>
                        )}

                        <View style={styles.filters}>
                            <Text style={styles.label}>
                                Buscar computadora
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Buscar equipo..."
                                placeholderTextColor={Colors.textSecondary}
                                value={search}
                                onChangeText={setSearch}
                                autoCapitalize="none"
                            />

                            <Text style={styles.label}>Laboratorio</Text>

                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={laboratorio}
                                    onValueChange={setLaboratorio}
                                    style={styles.picker}
                                    dropdownIconColor={Colors.primary}
                                >
                                    <Picker.Item
                                        label="Todos los laboratorios"
                                        value=""
                                    />

                                    {labs.map((lab) => (
                                        <Picker.Item
                                            key={lab}
                                            label={lab}
                                            value={lab}
                                        />
                                    ))}
                                </Picker>
                            </View>

                            <Text style={styles.label}>Estado</Text>

                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={estatus}
                                    onValueChange={(value) => setEstatus(value)}
                                    style={styles.picker}
                                    dropdownIconColor={Colors.primary}
                                >
                                    <Picker.Item
                                        label="Todos los estados"
                                        value=""
                                    />

                                    <Picker.Item
                                        label="Disponible"
                                        value="DISPONIBLE"
                                    />

                                    <Picker.Item
                                        label="Ocupada"
                                        value="OCUPADA"
                                    />

                                    <Picker.Item
                                        label="Mantenimiento"
                                        value="MANTENIMIENTO"
                                    />
                                </Picker>
                            </View>

                            <View style={styles.actions}>
                                <Pressable
                                    style={styles.searchButton}
                                    onPress={handleSearch}
                                    disabled={loading || refreshing}
                                >
                                    <Text style={styles.buttonText}>
                                        Buscar
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.resetButton}
                                    onPress={handleReset}
                                    disabled={loading || refreshing}
                                >
                                    <Text style={styles.resetText}>
                                        Limpiar
                                    </Text>
                                </Pressable>
                            </View>
                        </View>

                        {!!success && (
                            <View style={styles.successMessage}>
                                <Text style={styles.successText}>
                                    {success}
                                </Text>
                            </View>
                        )}

                        {!!labsError && (
                            <Text style={styles.error}>
                                {labsError}
                            </Text>
                        )}

                        {!loading && !error && (
                            <Text style={styles.count}>
                                {computers.length} computadora(s) encontrada(s)
                            </Text>
                        )}
                    </View>
                }
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator
                            size="large"
                            color={Colors.primary}
                            style={styles.loader}
                        />
                    ) : error ? (
                        <View>
                            <Text style={styles.error}>{error}</Text>

                            <Pressable
                                style={styles.searchButton}
                                onPress={handleRefresh}
                            >
                                <Text style={styles.buttonText}>
                                    Reintentar
                                </Text>
                            </Pressable>
                        </View>
                    ) : (
                        <Text style={styles.empty}>
                            No se encontraron computadoras con estos filtros.
                        </Text>
                    )
                }
            />

            {isAdmin && editor && (
                <ComputerForm
                    computer={editor.computer}
                    onSave={handleSaveComputer}
                    onClose={() => setEditor(null)}
                />
            )}

            {selectedComputer && (
                <AssignmentForm
                    mode="assign"
                    title={selectedComputer.numeroInventario}
                    subtitle={selectedComputer.laboratorio}
                    onAssign={handleAssignComputer}
                    onClose={() => setSelectedComputer(null)}
                />
            )}

        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Colors.primary,
        padding: 20,
    },
    headerTitle: {
        color: Colors.white,
        fontSize: 25,
        fontWeight: 'bold',
    },
    backButton: {
        color: Colors.white,
        fontWeight: '600',
    },
    accentLine: {
        height: 4,
        backgroundColor: Colors.secondary,
    },
    listContent: {
        padding: 20,
        paddingBottom: 35,
        flexGrow: 1,
    },
    tag: {
        fontSize: 11,
        fontWeight: 'bold',
        letterSpacing: 2,
        color: Colors.success,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.primary,
        marginTop: 5,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginTop: 5,
        marginBottom: 20,
    },
    filters: {
        padding: 15,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 12,
    },
    label: {
        fontSize: 13,
        fontWeight: '600',
        color: Colors.primary,
        marginBottom: 7,
    },
    input: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 7,
        padding: 12,
        color: Colors.text,
        marginBottom: 15,
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 7,
        marginBottom: 15,
        backgroundColor: Colors.surface,
    },
    picker: {
        color: Colors.text,
    },
    actions: {
        flexDirection: 'row',
        gap: 10,
    },
    searchButton: {
        flexGrow: 1,
        backgroundColor: Colors.primary,
        borderRadius: 7,
        padding: 12,
        alignItems: 'center',
    },
    resetButton: {
        flexGrow: 1,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 7,
        padding: 12,
        alignItems: 'center',
    },
    buttonText: {
        color: Colors.white,
        fontWeight: 'bold',
    },
    resetText: {
        color: Colors.primary,
        fontWeight: 'bold',
    },
    count: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginVertical: 20,
    },
    loader: {
        marginVertical: 35,
    },
    error: {
        color: Colors.error,
        textAlign: 'center',
        marginVertical: 25,
    },
    empty: {
        color: Colors.textSecondary,
        textAlign: 'center',
        marginVertical: 25,
    },
    registerButton: {
        backgroundColor: Colors.primary,
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 20,
    },
    successMessage: {
        backgroundColor: '#E7F7F5',
        borderLeftWidth: 4,
        borderLeftColor: Colors.success,
        borderRadius: 6,
        padding: 12,
        marginTop: 15,
    },
    successText: {
        color: Colors.success,
        fontSize: 13,
        fontWeight: '600',
    },
});