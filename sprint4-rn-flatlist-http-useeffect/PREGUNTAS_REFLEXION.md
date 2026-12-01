# Preguntas de reflexión

_Escribe tus respuestas debajo de cada pregunta._

**Alumno:**

---

## Paso 1 · Explorando la API

| Pregunta | Mi respuesta |
|---|---|
| ¿Cuántos personajes trae cada página? | 20 personajes |
| ¿Qué campo me dice si existe una página siguiente? | el campo info.next |
| ¿Qué valor tiene ese campo en la última página? | null |
| ¿Qué código HTTP devuelve una búsqueda sin resultados? | 404 |
| ¿Qué campos del personaje usa `CharacterCard`? | usa is y name, status, especies y imagen |

## Paso 2 · Petición HTTP

**¿Qué diferencia hay entre que `fetch` "falle" y que el servidor responda con un error? ¿Qué debo revisar en la respuesta?**

> fetch puede fallar por red significa que no hubo conexion, se cayo el internet o que no se completo la peticion http en cambio cuando el servidor manda un error la peticion si llego y fetch resuelve normalmente sin lanzar un error por si solo, por eso hay que revisar response.status y response.ok para lanzar un error cuando haya otro fallo http

## Paso 3 · Estado

**¿Por qué guardo los personajes en estado y no en una variable normal?**

> Porque una variable normal dentro del componente se reinicia en cada render y si cambia react no sabe que tiene que volver a pintar la pantalla pero con useState React guarda el valor entre renders y actualiza la vista automaticamente cuando cambia la lista, el estado de carga o el error

## Paso 4 · useEffect

1. **¿Qué pasa si omito por completo el arreglo de dependencias?**

> El efecto se ejecuta después de cada render del componente

2. **¿Qué significa dejar el arreglo vacío?**

> Significa que el efecto solo se ejecuta una vez cuando el componente se monta por primera vez

3. **¿Por qué la función que recibe `useEffect` no debe ser `async` directamente?**

> Porque una funcion marcada como async siempre devuelve una Promesa, y React espera que la funcion pasada a useEffect regrese "undefined" o una función de limpieza

## Paso 5 · FlatList

1. **¿Para qué sirve la prop que extrae la llave de cada elemento?**

>  sirve para optimizar el renderizado, el reciclaje de celdas y evitar advertencias de keys duplicadas

2. **¿Por qué usar `FlatList` en lugar de un `ScrollView` con `.map()`?**

> Porque ScrollView agrega todos los elementos instantaneamente aunque no estén visibles, lo cual gasta más memoria y se vuelve lento con listas grandes y FlatList renderiza de forma lenta solo los elementos visibles más un margen

## Paso 6 · Carga y error

**¿Por qué es mejor mostrar un mensaje con un botón "Reintentar" que dejar la pantalla vacía?**

> Porque si la pantalla se queda en blanco el usuario no sabe que paso y mostrar un mensaje diciendo "Reintentar" le explica que paso y le da una forma directa de volver a pedir los datos

## Paso 8 · Paginación

**¿Qué problema aparece si la función de "cargar más" se dispara varias veces seguidas? ¿Cómo lo evité?**

>se puede pedir la misma página repetida, duplicar personajes (con keys duplicadas) o saturar la API. Lo evite guardando con un if al inicio si ya está cargando (loading, loadingMore, refreshing) o si !hasNextPage, además de filtrar IDs ya existentes al agregar resultados.

## Paso 9 · Pull to refresh

**¿Por qué usé un estado distinto (`refreshing`) y no el mismo de la carga inicial?**

> Porque la carga inicial oculta la lista y muestra el indicador grande centrado en pantalla, mientras que el pull to refresh actualiza una lista que ya está visible y usa el indicador propio del gesto en la parte superior.

## Paso 10 · Búsqueda

1. **¿Qué es el debounce y qué problema resuelve?**

> El debounce es esperar un tiempo corto después de que el usuario deja de escribir antes de ejecutar la acción. Evita lanzar una petición HTTP por cada letra tecleada, reduciendo llamadas innecesarias a la API y haciendo más fluida la escritura.

2. **¿Para qué sirve la función de limpieza (cleanup) que se devuelve en un `useEffect`? Da un ejemplo de esta práctica.**

> Sirve para cancelar o limpiar lo que inició el efecto anterior antes de que vuelva a ejecutarse o cuando el componente se desmonta. En esta práctica, en el useEffect de búsqueda, return () => clearTimeout(timer) cancela el temporizador anterior si el usuario sigue escribiendo antes de que cumpla el tiempo, y en el efecto de carga active = false evita que una petición vieja pise datos nuevos.

3. **Si el usuario escribe rápido y las respuestas llegan en desorden, ¿qué podría salir mal?**

> Que una petición de una búsqueda anterior tarde más y llegue después de la búsqueda más reciente

## Cierre

**Menciona dos mejoras que le harías a la app si tuvieras una hora más:**

> Agregar filtros rápidos por estado del personaje (vivo, muerto,sin saber) combinados con la búsqueda por nombre.
