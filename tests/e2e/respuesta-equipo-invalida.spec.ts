
import { expect, test } from "@playwright/test";

const alias = process.env.NEXO_ALIAS;
const clave = process.env.NEXO_CLAVE;
const baseURL = process.env.NEXO_URL ?? "http://localhost:3000";

test.skip(!alias || !clave, "Define NEXO_ALIAS y NEXO_CLAVE.");

test("crearEquipo rechaza una respuesta 200 con estructura inválida", async ({
  page,
}) => {
  let postInterceptado = false;

  // Simulamos el catálogo para no depender de los datos externos.
  await page.route("**/api/nexo/v2/catalogo", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        heroes: [
          {
            id: 101,
            nombre: "Héroe de prueba 1",
            rol: "Tanque",
            coste: 10,
            fuerza: 10,
            inteligencia: 5,
            velocidad: 5,
          },
          {
            id: 102,
            nombre: "Héroe de prueba 2",
            rol: "Soporte",
            coste: 10,
            fuerza: 5,
            inteligencia: 10,
            velocidad: 5,
          },
        ],
        misiones: [
          {
            id: 201,
            nombre: "Misión de prueba",
            presupuesto: 100,
            objetivo: 10,
            rolesRequeridos: ["Tanque", "Soporte"],
          },
        ],
      }),
    });
  });

  // Simulamos una respuesta HTTP 200 con estructura inválida.
  await page.route("**/api/nexo/v2/equipos", async (route) => {
    if (route.request().method() === "POST") {
      postInterceptado = true;

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          id: "18",
          nombre: "Equipo inválido",
        }),
      });

      return;
    }

    await route.continue();
  });

  // Inicio de sesión.
  await page.goto(`${baseURL}/ingresar`);

  await page.getByLabel("Usuario").fill(alias!);
  await page.getByLabel("Contraseña").fill(clave!);

  await page.getByRole("button", { name: "Ingresar" }).click();

  // Esperamos a que termine la petición de autenticación.
  await expect(
    page.getByRole("button", { name: "Ingresando..." })
  ).toBeHidden({ timeout: 20000 });

  console.log("URL después del login:", page.url());
  console.log("Contenido:", await page.locator("body").innerText());

  // Entramos a equipos.
  await page.goto(`${baseURL}/equipos`);

  // Comprobamos que la sesión esté activa.
  await expect(
    page.getByText("Debes iniciar sesión para consultar tus equipos.")
  ).toHaveCount(0);
  // Esperamos que el catálogo simulado esté disponible.
  const mision = page.locator("#mision-equipo");
  const primerHeroe = page.locator("#integrante-0");
  const segundoHeroe = page.locator("#integrante-1");

  await expect(mision.locator("option")).toHaveCount(2);
  await expect(primerHeroe.locator("option")).toHaveCount(3);
  await expect(segundoHeroe.locator("option")).toHaveCount(3);

  // Llenamos el formulario con datos válidos.
  await page.locator("#nombre-equipo").fill("Equipo de prueba");

  await mision.selectOption("201");
  await primerHeroe.selectOption("101");
  await segundoHeroe.selectOption("102");

  // Intentamos crear el equipo.
  await page.getByRole("button", { name: "Crear equipo" }).click();

  // La aplicación debe rechazar la respuesta inválida.
  await expect(page.getByRole("alert")).toContainText(
    "Respuesta inválida"
  );

  // Confirmamos que se interceptó la petición POST.
  expect(postInterceptado).toBe(true);
});
