import { apiRequest } from './api';

import type {
  Equipment,
  EquipmentFilters,
  CreateEquipmentPayload,
  UpdateEquipmentPayload,
  UpdateEquipmentResponse,
} from '../types/equipment';

const BASE_ENDPOINT = '/api/labs/equipment';

// GET: Listar periféricos
export const getEquipment = async (
  token: string,
  filters: EquipmentFilters = {}
): Promise<Equipment[]> => {
  const params = new URLSearchParams();

  if (filters.laboratorio) {
    params.append('laboratorio', filters.laboratorio);
  }

  if (filters.tipo) {
    params.append('tipo', filters.tipo);
  }

  if (filters.estatus) {
    params.append('estatus', filters.estatus);
  }

  const query = params.toString();

  return apiRequest<Equipment[]>(
    `${BASE_ENDPOINT}${query ? `?${query}` : ''}`,
    {
      method: 'GET',
      token,
    }
  );
};

// POST: Registrar periférico
export const createEquipment = async (
  token: string,
  equipmentData: CreateEquipmentPayload
): Promise<Equipment> => {
  return apiRequest<Equipment>(BASE_ENDPOINT, {
    method: 'POST',
    token,
    body: JSON.stringify(equipmentData),
  });
};

// PATCH: Actualizar periférico
export const updateEquipment = async (
  token: string,
  id: number,
  equipmentData: UpdateEquipmentPayload
): Promise<UpdateEquipmentResponse> => {
  return apiRequest<UpdateEquipmentResponse>(
    `${BASE_ENDPOINT}/${id}`,
    {
      method: 'PATCH',
      token,
      body: JSON.stringify(equipmentData),
    }
  );
};