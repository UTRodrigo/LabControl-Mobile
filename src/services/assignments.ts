
import { apiRequest } from './api';

import type {
  Assignment,
  AssignmentFilters,
  CreateAssignmentPayload,
  ReleaseAssignmentPayload,
} from '../types/assignment';

const BASE_ENDPOINT = '/api/labs/assignments';

// Consultar asignaciones
export const getAssignments = async (
  token: string,
  filters: AssignmentFilters = {}
): Promise<Assignment[]> => {
  const params = new URLSearchParams();

  if (filters.estatus) {
    params.append('estatus', filters.estatus);
  }

  if (filters.laboratorio) {
    params.append('laboratorio', filters.laboratorio);
  }

  const query = params.toString();

  return apiRequest<Assignment[]>(
    `${BASE_ENDPOINT}${query ? `?${query}` : ''}`,
    {
      method: 'GET',
      token,
    }
  );
};

// Asignar computadora
export const createAssignment = async (
  token: string,
  payload: CreateAssignmentPayload
): Promise<Assignment> => {
  return apiRequest<Assignment>(BASE_ENDPOINT, {
    method: 'POST',
    token,
    body: JSON.stringify(payload),
  });
};

// Liberar computadora
export const releaseAssignment = async (
  token: string,
  id: number,
  payload: ReleaseAssignmentPayload
): Promise<Assignment> => {
  return apiRequest<Assignment>(
    `${BASE_ENDPOINT}/${id}/release`,
    {
      method: 'PATCH',
      token,
      body: JSON.stringify(payload),
    }
  );
};