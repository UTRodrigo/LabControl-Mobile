export type EquipmentStatus =
  | 'DISPONIBLE'
  | 'EN_USO'
  | 'MANTENIMIENTO'
  | 'BAJA';

export interface Equipment {
  id: number;
  tipo: string;
  numeroSerie: string;
  laboratorio: string;
  descripcion: string;
  estatus: EquipmentStatus;
}

export interface EquipmentFilters {
  laboratorio?: string;
  tipo?: string;
  estatus?: EquipmentStatus;
}

export interface CreateEquipmentPayload {
  tipo: string;
  numeroSerie: string;
  laboratorio: string;
  descripcion: string;
}

export interface UpdateEquipmentPayload {
  tipo?: string;
  numeroSerie?: string;
  laboratorio?: string;
  descripcion?: string;
  estatus?: EquipmentStatus;
}

export interface UpdateEquipmentResponse {
  message: string;
  equipment: Equipment;
}