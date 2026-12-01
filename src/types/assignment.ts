import type { ComputerStatus } from './computer';

export type AssignmentStatus =
  | 'ASIGNADA'
  | 'LIBERADA';

export interface Assignment {
  assignmentId: number;
  computerId: number;
  pc: string;
  laboratorio: string;
  especificaciones: string;
  pcEstatus: ComputerStatus;

  userId: number;
  usuario: string;
  matricula: string;

  materia: string;
  horasUso: number;

  inicio: string;
  finEstimado: string;
  fin: string | null;

  estatus: AssignmentStatus;

  reporteFalla: boolean;
  descripcionFalla: string | null;
  liberacionForzada: boolean;
}

export interface AssignmentFilters {
  estatus?: AssignmentStatus;
  laboratorio?: string;
}

export interface CreateAssignmentPayload {
  computerId: number;
  userId: number;
  materia: string;
  horasUso: number;
}

export interface ReleaseAssignmentPayload {
  reporteFalla: boolean;
  descripcionFalla: string;
}