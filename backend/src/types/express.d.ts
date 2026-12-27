import type Sesion from "../models/Sesion";
import type Usuario from "../models/Usuario";

declare global {
  namespace Express {
    interface Request {
      usuario?: Usuario;
      sesion?: Sesion;
      token?: string;
    }
  }
}

export {};
