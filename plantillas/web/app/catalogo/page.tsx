
import { EnlaceHeroe } from "../../../../apps/web/components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";
import type { Heroe } from "../../../../packages/dominio/tipos";

type RespuestaCatalogo = {
  heroes: Heroe[];
};

export default async function Catalogo() {
  const datos = (await cargarCatalogoServidor(
    API_NEXO
  )) as RespuestaCatalogo;

  const heroes = datos.heroes;

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>

      <FiltrosCatalogo heroes={heroes} />

      <section aria-label="Héroes del catálogo">
        <h2>Héroes disponibles ({heroes.length})</h2>

        <ul>
          {heroes.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe
                heroe={{
                  id: heroe.id,
                  nombre: heroe.nombre,
                }}
              />
            </li>
          ))}
        </ul>
      </section>

      <Pendiente pasos={[17, 25]} titulo="Tarjetas de héroes">
        Utiliza TarjetaHeroe para mostrar el retrato, rol, coste y
        estadísticas de cada héroe (paso 17). Aprovecha la caché
        del paso 25 para evitar peticiones repetidas.
      </Pendiente>
    </main>
  );
}
