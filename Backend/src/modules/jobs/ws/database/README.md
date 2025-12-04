# Módulo Database - Jobs WebSocket

## Descripción
Este submódulo gestiona la base de datos SQLite utilizada para almacenar los datos de scraping. Implementa un servicio de base de datos para la funcionalidad de scraping de trabajos, gestionando la conexión, creación de tablas, índices y configuraciones de rendimiento. Proporciona funciones para obtener estadísticas, datos completos, datos delta (incrementales) y para insertar tanto datos individuales como datos de sincronización.

## Archivo

### databaseService.js
Implementa un servicio de base de datos para la funcionalidad de scraping de trabajos.

- **Propósito**: Gestionar la conexión a SQLite, crear tablas, índices y configuraciones de rendimiento
- **Características**:
  - Sistema de base de datos local (SQLite)
  - Soporte para singleton (una sola instancia)
  - Tablas para enlaces scrapeados, profesiones y trabajos
  - Optimización de rendimiento con índices y configuraciones especiales
  - Funciones para estadísticas, datos completos y datos delta
  - Funciones de inserción para datos individuales y de sincronización

## Estructura de la base de datos

1. **Tabla ScrapedLink**: Almacena los enlaces scrapeados
   - Campos: id, url, source, query, processed, createdAt, updatedAt, retries, lastTry, title, foundDate, fechaScrap

2. **Tabla Profession**: Almacena las profesiones
   - Campos: id, name, createdAt

3. **Tabla Job**: Almacena los trabajos
   - Campos: id, title, company, description, location, salary, vacancies, url, source, queryUsed, createdAt, descripcionIA, procesadoIA, rawTitle, rawSalary, rawLocation, fechaScrap, relevanceScore, searchKeywords

## Funcionalidades

1. **Gestión de base de datos**: Conexión y desconexión a la base de datos SQLite
2. **Creación de tablas**: Creación de las tablas necesarias para el sistema
3. **Optimización de rendimiento**: Configuración de índices y parámetros de SQLite
4. **Sincronización de datos**: Obtención de datos completos y delta (incrementales)
5. **Inserción de datos**: Funciones para insertar trabajos individuales y datos de sincronización
6. **Estadísticas**: Obtención de métricas de la base de datos