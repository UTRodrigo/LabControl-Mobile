import { setUnauthorizedHandler } from '../services/api';
import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

import {
    login,
    register,
    getCurrentUser,
    type User,
    type RegisterPayload,
} from '../services/auth';

import {
    saveToken,
    getToken,
    removeToken,
} from '../utils/tokenStorage';

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (userData: RegisterPayload) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setUnauthorizedHandler(async (failedToken) => {
            try {
                const savedToken = await getToken();

                if (savedToken !== failedToken) return;

                await removeToken();

                setToken(null);
                setUser(null);
            } catch (error) {
                console.error(
                    'Error al limpiar la sesión:',
                    error
                );

                setToken(null);
                setUser(null);
            }
        });

        return () => {
            setUnauthorizedHandler(null);
        };
    }, []);

    // Restaurar sesión al iniciar la aplicación
    useEffect(() => {
        const restoreSession = async () => {
            try {
                const savedToken = await getToken();

                if (!savedToken) {
                    return;
                }

                const response = await getCurrentUser(savedToken);

                setToken(savedToken);
                setUser(response.user);
            } catch (error) {
                console.error('Error al restaurar sesión:', error);
                await removeToken();
            } finally {
                setLoading(false);
            }
        };

        restoreSession();
    }, []);

    // Iniciar sesión
    const signIn = async (email: string, password: string) => {
        const response = await login(email, password);

        await saveToken(response.token);

        setToken(response.token);
        setUser(response.user);
    };

    // Registrar usuario
    const signUp = async (userData: RegisterPayload) => {
        await register(userData);
    };

    // Cerrar sesión
    const signOut = async () => {
        await removeToken();

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                signIn,
                signUp,
                signOut,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// Hook para consumir el contexto
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth debe utilizarse dentro de AuthProvider');
    }

    return context;
};