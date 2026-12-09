import { MovementType } from "../types/movement.type";


export const MOVEMENT_TYPE_LABELS: Record<MovementType, string> = {
  QUARTZ: 'Quartz (Pin)',
  AUTOMATIC: 'Automatic (Tự động)',
  MANUAL: 'Manual (Lên cót tay)',
  SOLAR: 'Solar (Năng lượng mặt trời)',
  KINETIC: 'Kinetic',
  SPRING_DRIVE: 'Spring Drive',
  SMART: 'Smart (Thông minh)',
};

export const MOVEMENT_TYPES = Object.keys( MOVEMENT_TYPE_LABELS) as MovementType[];
