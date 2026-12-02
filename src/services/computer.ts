import { apiRequest } from './api';

import type {
  Computer,
  ComputerFilters,
  CreateComputerPayload,
  UpdateComputerPayload,
  UpdateComputerResponse,
} from '../types/computer';

const BASE_ENDPOINT = '/api/labs/computers';

// GET: Listar computadoras
export const getComputers = async (
  token: string,
  filters: ComputerFilters = {}
): Promise<Computer[]> => {
  const params = new URLSearchParams();

  if (filters.laboratorio) {
    params.append('laboratorio', filters.laboratorio);
  }

  if (filters.estatus) {
    params.append('estatus', filters.estatus);
  }

  if (filters.search) {
    params.append('search', filters.search);
  }

  const query = params.toString();

  return apiRequest<Computer[]>(
    `${BASE_ENDPOINT}${query ? `?${query}` : ''}`,
    {
      method: 'GET',
      token,
    }
  );
};

// GET: Consultar laboratorios existentes
export const getLabs = async (
  token: string
): Promise<string[]> => {
  return apiRequest<string[]>(`${BASE_ENDPOINT}/labs`, {
    method: 'GET',
    token,
  });
};

// GET: Consultar detalle de una computadora
export const getComputerById = async (
  token: string,
  id: number
): Promise<Computer> => {
  return apiRequest<Computer>(`${BASE_ENDPOINT}/${id}`, {
    method: 'GET',
    token,
  });
};

// POST: Registrar computadora (ADMIN)
export const createComputer = async (
  token: string,
  computerData: CreateComputerPayload
): Promise<Computer> => {
  return apiRequest<Computer>(BASE_ENDPOINT, {
    method: 'POST',
    token,
    body: JSON.stringify(computerData),
  });
};

// PATCH: Editar computadora (ADMIN)
export const updateComputer = async (
  token: string,
  id: number,
  computerData: UpdateComputerPayload
): Promise<UpdateComputerResponse> => {
  return apiRequest<UpdateComputerResponse>(
    `${BASE_ENDPOINT}/${id}`,
    {
      method: 'PATCH',
      token,
      body: JSON.stringify(computerData),
    }
  );
};