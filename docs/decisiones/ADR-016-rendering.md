# ADR-016: Arquitecturas de renderizado

## Contexto

NEXO utiliza Next.js 15 con App Router. Se combinan páginas estáticas,
renderizado bajo demanda en servidor y componentes cliente.

## Decisión de arquitectura

### 1. Static Site Generation (SSG)

Las rutas que no necesitan consultar datos dinámicos durante cada solicitud
se generan como contenido estático durante el build.

Rutas identificadas en el build:

- `/`
- `/coordinacion`
- `/equipos`
- `/ingresar`

### 2. Server-Side Rendering (SSR)

La ruta `/catalogo` consulta la API desde un Server Component mediante
`cargarCatalogoServidor`.

La petición utiliza `cache: "no-store"`, por lo que los datos no se
reutilizan desde la caché de Next.js y la ruta se renderiza bajo demanda.

La función normaliza la URL base, consulta `/catalogo` y propaga los errores
de red. Si la respuesta HTTP no es exitosa, lanza un error que incluye
la propiedad numérica `status`.

### 3. Composición Server Components y Client Components (RSC)

El componente de página del catálogo obtiene los héroes en el servidor.

Después entrega los datos a `FiltrosCatalogo` mediante la propiedad
`heroes`. El componente cliente recibe los datos serializables como props.

La página también presenta los nombres de los héroes y sus enlaces.

### 4. Evidencia de renderizado inicial

Se ejecutó:

`npm run build:web`

El resultado clasificó `/catalogo` como ruta dinámica (`ƒ`).

También se verificó la respuesta HTML inicial con:

`curl -s http://localhost:3000/catalogo | grep -o "Voltaria"`

El comando devolvió coincidencias de `Voltaria`, demostrando que el nombre
está presente en el HTML entregado por el servidor.

En el navegador se verificó que el catálogo recibe y muestra 18 héroes.

## Evidencias

- Build de producción exitoso.
- `/catalogo` clasificada como ruta dinámica.
- Respuesta HTML inicial con nombres de héroes.
- Componente cliente recibe los 18 héroes.

## Consecuencias

- El catálogo obtiene datos actualizados desde la API en cada solicitud.
- La carga inicial contiene información renderizada en el servidor.
- Los componentes cliente pueden recibir los datos para incorporar
  interactividad sin trasladar la consulta inicial al navegador.

## 5. Composición de servidor y cliente en formación

La ruta `/formacion/[id]` utiliza un Server Component asíncrono
(`app/formacion/[id]/page.tsx`). Recibe el identificador de la misión,
lo convierte a número y compone la interfaz de formación.

Dentro de esa página se utiliza `PanelEquipo`, que es un Client Component
porque declara `"use client"` y consume el hook `useEquipo` desde
`context/equipo`.

Por tanto, la ruta combina:

- Server Component: estructura y composición de la página.
- Client Component: panel interactivo del equipo.
- Contexto cliente: estado compartido del equipo mediante `useEquipo`.

No se clasifica toda la ruta como CSR: la página se renderiza en servidor
y el panel cliente se hidrata para permitir interactividad.

Las funcionalidades de reclutamiento, validación, presupuesto y guardado
del equipo siguen pendientes de sus respectivos pasos.

## 6. Diferencia entre SSR, SSG y CSR

- SSG: genera páginas estáticas durante el build.
- SSR: genera la respuesta en el servidor bajo demanda.
- CSR: permite que el navegador ejecute la lógica interactiva de los
  componentes cliente después de recibir el HTML y los recursos necesarios.

En Next.js, los Client Components también pueden contribuir al HTML
inicial generado por el servidor. La directiva `"use client"` identifica
el límite de interactividad y no significa que el componente se renderice
exclusivamente en el navegador.
