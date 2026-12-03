# CertiFlow Frontend

## 1. Descripción del proyecto

CertiFlow es un sistema web para la generación masiva, gestión y verificación de certificados digitales.

El frontend es responsable de proporcionar una interfaz intuitiva que permita a los usuarios cargar plantillas, importar archivos Excel, configurar visualmente los elementos dinámicos de los certificados, generar documentos PDF y administrar las emisiones realizadas.

También debe proporcionar una página pública para verificar la autenticidad de los certificados mediante sus códigos QR.

El frontend se comunica con un backend independiente mediante una API REST.

## 2. Stack tecnológico

- **Framework:** Angular 22.
- **Estilos:** Tailwind CSS.
- **Componentes UI:** Optimus UI.
- **CSS:** Se permite CSS puro cuando sea necesario.
- **Comunicación con backend:** API REST mediante servicios HTTP.
- **Lenguaje principal:** TypeScript.

Se debe priorizar el uso de las herramientas nativas de Angular y mantener compatibilidad con la versión establecida en el proyecto.

## 3. Funcionalidades principales

### 3.1. Gestión de plantillas

El usuario debe poder:

- Cargar plantillas en formato imagen o PDF.
- Visualizar una vista previa de la plantilla.
- Configurar certificados de una o dos páginas.
- Definir un anverso y un reverso cuando corresponda.
- Configurar los elementos dinámicos que se insertarán en cada plantilla.

La interfaz debe facilitar la comprensión del proceso, evitando que el usuario necesite conocimientos técnicos sobre coordenadas o procesamiento de documentos.

El alta se realiza en `/plantillas/nueva` con un asistente de dos pasos: datos de la plantilla y archivos de cada página. Al confirmar, el frontend crea la plantilla con `POST /templates` y sube las páginas a la versión en borrador con `POST /templates/{versionId}/pages`. Si la subida falla después de crear la plantilla, la interfaz conserva el identificador de la versión y ofrece reintentar sin volver a crearla.

### 3.2. Importación y visualización de Excel

El usuario debe poder cargar un archivo Excel con los datos de los participantes.

La interfaz debe:

- Permitir seleccionar el archivo.
- Mostrar los encabezados de las columnas identificadas por el backend.
- Mostrar una vista previa de los registros.
- Permitir identificar qué columnas se utilizarán en cada elemento dinámico.
- Permitir combinar varias columnas para construir un mismo texto.
- Facilitar la identificación de registros incompletos o inválidos.

No asumir que todos los archivos Excel tendrán las mismas columnas o estructuras.

La interfaz debe adaptarse dinámicamente a los datos recibidos.

### 3.3. Editor visual de certificados

Esta es una de las funcionalidades centrales de CertiFlow.

Se debe implementar una interfaz visual que permita al usuario visualizar la plantilla cargada y seleccionar las posiciones donde desea incorporar elementos dinámicos.

El comportamiento esperado es:

1. Mostrar la plantilla en un área de trabajo.
2. Permitir seleccionar un punto de la plantilla mediante el cursor.
3. Identificar las coordenadas seleccionadas.
4. Solicitar al usuario qué elemento desea incorporar en esa posición.
5. Permitir configurar el contenido del elemento.
6. Mostrar una representación visual del elemento sobre la plantilla.
7. Permitir modificar o eliminar los elementos configurados.

Se prioriza una experiencia similar a un editor visual de diseño.

La posibilidad de arrastrar, mover y ajustar elementos directamente sobre la plantilla es deseable, siempre que no complique innecesariamente la implementación inicial.

Los elementos dinámicos contemplados incluyen:

- Nombre completo.
- Texto proveniente de una columna del Excel.
- Texto construido mediante la combinación de columnas.
- Código de certificado.
- Código QR.
- Otros elementos que puedan incorporarse posteriormente.

También se deben considerar propiedades visuales de los textos:

- Tipo de fuente.
- Tamaño.
- Color.
- Negrita.
- Alineación.

Para los códigos QR se debe permitir configurar su posición y tamaño.

**Importante:** La configuración visual debe conservarse y enviarse al backend utilizando un sistema de coordenadas consistente con las dimensiones reales de la plantilla. No asumir que las coordenadas de pantalla equivalen directamente a las coordenadas del documento original.

### 3.4. Configuración del reverso

El sistema debe permitir incorporar un reverso al certificado.

El usuario podrá utilizar:

- Una segunda imagen.
- Un segundo archivo PDF.
- Una segunda página del mismo PDF.

La configuración del reverso debe ser independiente de la del anverso, permitiendo definir sus propios elementos dinámicos.

Si existe reverso, el resultado final debe ser un único documento PDF con las páginas correspondientes.

### 3.5. Generación de certificados

El usuario debe poder revisar la configuración antes de iniciar la generación.

La interfaz debe permitir:

- Consultar la cantidad de participantes.
- Revisar los elementos dinámicos configurados.
- Identificar posibles errores de configuración.
- Iniciar la generación masiva.
- Visualizar el progreso de la operación.
- Consultar los resultados de la generación.
- Descargar los certificados generados.

Los certificados deben generarse individualmente para cada participante.

Se debe contemplar la descarga individual y la descarga masiva de certificados mediante un archivo ZIP.

### 3.6. Gestión de emisiones

El sistema debe proporcionar una interfaz para consultar y administrar las emisiones anteriores.

El usuario debe poder:

- Consultar las emisiones realizadas.
- Visualizar la información general de cada emisión.
- Consultar los participantes asociados.
- Buscar participantes.
- Consultar el estado de sus certificados.
- Seleccionar uno o varios participantes.
- Volver a generar sus certificados.
- Descargar nuevamente los documentos.

