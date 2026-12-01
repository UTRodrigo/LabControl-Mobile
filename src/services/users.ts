
import { apiRequest } from './api';
import type { User } from './auth';

const BASE_ENDPOINT = '/api/users';

interface UpdateUserRoleResponse {
  message: string;
  user: User;
}

// GET: Consultar usuarios
export const getUsers = async (
  token: string
): Promise<User[]> => {
  return apiRequest<User[]>(BASE_ENDPOINT, {
    method: 'GET',
    token,
  });
};

// PATCH: Actualizar rol
export const updateUserRole = async (
  token: string,
  id: number,
  rol: User['rol']
): Promise<UpdateUserRoleResponse> => {
  return apiRequest<UpdateUserRoleResponse>(
    `${BASE_ENDPOINT}/${id}/role`,
    {
      method: 'PATCH',
      token,
      body: JSON.stringify({ rol }),
    }
  );
};
