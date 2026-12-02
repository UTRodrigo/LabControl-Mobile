import { useEffect, useState } from 'react';

import {
    View,
    Text,
    TextInput,
    Pressable,
    FlatList,
    StyleSheet,
    ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Picker } from '@react-native-picker/picker';
import { router } from 'expo-router';

import { useAuth } from '../context/AuthContext';
import { Colors } from '../constants/colors';
import { getEquipment, createEquipment, } from '../services/equipment';

import type {
    Equipment,
    EquipmentStatus,
    EquipmentFilters,
    CreateEquipmentPayload,
} from '../types/equipment';

import EquipmentCard from '../components/EquipmentCard';
import EquipmentForm from '../components/EquipmentForm';

export default function EquipmentScreen() {
    const { token, user } = useAuth();
    const isAdmin = user?.rol === 'ADMIN';

    const [equipment, setEquipment] = useState<Equipment[]>([]);
    const [labs, setLabs] = useState<string[]>([]);
    const [types, setTypes] = useState<string[]>([]);

    const [search, setSearch] = useState('');
    const [laboratorio, setLaboratorio] = useState('');
    const [tipo, setTipo] = useState('');
    const [estatus, setEstatus] = useState<EquipmentStatus | ''>('');

    const [appliedSearch, setAppliedSearch] = useState('');
    const [filters, setFilters] = useState<EquipmentFilters>({});
    const [refreshKey, setRefreshKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [optionsError, setOptionsError] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [success, setSuccess] = useState('');

    // Cargar opciones de filtros
    useEffect(() => {
        if (!token) return;

        let active = true;

        getEquipment(token)
            .then((data) => {
                if (!active) return;

                setLabs(
                    [...new Set(
                        data.map((item) => item.laboratorio)
                            .filter(Boolean)
                    )].sort()
                );

                setTypes(
                    [...new Set(
                        data.map((item) => item.tipo)
                            .filter(Boolean)
                    )].sort()
                );

                setOptionsError('');
            })
            .catch(() => {
                if (active) {
                    setOptionsError(
                        'No fue posible cargar las opciones de filtros.'
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [token, refreshKey]);

    // Consultar periféricos
    useEffect(() => {
        if (!token) return;

        let active = true;

        getEquipment(token, filters)
            .then((data) => {
                if (active) {
                    setEquipment(data);
                    setError('');
                }
            })
            .catch((error) => {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : 'No fue posible consultar los periféricos.'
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

    // Búsqueda local
    const filteredEquipment = equipment.filter((item) => {
        const text = [
            item.numeroSerie,
            item.tipo,
            item.descripcion,
            item.laboratorio,
        ].join(' ').toLowerCase();

        return text.includes(appliedSearch.toLowerCase());
    });

    const handleSearch = () => {
        setLoading(true);
        setError('');

        setAppliedSearch(search.trim());

        setFilters({
            laboratorio,
            tipo,
            estatus: estatus || undefined,
        });
    };

    const handleReset = () => {
        setSearch('');
        setLaboratorio('');
        setTipo('');
        setEstatus('');

        setAppliedSearch('');
        setFilters({});
        setLoading(true);
        setError('');
    };

    const handleRefresh = () => {
        setError('');
        setRefreshing(true);
        setRefreshKey((previous) => previous + 1);
    };

    const handleSaveEquipment = async (
        payload: CreateEquipmentPayload
    ) => {
        if (!isAdmin || !token) {
            throw new Error('Acceso restringido.');
        }

        setSuccess('');

        await createEquipment(token, payload);

        setShowForm(false);
        setSuccess('Periférico registrado correctamente.');

        handleRefresh();
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>
                    LabControl
                </Text>

                <Pressable onPress={() => router.replace('/')}>
                    <Text style={styles.backButton}>Inicio</Text>
                </Pressable>
            </View>

            <View style={styles.accentLine} />

            <FlatList
                data={loading || error ? [] : filteredEquipment}
                keyExtractor={(item) => item.id.toString()}
                renderItem={({ item }) => (
                    <EquipmentCard equipment={item} />
                )}
                contentContainerStyle={styles.listContent}
                keyboardShouldPersistTaps="handled"
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListHeaderComponent={
                    <View>
                        <Text style={styles.tag}>INVENTARIO</Text>

                        <Text style={styles.title}>
                            Periféricos
                        </Text>

                        <Text style={styles.subtitle}>
                            Consulta los equipos complementarios
                            de los laboratorios.
                        </Text>

                        {isAdmin && (
                            <Pressable
                                style={styles.registerButton}
                                onPress={() => setShowForm(true)}
                                disabled={loading || refreshing}
                            >
                                <Text style={styles.buttonText}>
                                    + Registrar periférico
                                </Text>
                            </Pressable>
                        )}

                        <View style={styles.filters}>
                            <Text style={styles.label}>
                                Buscar periférico
                            </Text>

                            <TextInput
                                style={styles.input}
                                placeholder="Número de serie, descripción..."
                                placeholderTextColor={Colors.textSecondary}
                                value={search}
                                onChangeText={setSearch}
                                autoCapitalize="none"
                            />

                            <Text style={styles.label}>
                                Laboratorio
                            </Text>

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

                            <Text style={styles.label}>Tipo</Text>

                            <View style={styles.pickerContainer}>
                                <Picker
                                    selectedValue={tipo}
                                    onValueChange={setTipo}
                                    style={styles.picker}
                                    dropdownIconColor={Colors.primary}
                                >
                                    <Picker.Item
                                        label="Todos los tipos"
                                        value=""
                                    />

                                    {types.map((type) => (
                                        <Picker.Item
                                            key={type}
                                            label={type}
                                            value={type}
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
                                        label="En uso"
                                        value="EN_USO"
                                    />

                                    <Picker.Item
                                        label="Mantenimiento"
                                        value="MANTENIMIENTO"
                                    />

                                    <Picker.Item
                                        label="Baja"
                                        value="BAJA"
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

                        {!!optionsError && (
                            <Text style={styles.error}>
                                {optionsError}
                            </Text>
                        )}

                        {!loading && !error && (
                            <Text style={styles.count}>
                                {filteredEquipment.length} periférico(s)
                                encontrado(s)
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
                            <Text style={styles.error}>
                                {error}
                            </Text>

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
                            No se encontraron periféricos
                            con estos filtros.
                        </Text>
                    )
                }
            />
            {isAdmin && showForm && (
                <EquipmentForm
                    onSave={handleSaveEquipment}
                    onClose={() => setShowForm(false)}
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