import {
  CANVANS_H,
  CANVANS_W,
  FOCUS,
  POZITION_PLAYER,
  PXY,
} from "./constants.js";

export interface IProjection3D {
  startPointX: number;
  startPointY: number;
  startPointZ: number;
  scale: number;
}

export class BaseModel {
  protected angle: number = 0;
  protected projection3D(x: number, y: number, z: number): IProjection3D {
    const cosAngle = Math.cos(this.angle);
    const sinAngle = Math.sin(this.angle);

    const rotatedX = x * cosAngle - z * sinAngle;
    const rotatedZ = x * sinAngle + z * cosAngle;

    const scale = FOCUS / (FOCUS + rotatedZ + POZITION_PLAYER);

    return {
      startPointX: CANVANS_W / 2 + rotatedX * scale * PXY,
      startPointY: CANVANS_H * 0.6 - (y - 2) * scale * PXY,
      startPointZ: rotatedZ,
      scale: scale,
    };
  }
}
