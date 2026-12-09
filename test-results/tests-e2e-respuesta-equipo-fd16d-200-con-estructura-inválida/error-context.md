# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\e2e\respuesta-equipo-invalida.spec.ts >> crearEquipo rechaza una respuesta 200 con estructura inválida
- Location: tests\e2e\respuesta-equipo-invalida.spec.ts:10:1

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByText('Debes iniciar sesión para consultar tus equipos.')
Expected: 0
Received: 1
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByText('Debes iniciar sesión para consultar tus equipos.') with timeout 5000ms
  - waiting for getByText('Debes iniciar sesión para consultar tus equipos.')
    14 × locator resolved to 1 element
       - unexpected value "1"

```

# Page snapshot

```yaml
- generic [active] [ref=f1e1]:
  - banner [ref=f1e2]:
    - link "NEXO" [ref=f1e3] [cursor=pointer]:
      - /url: /
    - navigation "Principal" [ref=f1e4]:
      - link "Campaña" [ref=f1e5] [cursor=pointer]:
        - /url: /
      - link "Catálogo" [ref=f1e6] [cursor=pointer]:
        - /url: /catalogo
      - link "Mis equipos" [ref=f1e7] [cursor=pointer]:
        - /url: /equipos
    - link "Ingresar" [ref=f1e8] [cursor=pointer]:
      - /url: /ingresar
  - main [ref=f1e9]:
    - paragraph [ref=f1e10]: Operaciones guardadas
    - heading "Mis equipos" [level=1] [ref=f1e11]
    - paragraph [ref=f1e12]: Debes iniciar sesión para consultar tus equipos.
    - link "Iniciar sesión" [ref=f1e13] [cursor=pointer]:
      - /url: /ingresar
  - contentinfo [ref=f1e14]: NEXO · Reto 04 · Frontend Universidad de Caldas
  - button "Open Next.js Dev Tools" [ref=f1e20] [cursor=pointer]
  - alert [ref=f1e24]
```

# Test source

```ts
  1   | 
  2   | import { expect, test } from "@playwright/test";
  3   | 
  4   | const alias = process.env.NEXO_ALIAS;
  5   | const clave = process.env.NEXO_CLAVE;
  6   | const baseURL = process.env.NEXO_URL ?? "http://localhost:3000";
  7   | 
  8   | test.skip(!alias || !clave, "Define NEXO_ALIAS y NEXO_CLAVE.");
  9   | 
  10  | test("crearEquipo rechaza una respuesta 200 con estructura inválida", async ({
  11  |   page,
  12  | }) => {
  13  |   let postInterceptado = false;
  14  | 
  15  |   // Simulamos el catálogo para no depender de los datos externos.
  16  |   await page.route("**/api/nexo/v2/catalogo", async (route) => {
  17  |     await route.fulfill({
  18  |       status: 200,
  19  |       contentType: "application/json",
  20  |       body: JSON.stringify({
  21  |         heroes: [
  22  |           {
  23  |             id: 101,
  24  |             nombre: "Héroe de prueba 1",
  25  |             rol: "Tanque",
  26  |             coste: 10,
  27  |             fuerza: 10,
  28  |             inteligencia: 5,
  29  |             velocidad: 5,
  30  |           },
  31  |           {
  32  |             id: 102,
  33  |             nombre: "Héroe de prueba 2",
  34  |             rol: "Soporte",
  35  |             coste: 10,
  36  |             fuerza: 5,
  37  |             inteligencia: 10,
  38  |             velocidad: 5,
  39  |           },
  40  |         ],
  41  |         misiones: [
  42  |           {
  43  |             id: 201,
  44  |             nombre: "Misión de prueba",
  45  |             presupuesto: 100,
  46  |             objetivo: 10,
  47  |             rolesRequeridos: ["Tanque", "Soporte"],
  48  |           },
  49  |         ],
  50  |       }),
  51  |     });
  52  |   });
  53  | 
  54  |   // Simulamos una respuesta HTTP 200 con estructura inválida.
  55  |   await page.route("**/api/nexo/v2/equipos", async (route) => {
  56  |     if (route.request().method() === "POST") {
  57  |       postInterceptado = true;
  58  | 
  59  |       await route.fulfill({
  60  |         status: 200,
  61  |         contentType: "application/json",
  62  |         body: JSON.stringify({
  63  |           id: "18",
  64  |           nombre: "Equipo inválido",
  65  |         }),
  66  |       });
  67  | 
  68  |       return;
  69  |     }
  70  | 
  71  |     await route.continue();
  72  |   });
  73  | 
  74  |   // Inicio de sesión.
  75  |   await page.goto(`${baseURL}/ingresar`);
  76  | 
  77  |   await page.getByLabel("Usuario").fill(alias!);
  78  |   await page.getByLabel("Contraseña").fill(clave!);
  79  | 
  80  |   await page.getByRole("button", { name: "Ingresar" }).click();
  81  | 
  82  |   // Esperamos a que termine la petición de autenticación.
  83  |   await expect(
  84  |     page.getByRole("button", { name: "Ingresando..." })
  85  |   ).toBeHidden({ timeout: 20000 });
  86  | 
  87  |   console.log("URL después del login:", page.url());
  88  |   console.log("Contenido:", await page.locator("body").innerText());
  89  | 
  90  |   // Entramos a equipos.
  91  |   await page.goto(`${baseURL}/equipos`);
  92  | 
  93  |   // Comprobamos que la sesión esté activa.
  94  |   await expect(
  95  |     page.getByText("Debes iniciar sesión para consultar tus equipos.")
> 96  |   ).toHaveCount(0);
      |     ^ Error: expect(locator).toHaveCount(expected) failed
  97  |   // Esperamos que el catálogo simulado esté disponible.
  98  |   const mision = page.locator("#mision-equipo");
  99  |   const primerHeroe = page.locator("#integrante-0");
  100 |   const segundoHeroe = page.locator("#integrante-1");
  101 | 
  102 |   await expect(mision.locator("option")).toHaveCount(2);
  103 |   await expect(primerHeroe.locator("option")).toHaveCount(3);
  104 |   await expect(segundoHeroe.locator("option")).toHaveCount(3);
  105 | 
  106 |   // Llenamos el formulario con datos válidos.
  107 |   await page.locator("#nombre-equipo").fill("Equipo de prueba");
  108 | 
  109 |   await mision.selectOption("201");
  110 |   await primerHeroe.selectOption("101");
  111 |   await segundoHeroe.selectOption("102");
  112 | 
  113 |   // Intentamos crear el equipo.
  114 |   await page.getByRole("button", { name: "Crear equipo" }).click();
  115 | 
  116 |   // La aplicación debe rechazar la respuesta inválida.
  117 |   await expect(page.getByRole("alert")).toContainText(
  118 |     "Respuesta inválida"
  119 |   );
  120 | 
  121 |   // Confirmamos que se interceptó la petición POST.
  122 |   expect(postInterceptado).toBe(true);
  123 | });
  124 | 
```