
import { apiRequest } from './api';

// Información del usuario autenticado
export interface User {
  id: number;
  nombre: string;
  matricula: string;
  email: string;
  rol: 'USER' | 'ADMIN';
  activo: boolean;
  createdAt: string;
}

// Respuesta del Login
export interface LoginResponse {
  token: string;
  user: User;
}

// Datos para registrar un usuario
export interface RegisterPayload {
  nombre: string;
  matricula: string;
  email: string;
  password: string;
}

// Respuesta del Registro
export interface RegisterResponse {
  message: string;
  user: User;
}

// Respuesta de restauración de sesión
export interface MeResponse {
  user: User;
}

// POST /api/auth/login
export const login = async (
  email: string,
  password: string
): Promise<LoginResponse> => {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
};

// POST /api/auth/register
export const register = async (
  userData: RegisterPayload
): Promise<RegisterResponse> => {
  return apiRequest<RegisterResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      ...userData,
      rol: 'USER',
    }),
  });
};

// GET /api/auth/me
export const getCurrentUser = async (
  token: string
): Promise<MeResponse> => {
  return apiRequest<MeResponse>('/api/auth/me', {
    method: 'GET',
    token,
  });
};