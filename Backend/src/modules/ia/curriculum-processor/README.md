# Módulo Curriculum Processor - IA

## Descripción
Este módulo se encarga del procesamiento de currículums en formato PDF mediante inteligencia artificial. Extrae la información del currículum y la estructura en un formato JSON para su posterior uso en la aplicación.

## Archivos

### controller.js
Contiene la lógica para procesar currículums en PDF. Verifica que el usuario tenga un currículum subido, lo obtiene desde Google Drive y lo envía al servicio de IA para su procesamiento.

- **Propósito**: 
  - Verificar que el usuario tenga un currículum PDF subido
  - Obtener el archivo PDF desde Google Drive
  - Enviar el currículum al servicio de IA para su procesamiento
- **Características**:
  - Interacción con la base de datos de usuarios
  - Integración con Google Drive para obtener archivos
  - Manejo de errores al obtener archivos de Google Drive
  - Validación de que el buffer no esté vacío

### routes.js
Define las rutas para el procesamiento de currículums mediante inteligencia artificial, incluyendo la autenticación y la limitación de peticiones.

- **Endpoints disponibles**:
  - `POST /process`: Procesar un currículum PDF con IA
- **Características**:
  - Autenticación requerida mediante token JWT
  - Limitación de peticiones específica para IA (5 solicitudes por 15 minutos)
  - Seguridad mediante middleware de autenticación

### service.js
Implementa el servicio de IA para procesar currículums. Extrae el texto del PDF y lo envía a la API de OpenAI para su análisis y estructuración.

- **Propósito**:
  - Extraer texto de archivos PDF
  - Procesar el texto con inteligencia artificial
  - Enviar datos a la API de OpenAI para análisis estructurado
- **Características**:
  - Utilización de la biblioteca pdf-parse para extracción de texto
  - Interfaz con la API de OpenAI
  - Creación de prompts estructurados para la IA
  - Manejo de errores en la comunicación con la API

## Funcionalidades

1. **Procesamiento de PDFs**: Extracción de texto de currículums en formato PDF
2. **Análisis con IA**: Uso de inteligencia artificial para estructurar la información
3. **Integración con Google Drive**: Acceso seguro a archivos de currículum almacenados en Google Drive
4. **Autenticación y seguridad**: Validación de usuarios y limitación de peticiones
5. **Extracción estructurada**: Conversión de información no estructurada en formato JSON organizado