interface IBase {
  pointZ: number;
}

export interface IPoint extends IBase {
  pointX: number;
  pointY: number;
}

/**
 * Интерфейс яруса ёлки
 */
export interface ITier extends IBase {
  radius: number;
  startPointY: number;
  height: number;
  color: string;
}

/**
 * Интерфейс шара
 */
export interface IBalls extends IPoint {
  rotatedX: number;
  rotatedY: number;
  rotatedZ: number;
  name: string;
  questSuccess: boolean;
  phase: number; // TODO не понятно
}

/**
 * Интерфейс снега
 */
export interface ISnow extends IPoint {
  speed: number;
}
