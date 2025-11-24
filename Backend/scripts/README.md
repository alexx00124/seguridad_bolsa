## Scripts - Backend

Este directorio contiene todos los scripts utilizados en el backend de la aplicación. Los scripts son programas independientes que realizan tareas específicas, como crear copias de seguridad, inicializar roles o generar claves secretas. En esta documentación, se detallan las funcionalidades de cada archivo, su propósito y las líneas de código específicas que implementan dichas funcionalidades.

### Estructura de directorios:

```
scripts/
├── backup.js
├── cronBackup.js
├── initRoles.js
└── secret.js
```

### Descripción de archivos:

#### 1. backup.js
Este script se encarga de crear copias de seguridad de la base de datos SQLite. Copia el archivo de la base de datos a una carpeta designada con un nombre que incluye la fecha y hora del backup. También mantiene solo los últimos 5 backups, eliminando los más antiguos.

- **Línea 1:** Importa el módulo fs para manipular el sistema de archivos.
- **Línea 2:** Importa el módulo path para manipular rutas de archivos.
- **Línea 3:** Importa la función fileURLToPath para manejar URLs de archivos.
- **Línea 5:** Define la constante __filename.
- **Línea 6:** Define la constante __dirname.
- **Línea 9:** Define la función createBackup para crear una copia de seguridad.
- **Línea 10:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 11:** Define la ruta de la base de datos.
- **Línea 12:** Define el directorio de backups.
- **Línea 13:** Define la marca de tiempo para el nombre del backup.
- **Línea 14:** Define la ruta del backup.
- **Línea 17:** Verifica si el directorio de backups existe.
- **Línea 18:** Crea el directorio de backups si no existe.
- **Línea 22:** Verifica si la base de datos existe.
- **Línea 23:** Copia la base de datos al directorio de backups.
- **Línea 25:** Muestra un mensaje de éxito.
- **Línea 28:** Lee el directorio de backups.
- **Línea 29:** Filtra los archivos que comiencen con "backup-" y terminen con ".db".
- **Línea 30:** Ordena los archivos alfabéticamente.
- **Línea 31:** Invierte el orden para tener los más recientes primero.
- **Línea 33:** Verifica si hay más de 5 backups.
- **Línea 34:** Obtiene los backups antiguos que deben eliminarse.
- **Línea 35:** Itera sobre los backups antiguos.
- **Línea 36:** Define la ruta del backup antiguo.
- **Línea 37:** Elimina el backup antiguo.
- **Línea 38:** Muestra un mensaje indicando que se eliminó un backup antiguo.
- **Línea 42:** Muestra un mensaje de error si la base de datos no se encuentra.
- **Línea 46:** Captura errores al crear el backup.
- **Línea 50:** Verifica si el script se llama directamente.
- **Línea 51:** Ejecuta la función createBackup si se llama directamente.
- **Línea 54:** Exporta la función createBackup.

#### 2. cronBackup.js
Este script configura un cron job para ejecutar el backup automático cada 6 horas. Utiliza la biblioteca node-cron para programar la ejecución del script de backup.

- **Línea 1:** Importa la biblioteca node-cron para programar tareas.
- **Línea 2:** Importa la función createBackup del archivo backup.js.
- **Línea 4:** Programa una tarea para ejecutar el backup cada 6 horas.
- **Línea 7:** Muestra un mensaje indicando que el sistema de backup automático ha sido iniciado.

#### 3. initRoles.js
Este script inicializa los roles predeterminados en la base de datos. Verifica si ya existen roles y, si no, crea los roles "usuario" y "admin".

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 3:** Define los roles predeterminados.
- **Línea 6:** Define la función asincrónica main para inicializar los roles.
- **Línea 7:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 9:** Verifica si ya existen roles en la base de datos.
- **Línea 10:** Muestra un mensaje y devuelve si los roles ya existen.
- **Línea 14:** Itera sobre los roles predeterminados.
- **Línea 15:** Busca el rol en la base de datos.
- **Línea 18:** Muestra un mensaje si el rol ya existe.
- **Línea 21:** Crea el rol si no existe.
- **Línea 22:** Muestra un mensaje indicando que se creó el rol.
- **Línea 26:** Muestra un mensaje indicando que la inicialización de roles ha sido completada.
- **Línea 27:** Captura errores en la inicialización de roles.
- **Línea 29:** Desconecta la base de datos.
- **Línea 32:** Inicia la función main y captura errores.

#### 4. secret.js
Este script genera una clave secreta de 256 bits (32 bytes) codificada en hexadecimal. Esta clave se utiliza para firmar tokens de autenticación.

- **Línea 1:** Importa el módulo crypto para generar claves criptográficas.
- **Línea 4:** Genera una clave secreta de 256 bits (32 bytes) codificada en hexadecimal.
- **Línea 6:** Imprime la clave secreta en la consola.