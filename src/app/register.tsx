
import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    Pressable,
    StyleSheet,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Link, router } from 'expo-router';
import { useAuth } from '../context/AuthContext';

export default function RegisterScreen() {
    const { signUp } = useAuth();

    const [nombre, setNombre] = useState('');
    const [matricula, setMatricula] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (
            !nombre.trim() ||
            !matricula.trim() ||
            !email.trim() ||
            !password
        ) {
            Alert.alert('Atención', 'Completa todos los campos.');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert(
                'Error',
                'Las contraseñas no coinciden.'
            );
            return;
        }

        try {
            setLoading(true);

            await signUp({
                nombre: nombre.trim(),
                matricula: matricula.trim(),
                email: email.trim(),
                password,
            });

            Alert.alert(
                'Registro exitoso',
                'Tu cuenta ha sido creada. Ahora puedes iniciar sesión.',
                [
                    {
                        text: 'Continuar',
                        onPress: () => router.replace('/login'),
                    },
                ]
            );
        } catch (error) {
            Alert.alert(
                'Error de registro',
                error instanceof Error
                    ? error.message
                    : 'No fue posible registrar tu cuenta.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Crear cuenta</Text>
            <View style={styles.accentLine} />
            <Text style={styles.subtitle}>
                Regístrate para utilizar LabControl
            </Text>

            <Text style={styles.label}>Nombre completo</Text>
            <TextInput
                style={styles.input}
                placeholder="Nombre y apellidos"
                placeholderTextColor={Colors.textSecondary}
                value={nombre}
                onChangeText={setNombre}
            />

            <Text style={styles.label}>Matrícula</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej. UTR22001"
                placeholderTextColor={Colors.textSecondary}
                value={matricula}
                onChangeText={setMatricula}
                autoCapitalize="characters"
            />

            <Text style={styles.label}>Correo electrónico</Text>
            <TextInput
                style={styles.input}
                placeholder="correo@ejemplo.com"
                placeholderTextColor={Colors.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
            />

            <Text style={styles.label}>Contraseña</Text>
            <TextInput
                style={styles.input}
                placeholder="Crea una contraseña"
                placeholderTextColor={Colors.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
            />

            <Text style={styles.label}>Confirmar contraseña</Text>
            <TextInput
                style={styles.input}
                placeholder="Repite tu contraseña"
                placeholderTextColor={Colors.textSecondary}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoCapitalize="none"
            />

            <Pressable
                style={styles.button}
                onPress={handleRegister}
                disabled={loading}
            >
                {loading ? (
                    <ActivityIndicator color={Colors.white} />
                ) : (
                    <Text style={styles.buttonText}>Registrarme</Text>
                )}
            </Pressable>

            <View style={styles.loginContainer}>
                <Text style={styles.text}>¿Ya tienes una cuenta? </Text>
                <Link href="/login" style={styles.link}>
                    Inicia sesión
                </Link>
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 25,
        backgroundColor: Colors.background,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        textAlign: 'center',
        color: Colors.primary,
    },
    accentLine: {
        width: 65,
        height: 4,
        backgroundColor: Colors.secondary,
        alignSelf: 'center',
        borderRadius: 2,
        marginTop: 10,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        textAlign: 'center',
        color: Colors.textSecondary,
        marginTop: 8,
        marginBottom: 25,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 7,
        color: Colors.primary,
    },
    input: {
        backgroundColor: Colors.surface,
        color: Colors.text,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 8,
        padding: 12,
        marginBottom: 14,
        fontSize: 15,
    },
    button: {
        backgroundColor: Colors.primary,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonText: {
        color: Colors.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    loginContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 22,
    },
    text: {
        color: Colors.textSecondary,
    },
    link: {
        color: Colors.secondary,
        fontWeight: 'bold',
    },
});