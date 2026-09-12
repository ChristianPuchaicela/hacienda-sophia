import type { EfectosReserva, ReservaContext, ReservaEstado, ReservaEvento } from "./reserva.types.js";
export declare const efectosPorDefecto: EfectosReserva;
export declare function transicionar(estado: ReservaEstado, evento: ReservaEvento, ctx: ReservaContext, efectos?: EfectosReserva): ReservaEstado;
