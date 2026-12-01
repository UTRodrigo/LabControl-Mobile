export type ComputerStatus =
  | 'DISPONIBLE'
  | 'OCUPADA'
  | 'MANTENIMIENTO';

export interface Computer {
  id: number;
  numeroInventario: string;
  laboratorio: string;
  especificaciones: string;
  perifericosIncluidos: string[];
  estatus: ComputerStatus;
  ultimoReporteFalla: string | null;
}

export interface ComputerFilters {
  laboratorio?: string;
  estatus?: ComputerStatus;
  search?: string;
}

export interface CreateComputerPayload {
  numeroInventario: string;
  laboratorio: string;
  especificaciones: string;
  perifericosIncluidos: string[];
}

export interface UpdateComputerPayload {
  laboratorio?: string;
  especificaciones?: string;
  perifericosIncluidos?: string[];
  estatus?: 'DISPONIBLE' | 'MANTENIMIENTO';
}

export interface UpdateComputerResponse {
  message: string;
  computer: Computer;
}