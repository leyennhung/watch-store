export type MovementType =
  | 'QUARTZ'
  | 'AUTOMATIC'
  | 'MANUAL'
  | 'SOLAR'
  | 'KINETIC'
  | 'SPRING_DRIVE'
  | 'SMART';

export interface Movement {
  id: number;
  name: string;
  type: MovementType;
  manufacturer: string | null;
  powerReserve: number | null;
  jewelCount: number | null;
  frequency: number | null;
  description: string | null;
}

export interface AdminMovement {
  id: number;
  name: string;
  type: MovementType;
  manufacturer: string | null;
  powerReserve: number | null;
  jewelCount: number | null;
  frequency: number | null;
  description: string | null;
}

export interface MovementRequest {
  name: string;
  type: MovementType;
  manufacturer?: string | null;
  powerReserve?: number | null;
  jewelCount?: number | null;
  frequency?: number | null;
  description?: string | null;
}