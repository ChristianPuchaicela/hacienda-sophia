import * as runtime from "@prisma/client/runtime/index-browser";
export const Decimal = runtime.Decimal;
export const NullTypes = {
    DbNull: runtime.NullTypes.DbNull,
    JsonNull: runtime.NullTypes.JsonNull,
    AnyNull: runtime.NullTypes.AnyNull,
};
export const DbNull = runtime.DbNull;
export const JsonNull = runtime.JsonNull;
export const AnyNull = runtime.AnyNull;
export const ModelName = {
    Usuario: 'Usuario',
    Reserva: 'Reserva'
};
export const TransactionIsolationLevel = runtime.makeStrictEnum({
    ReadUncommitted: 'ReadUncommitted',
    ReadCommitted: 'ReadCommitted',
    RepeatableRead: 'RepeatableRead',
    Serializable: 'Serializable'
});
export const UsuarioScalarFieldEnum = {
    id: 'id',
    email: 'email',
    passwordHash: 'passwordHash',
    rol: 'rol',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const ReservaScalarFieldEnum = {
    id: 'id',
    experienciaId: 'experienciaId',
    eventoId: 'eventoId',
    fecha: 'fecha',
    personas: 'personas',
    clienteNombre: 'clienteNombre',
    clienteEmail: 'clienteEmail',
    clienteTelefono: 'clienteTelefono',
    estado: 'estado',
    metodoPago: 'metodoPago',
    montoCentavos: 'montoCentavos',
    comprobanteArchivo: 'comprobanteArchivo',
    kushkiTicketNumber: 'kushkiTicketNumber',
    asistenciaRegistrada: 'asistenciaRegistrada',
    motivoCancelacion: 'motivoCancelacion',
    porcentajeReembolso: 'porcentajeReembolso',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
};
export const SortOrder = {
    asc: 'asc',
    desc: 'desc'
};
export const QueryMode = {
    default: 'default',
    insensitive: 'insensitive'
};
export const NullsOrder = {
    first: 'first',
    last: 'last'
};
//# sourceMappingURL=prismaNamespaceBrowser.js.map