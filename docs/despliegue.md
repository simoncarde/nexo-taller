# Paso 28 · Despliegue en producción

## Configuración de Vercel

1. Importar el repositorio desde GitHub en Vercel.
2. Configurar **Root Directory** como `apps/web`.
3. Activar la opción para incluir archivos fuera del directorio raíz si Vercel la solicita, porque el proyecto comparte dependencias y código de `packages/dominio` desde la raíz del repositorio.
4. Configurar la variable de entorno para Production (y Preview si se desea):

   `NEXT_PUBLIC_NEXO_API=https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2`

5. Usar la configuración de instalación/build compatible con el monorepo y verificar que Vercel instale desde el `package-lock.json` de la raíz. Si la detección automática no lo resuelve, configurar los comandos según la configuración de proyecto que muestre Vercel; no inventar una carpeta de salida para Next.js.
6. Desplegar y guardar la URL HTTPS real asignada por Vercel.

> La guía específica `docs/guias/nexo-publicar-estudiante.md` no estaba incluida en el ZIP de origen. Por eso estas notas documentan los requisitos visibles del reto; si la plataforma entrega esa guía por separado, debe prevalecer para los valores exactos de Vercel.

## Comprobación con las URLs reales

Desde la raíz del repositorio, con Node 22:

```powershell
npm run check:publication -- https://TU-FRONTEND.vercel.app https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2
```

El comprobador consulta en paralelo:

- `https://TU-FRONTEND.vercel.app/catalogo`
- `https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v2/salud`

Solo devuelve `lista: true` cuando ambas respuestas son HTTP 200. Un error de red se representa como `null` y no impide consultar la otra URL.

## Prueba manual de humo

En una sesión nueva del navegador:

- Abrir la URL HTTPS de producción.
- Abrir directamente `/catalogo` y recargar la ruta.
- Iniciar sesión con una cuenta de prueba autorizada.
- Crear, consultar, actualizar y eliminar un equipo de prueba, si la cuenta y el entorno permiten esas operaciones.
- Confirmar que las operaciones usan la API configurada mediante `NEXT_PUBLIC_NEXO_API`.

No incluir contraseñas, tokens ni datos personales en este documento.

## Rollback

1. En Vercel, abrir el proyecto y entrar a **Deployments**.
2. Identificar el último despliegue que se comprobó como estable.
3. Usar la opción **Promote to Production** o la opción de rollback disponible en la interfaz de Vercel para volver a esa versión.
4. Verificar nuevamente la URL HTTPS, `/catalogo` y el inicio de sesión.
5. Registrar aquí el despliegue al que se volvió y la causa.

## Registro del despliegue

- URL HTTPS de producción: PENDIENTE
- Commit desplegado: PENDIENTE
- Fecha de publicación: PENDIENTE
- Commit/despliegue de rollback ensayado: PENDIENTE
- Resultado de la prueba de humo: PENDIENTE
