import type { ITier } from "../interfaces.js";
import { BaseModel, type IProjection3D } from "./base.model.js";

export class ElkaModel extends BaseModel {
  private _tiers: ITier[];
  private _projection3DTiers: IProjection3D[] = [];

  constructor(tiers: ITier[]) {
    super();
    this._tiers = tiers;
    this.initPoint();
  }

  private initPoint() {
    this._tiers.forEach((tier: ITier) => {
      for (const level of [0, 0.45, 0.9]) {
        const radius = tier.radius * (1 - level * 0.75);
        const y = tier.startPointY + level * tier.height;

        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * Math.PI * 2;

          this._projection3DTiers.push(
            this.projection3D(radius * Math.cos(a), y, radius * Math.sin(a)),
          );
        }
      }

      this._projection3DTiers.push(
        this.projection3D(0, tier.startPointY + tier.height, 0),
      );
    });
  }
}
