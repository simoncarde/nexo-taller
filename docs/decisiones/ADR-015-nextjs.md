
# ADR-015: Adopción de Next.js en NEXO

## Estado
Aceptada.

## Contexto
El proyecto NEXO necesita navegación mediante rutas dinámicas,
layouts compartidos y manejo de estados de carga y error.

## Decisión
Se adopta Next.js 15 con App Router en apps/web.

Se implementan:
- app/page.tsx: portada.
- app/catalogo/page.tsx: catálogo.
- app/heroes/[id]/page.tsx: expediente dinámico.
- app/layout.tsx: layout compartido.
- loading.tsx: estado de carga.
- error.tsx: recuperación de errores.
- not-found.tsx: recursos inexistentes.

## Alternativa considerada: React con Vite
Vite permite desarrollar aplicaciones React de forma ligera,
pero requiere configurar por separado el enrutamiento y otros
comportamientos que Next.js integra.

## Consecuencias
Next.js permite organizar rutas mediante el sistema de archivos,
resolver parámetros dinámicos y gestionar estados especiales.

Se conserva labs/vite para mantener el trabajo de los pasos anteriores.
