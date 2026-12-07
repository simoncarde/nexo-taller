
import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

const heroes = [
  { id: 73, nombre: "Órbita" },
  { id: 74, nombre: "Centella" },
  { id: 75, nombre: "Titán" },
];

export default function Catalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>

      <FiltrosCatalogo />

      <section aria-label="Héroes de demostración">
        <h2>Enlaces a fichas de héroes</h2>

        <ul>
          {heroes.map((heroe) => (
            <li key={heroe.id}>
              <EnlaceHeroe heroe={heroe} />
            </li>
          ))}
        </ul>
      </section>

      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas
        con obtenerHeroes) y dibuja las tarjetas. Usa la caché del paso 25
        para no repetir peticiones.
      </Pendiente>
    </main>
  );
}
