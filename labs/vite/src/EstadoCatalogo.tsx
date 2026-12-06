export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};

export function EstadoCatalogo(props: Props) {
  if (props.estado === "cargando") {
    return <p role="status">Cargando héroes...</p>;
  }

  if (props.estado === "error") {
    return (
      <div>
        <p role="alert">{props.error}</p>
        <button type="button" onClick={props.onReintentar}>
          Reintentar
        </button>
      </div>
    );
  }

  if (props.heroes.length === 0) {
    return <p>Sin héroes</p>;
  }

  return (
    <div>
      {props.heroes.map((heroe) => (
        <button
          key={heroe.id}
          type="button"
          onClick={() => props.onSeleccionar(heroe.id)}
        >
          {heroe.nombre}
        </button>
      ))}
    </div>
  );
}
