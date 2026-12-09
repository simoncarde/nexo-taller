# Desarrollo asistido por IA — NEXO

Registro de usos de IA revisados y probados. Las decisiones finales y las pruebas se verifican en el proyecto; una sugerencia de IA no se incorpora automáticamente.

## Uso 1 — Normalización de IDs importados

- **Prompt/objetivo:** implementar `normalizarIds(valor)` para aceptar únicamente números enteros positivos, eliminar duplicados conservando el orden y no mutar la entrada.
- **Fragmento recibido:** una propuesta inicial basada en `valor.map(Number).filter(Boolean)`.
- **Revisión humana:** se rechazó porque convierte strings numéricos, admite valores negativos y no expresa correctamente el contrato de enteros positivos únicos.
- **Corrección aplicada:** comprobar `Array.isArray`, validar con `typeof`, `Number.isInteger` y `> 0`, y acumular en un `Set`.
- **Prueba:** `[2, "2", 0, -3, 1.5, true, 2, 9]` debe producir `[2, 9]`. También se debe comprobar que una entrada que no sea arreglo produzca `[]` y que la original no cambie.

## Uso 2 — Validación de respuestas de API

- **Prompt/objetivo:** validar en tiempo de ejecución una respuesta externa antes de tratarla como un objeto `Equipo`.
- **Fragmento recibido:** una función guard que inspecciona propiedades y tipos de la respuesta.
- **Revisión humana:** se comprobó que no bastaba con tipar el resultado de `fetch`; los datos de red siguen siendo `unknown` hasta validarlos.
- **Decisión aplicada:** usar el guard/interpretador y separar una respuesta HTTP fallida de una respuesta exitosa con estructura inválida.
- **Prueba:** una respuesta con estructura incorrecta debe rechazarse, mientras una respuesta válida debe poder interpretarse.

## Uso 3 — Caché de catálogo

- **Prompt/objetivo:** compartir la petición pendiente y reutilizar una respuesta correcta para evitar solicitudes duplicadas del catálogo público.
- **Fragmento recibido:** una caché en memoria con una promesa compartida y una operación de invalidación.
- **Revisión humana:** se revisó el caso de error y la carrera entre una carga antigua y una recarga posterior; un fallo no debe quedar almacenado como resultado exitoso.
- **Decisión aplicada:** invalidar para forzar la siguiente carga y evitar que una petición anterior reemplace el resultado de una actualización más reciente.
- **Prueba:** dos lecturas simultáneas deben disparar una sola carga; después de invalidar debe ejecutarse otra; un rechazo debe permitir reintentar.

## Sugerencia rechazada

Se rechazó convertir todos los elementos con `Number()` y luego filtrar valores falsy. Esa solución acepta entradas que el contrato no permite (por ejemplo, `"2"`), no descarta los negativos y no elimina duplicados. Se sustituyó por validación estricta y `Set`.

## Criterio de uso

La IA se utilizó como apoyo para proponer una implementación y casos límite. La revisión del contrato, la integración, las pruebas y la decisión de aceptar o rechazar cada propuesta corresponden al desarrollador. No se incluyeron credenciales ni datos personales.