La interfaz debe permitir recuperar certificados sin tener que repetir todo el proceso de importación y configuración.

### 3.7. Verificación pública

Se debe implementar una página pública de verificación accesible mediante el enlace asociado al código QR.

Esta página no debe requerir autenticación.

Debe permitir:

- Consultar el estado de validez del certificado.
- Mostrar la información relevante del participante.
- Mostrar los datos de emisión.
- Visualizar o descargar el certificado PDF reconstruido.
- Informar claramente cuando un código no exista o un certificado no sea válido.

La página debe tener una presentación clara y profesional, diferenciándose de la interfaz administrativa.

No se deben exponer datos personales innecesarios.

## 4. Organización de la interfaz

La interfaz debe priorizar la facilidad de uso y una navegación intuitiva.

Se recomienda organizar las funcionalidades en las siguientes áreas:

- **Dashboard:** resumen general de la actividad y acceso a las funcionalidades principales.
- **Nueva emisión:** flujo de carga de plantilla, importación de Excel, configuración y generación.
- **Emisiones:** consulta y administración de emisiones anteriores.
- **Detalle de emisión:** información de participantes y certificados generados.
- **Verificación:** página pública de consulta de certificados.

La organización definitiva debe respetar la estructura y convenciones existentes en el proyecto.

## 5. Arquitectura y organización del código

Mantener una arquitectura modular y coherente con las convenciones de Angular.

Se debe priorizar:

- Componentes independientes y reutilizables.
- Servicios para comunicación con el backend.
- Interfaces y tipos para representar los datos.
- Separación entre lógica de presentación y lógica de negocio.
- Gestión centralizada de errores HTTP cuando corresponda.
- Uso de formularios adecuados para cada escenario.
- Uso de mecanismos nativos de Angular para la reactividad y el manejo del estado.
- Separación de componentes de presentación y componentes que coordinan funcionalidades complejas.

Evitar componentes excesivamente grandes que concentren toda la lógica de una funcionalidad.

El editor visual debe estar organizado de manera que su lógica de interacción, representación y configuración pueda mantenerse y evolucionar independientemente.

## 6. Comunicación con el backend

Toda la información persistente y las operaciones de negocio deben gestionarse mediante la API REST del backend.

Utilizar servicios Angular para realizar las solicitudes HTTP.

Se deben respetar los contratos definidos por el backend:

- Estructura de solicitudes y respuestas.
- Parámetros y formatos de datos.
- Códigos HTTP.
- Manejo de errores.
- Operaciones de carga y descarga de archivos.
- Identificadores y referencias de emisiones y certificados.

No simular persistencia definitiva mediante datos locales.

No implementar en el frontend lógica que corresponda exclusivamente al backend, como la generación definitiva de certificados PDF, códigos QR o validaciones de autenticidad.

El frontend puede realizar validaciones preliminares para mejorar la experiencia del usuario, pero el backend siempre será responsable de las validaciones definitivas.

### 6.1. Configuración actual del frontend

- URL base de la API: `http://localhost:8080/certiflow/api/v1` (incluye el `context-path` del backend).
- Se define en `src/environments/environment.ts` y `src/environments/environment.development.ts`. `ng serve` usa el archivo de desarrollo mediante `fileReplacements` de `angular.json`; `ng build` usa el archivo base.
- Las peticiones se realizan con `HttpClient` y un interceptor que normaliza cualquier error HTTP a `ApiError`, con mensajes en español listos para mostrar.
- El CORS lo habilita el backend (`CorsConfig.java`) para `http://localhost:4200`; se configura con la propiedad `certiflow.cors.allowed-origins`. Si el frontend corre en otro puerto, hay que actualizarla.
- Implementado hasta ahora: listado paginado de plantillas (`GET /templates`) en la ruta `/plantillas`, con filtros por nombre y estado, orden y tamaño de página; alta de plantillas (`POST /templates`) y subida de páginas (`POST /templates/{versionId}/pages`, multipart con `file` y `side`) en la ruta `/plantillas/nueva`.

## 7. Diseño y experiencia de usuario

CertiFlow debe transmitir una imagen moderna, profesional y sencilla.

Se deben considerar los siguientes principios:

- Interfaz limpia y ordenada.
- Navegación intuitiva.
- Diseño responsive.
- Consistencia visual entre las diferentes pantallas.
- Uso adecuado de espacios, tipografía y colores.
- Estados de carga claramente identificables.
- Mensajes de error comprensibles.
- Confirmaciones para operaciones importantes.
- Indicaciones visuales durante los procesos de generación.
- Prevención de acciones que puedan provocar pérdida de configuraciones.

Utilizar Tailwind CSS como herramienta principal de estilos y Optimus UI para los componentes de interfaz cuando corresponda.

Se permite utilizar CSS puro cuando proporcione una solución más adecuada, especialmente para funcionalidades visuales complejas como el editor de certificados.

No introducir múltiples sistemas de diseño sin una necesidad justificada.

## 8. Consideraciones especiales del editor visual

El editor de certificados requiere especial atención.

Debe considerar:

- Escalado de la plantilla para adaptarse al área de trabajo.
- Conservación de las proporciones originales.
- Conversión correcta entre coordenadas visuales y coordenadas del documento.
- Representación de los elementos dinámicos.
- Selección y edición de elementos.
- Compatibilidad con plantillas de diferentes dimensiones.
- Manejo de plantillas en formato imagen y PDF.
- Configuración independiente de las diferentes páginas.

La posición configurada por el usuario debe corresponder a la posición real donde el backend insertará el elemento en el PDF.

No desarrollar soluciones basadas en coordenadas fijas de pantalla.
