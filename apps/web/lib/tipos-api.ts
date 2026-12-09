export type EntradaEquipo = {
    nombre: string;
    integrantes: number[];
};

export type Equipo = {
    id: number;
    usuarioId: number;
    nombre: string;
    integrantes: number[];
    coste: number;
    potencia: number;
    roles: string[];
};

export type EntradaAsignacion = {
    equipoId: number;
    misionId: number;
};

export type Asignacion = {
    id: number;
    usuarioId: number;
    equipoId: number;
    misionId: number;
};
