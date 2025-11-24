## Controllers - Backend

Este directorio contiene todos los controladores utilizados en el backend de la aplicación. Los controladores son funciones que manejan las solicitudes entrantes, interactúan con los servicios y modelos de la aplicación, y devuelven una respuesta adecuada al cliente. En esta documentación, se detallan las funcionalidades de cada archivo, su propósito y las líneas de código específicas que implementan dichas funcionalidades.

### Estructura de directorios:

```
controllers/
├── auth/
│   ├── googleAuth.js
│   ├── googleDriveController.js
│   ├── index.js
│   ├── passwordAuth.js
│   ├── tokenAuth.js
│   └── userProfile.js
├── backupController.js
├── curriculumController.js
├── perfilController.js
├── roleController.js
├── uploadController.js
└── userController.js
```

### Descripción de archivos:

#### 1. auth/googleAuth.js
Este archivo contiene la funcionalidad para la autenticación con Google. Verifica el token de Google, extrae la información del usuario y busca o crea un registro de usuario en la base de datos. Si el usuario es nuevo, se le asigna un rol por defecto y se crean registros de autenticación y perfil. Si el usuario ya existe, se actualiza su información y se generan tokens de autenticación.

- **Línea 1:** Importa la biblioteca OAuth2Client de google-auth-library para verificar los tokens de Google.
- **Línea 2:** Importa bcrypt para encriptar contraseñas.
- **Línea 3:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 4:** Importa el servicio de tokens para generar y manejar tokens de autenticación.
- **Línea 5:** Importa el servicio de autenticación de Google para verificar tokens y extraer información del usuario.
- **Línea 7:** Crea una instancia del cliente OAuth2 con el ID de cliente de Google.
- **Línea 9:** Define la función de autenticación de Google como una función asíncrona que recibe como parámetros req (solicitud) y res (respuesta).
- **Línea 10:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 11:** Extrae el token del cuerpo de la solicitud.
- **Línea 14:** Llama al servicio de autenticación de Google para verificar el token.
- **Línea 15:** Extrae la información del usuario del payload.
- **Línea 18:** Busca al usuario en la base de datos por su correo electrónico.
- **Línea 22:** Inicia una condición para verificar si el usuario no existe.
- **Línea 24:** Busca el rol por defecto "usuario".
- **Línea 28:** Verifica si no existe el rol por defecto y devuelve un error si es el caso.
- **Línea 33:** Crea un nuevo registro de usuario en la base de datos con los datos extraídos de Google.
- **Línea 67:** Inicia una condición para el caso en que el usuario ya exista.
- **Línea 68:** Actualiza el registro del usuario para marcar que ya no es el primer inicio de sesión.
- **Línea 76:** Verifica si el usuario no tiene un registro de autenticación previo.
- **Línea 77:** Crea un nuevo registro de autenticación para el usuario.
- **Línea 86:** Si ya existía un registro de autenticación, lo actualiza.
- **Línea 97:** Genera una huella digital del dispositivo.
- **Línea 101:** Genera un token permanente para la autenticación.
- **Línea 104:** Guarda el token permanente en la base de datos.
- **Línea 110:** Configura las opciones para la cookie de autenticación.
- **Línea 117:** Establece la cookie con el token permanente.
- **Línea 119:** Devuelve una respuesta exitosa con los datos del usuario y el token.
- **Línea 127:** Captura errores en la autenticación de Google.

#### 2. auth/googleDriveController.js
Este archivo maneja la autenticación y autorización con Google Drive. Genera una URL de autorización para que el usuario permita el acceso a su cuenta de Google Drive, y maneja el callback después de que el usuario autorice la aplicación. Valida que la cuenta de Google Drive coincida con la cuenta de autenticación del usuario y guarda los tokens en la base de datos.

- **Línea 1:** Importa el servicio de Google Drive para generar URLs y manejar tokens.
- **Línea 2:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 3:** Importa googleapis para utilizar las APIs de Google.
- **Línea 5:** Define la función para obtener la URL de autorización de Google Drive.
- **Línea 6:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 7:** Genera la URL de autorización de Google Drive.
- **Línea 8:** Devuelve la URL generada con una respuesta exitosa.
- **Línea 10:** Captura errores en la generación de la URL.
- **Línea 13:** Define la función para manejar el callback de autorización de Google Drive.
- **Línea 14:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 15:** Extrae el código de autorización de la URL de la solicitud.
- **Línea 16:** Verifica si el código está presente en la solicitud.
- **Línea 19:** Intercambia el código de autorización por tokens de acceso.
- **Línea 24:** Obtiene un cliente OAuth2 y configura los tokens obtenidos.
- **Línea 27:** Obtiene información del usuario de Google Drive.
- **Línea 32:** Compara el email de la sesión actual con el de Google Drive, ignorando mayúsculas y minúsculas.
- **Línea 33:** Maneja el error si los emails no coinciden.
- **Línea 49:** Guarda los tokens de Google Drive en la base de datos.
- **Línea 54:** Actualiza el campo googleDriveLinked a true para indicar que el usuario tiene Google Drive vinculado.
- **Línea 60:** Devuelve una respuesta exitosa indicando que Google Drive se vinculó correctamente.
- **Línea 64:** Captura errores en el manejo del callback de Google Drive.

#### 3. auth/index.js
Este archivo actúa como un punto de entrada para todas las funciones de autenticación. Exporta todas las funciones de autenticación definidas en otros archivos del directorio auth, permitiendo un acceso centralizado a las mismas.

- **Línea 2:** Exporta la función googleAuth del archivo googleAuth.js.
- **Línea 3:** Exporta la función logout del archivo tokenAuth.js.
- **Línea 4:** Exporta las funciones de autenticación de contraseña del archivo passwordAuth.js.
- **Línea 5:** Exporta la función getMe del archivo userProfile.js.

#### 4. auth/passwordAuth.js
Este archivo contiene las funciones para la autenticación tradicional basada en correo electrónico y contraseña. Maneja el inicio de sesión, la configuración de contraseña, la recuperación de contraseña y el restablecimiento de contraseña.

- **Línea 1:** Importa bcrypt para encriptar contraseñas.
- **Línea 2:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 3:** Importa el servicio de tokens para manejar la sesión de usuario.
- **Línea 4:** Importa el servicio de email para enviar correos (como recuperación de contraseña).
- **Línea 8:** Define una función auxiliar para enviar correos de restablecimiento de contraseña.
- **Línea 9:** Inicia un bloque try-catch para manejar posibles errores en el envío del correo.
- **Línea 10:** Intenta enviar un correo de restablecimiento de contraseña usando el servicio de email.
- **Línea 14:** Captura y registra errores en el envío del correo.
- **Línea 19:** Define la función para el inicio de sesión tradicional.
- **Línea 20:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 21:** Extrae el email y la contraseña del cuerpo de la solicitud.
- **Línea 24:** Busca al usuario por su email en la base de datos.
- **Línea 38:** Verifica si no se encontró un usuario y devuelve un error si es el caso.
- **Línea 44:** Compara las contraseñas proporcionadas con el hash almacenado usando bcrypt.
- **Línea 45:** Verifica si la contraseña no coincide y devuelve un error si es el caso.
- **Línea 51:** Actualiza la fecha del último inicio de sesión del usuario.
- **Línea 55:** Genera una huella digital del dispositivo.
- **Línea 58:** Genera un token permanente para la autenticación.
- **Línea 61:** Guarda el token permanente en la base de datos.
- **Línea 67:** Configura las opciones para la cookie de autenticación.
- **Línea 74:** Establece la cookie con el token permanente.
- **Línea 76:** Devuelve una respuesta exitosa con los datos del usuario y el token.
- **Línea 86:** Captura errores en el inicio de sesión tradicional.
- **Línea 92:** Define la función para configurar la contraseña.
- **Línea 93:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 94:** Extrae la contraseña y la confirmación del cuerpo de la solicitud.
- **Línea 97:** Verifica que las contraseñas coincidan.
- **Línea 106:** Busca al usuario por su ID en la base de datos.
- **Línea 114:** Verifica si no se encontró un usuario y devuelve un error si es el caso.
- **Línea 120:** Hashea la nueva contraseña.
- **Línea 124:** Actualiza la contraseña del usuario en la base de datos.
- **Línea 132:** Devuelve una respuesta exitosa indicando que la contraseña se configuró.
- **Línea 138:** Captura errores al configurar la contraseña.
- **Línea 142:** Define la función para la recuperación de contraseña.
- **Línea 143:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 144:** Extrae el email del cuerpo de la solicitud.
- **Línea 147:** Busca al usuario por su email en la base de datos.
- **Línea 156:** Verifica si no se encontró un usuario y devuelve un mensaje genérico.
- **Línea 160:** Genera un token de recuperación aleatorio y seguro.
- **Línea 161:** Define el tiempo de expiración del token (1 hora).
- **Línea 164:** Guarda el token en la base de datos.
- **Línea 169:** Envía un correo con un enlace para restablecer la contraseña.
- **Línea 171:** Devuelve una respuesta exitosa indicando que se enviarán instrucciones.
- **Línea 177:** Captura errores en la recuperación de contraseña.
- **Línea 182:** Define la función para restablecer la contraseña.
- **Línea 183:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 184:** Extrae el token, la contraseña y la confirmación del cuerpo de la solicitud.
- **Línea 187:** Verifica que las contraseñas coincidan.
- **Línea 196:** Busca al usuario por el token en la base de datos.
- **Línea 204:** Verifica si no se encontró un usuario con el token y devuelve un error.
- **Línea 210:** Hashea la nueva contraseña.
- **Línea 214:** Actualiza la contraseña del usuario y limpia el token en la base de datos.
- **Línea 221:** Revoca todos los tokens existentes por seguridad.
- **Línea 227:** Devuelve una respuesta exitosa indicando que la contraseña se restableció.
- **Línea 233:** Captura errores al restablecer la contraseña.

#### 5. auth/tokenAuth.js
Este archivo contiene la función para cerrar la sesión del usuario. Elimina el token de la solicitud de la lista negra, lo que impide que se utilice nuevamente, y borra las cookies de autenticación.

- **Línea 1:** Importa el servicio de tokens para manejar la lista negra de tokens.
- **Línea 3:** Define la función para cerrar la sesión.
- **Línea 4:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 5:** Extrae el token del encabezado de autorización, eliminando el prefijo "Bearer".
- **Línea 7:** Verifica si hay un token en la solicitud.
- **Línea 8:** Añade el token a la lista negra para invalidarlo.
- **Línea 10:** Borra las cookies de autenticación.
- **Línea 11:** Borra las cookies de refresco.
- **Línea 13:** Devuelve una respuesta exitosa indicando que el cierre de sesión fue exitoso.
- **Línea 16:** Captura errores en el cierre de sesión.

#### 6. auth/userProfile.js
Este archivo contiene la función para obtener los datos del usuario autenticado. Verifica si el usuario tiene Google Drive vinculado y valida su estado, utilizando una caché en memoria para evitar validaciones costosas en cada solicitud.

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 2:** Importa el servicio de autenticación de Google.
- **Línea 3:** Importa el servicio de Google Drive para validaciones.
- **Línea 6:** Crea una estructura Map para almacenar en caché las validaciones de Google Drive con 5 minutos de tiempo de vida.
- **Línea 8:** Define el tiempo de vida de la caché (5 minutos).
- **Línea 11:** Define la función para obtener los datos del usuario.
- **Línea 12:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 13:** Obtiene el ID del usuario de la solicitud.
- **Línea 16:** Busca al usuario en la base de datos por su ID.
- **Línea 30:** Verifica si no se encontró un usuario y devuelve un error si es el caso.
- **Línea 35:** Obtiene los valores base de estado de la autenticación de Google desde la base de datos.
- **Línea 42:** Inicia una condición para validar Google Drive solo si está marcado como vinculado.
- **Línea 45:** Crea una clave única para la caché.
- **Línea 46:** Verifica si hay un valor en caché que no haya expirado.
- **Línea 48:** Utiliza el valor del caché si no ha expirado.
- **Línea 53:** Realiza la validación real de Google Drive.
- **Línea 54:** Actualiza el estado final basado en la validación real.
- **Línea 57:** Guarda el resultado de la validación en caché.
- **Línea 64:** Limpia cachés antiguos para evitar pérdidas de memoria.
- **Línea 73:** Devuelve una respuesta exitosa con los datos del usuario actualizados.
- **Línea 87:** Captura errores al obtener los datos del usuario.

#### 7. backupController.js
Este archivo contiene la función para descargar una copia de seguridad de la base de datos. Crea una copia de seguridad actualizada, la busca en el directorio de backups y la envía al cliente.

- **Línea 1:** Importa el módulo de sistema de archivos de Node.js.
- **Línea 2:** Importa el módulo de manipulación de rutas.
- **Línea 3:** Importa la función para crear backups.
- **Línea 5:** Define la función para descargar una copia de seguridad.
- **Línea 6:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 8:** Ejecuta la creación de una copia de seguridad actualizada.
- **Línea 10:** Define el directorio de backups.
- **Línea 11:** Lee el directorio de backups y filtra los archivos que comiencen con "backup-" y terminen con ".db".
- **Línea 16:** Verifica si existen backups y devuelve un error si no hay.
- **Línea 19:** Construye la ruta completa al backup más reciente.
- **Línea 21:** Envía el archivo de backup al cliente.
- **Línea 22:** Captura errores al descargar el backup.

#### 8. curriculumController.js
Este archivo contiene las funciones para gestionar los currículums de los usuarios. Permite crear, actualizar, eliminar y obtener currículums, así como obtener una lista de currículums públicos con paginación y búsqueda.

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 4:** Define la función para obtener el currículum del usuario.
- **Línea 5:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 6:** Busca el currículum asociado al ID del usuario.
- **Línea 10:** Verifica si no existe el currículum y devuelve un error si es el caso.
- **Línea 13:** Devuelve el currículum encontrado.
- **Línea 17:** Captura errores al obtener el currículum.
- **Línea 22:** Define la función para crear o actualizar un currículum.
- **Línea 23:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 24:** Extrae los datos del currículum del cuerpo de la solicitud.
- **Línea 44:** Verifica si ya existe un currículum.
- **Línea 46:** Actualiza el currículum existente.
- **Línea 71:** Crea un nuevo currículum.
- **Línea 88:** Devuelve una respuesta exitosa indicando que el currículum se creó o actualizó.
- **Línea 94:** Captura errores al crear o actualizar el currículum.
- **Línea 98:** Define la función para eliminar el currículum.
- **Línea 99:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 100:** Consulta el currículum por medio del ID.
- **Línea 104:** Verifica si no existe el currículum y devuelve un error si es el caso.
- **Línea 108:** Elimina el currículum cuyo ID coincida.
- **Línea 113:** Devuelve una respuesta exitosa indicando que el currículum se eliminó.
- **Línea 119:** Captura errores al eliminar el currículum.
- **Línea 123:** Define la función para obtener currículums públicos con paginación.
- **Línea 124:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 125:** Extrae los parámetros de paginación y búsqueda de la solicitud.
- **Línea 137:** Construye un objeto where para filtrar los currículums.
- **Línea 155:** Ejecuta dos consultas en paralelo para obtener la lista paginada y contar el total.
- **Línea 175:** Devuelve una respuesta exitosa con los currículums y la paginación.
- **Línea 189:** Captura errores al obtener los currículums públicos.

#### 9. perfilController.js
Este archivo contiene las funciones para gestionar los perfiles de los usuarios. Permite obtener, actualizar y eliminar perfiles, con una caché en memoria para mejorar el rendimiento.

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 4:** Crea una estructura Map para almacenar en caché los perfiles con 3 minutos de tiempo de vida.
- **Línea 5:** Define el tiempo de vida de la caché de perfiles (3 minutos).
- **Línea 7:** Define la función para obtener el perfil del usuario.
- **Línea 8:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 9:** Extrae el ID del usuario de la solicitud.
- **Línea 10:** Crea una clave única para la caché.
- **Línea 13:** Verifica si hay un valor en caché que no haya expirado.
- **Línea 20:** Busca el perfil del usuario en la base de datos.
- **Línea 24:** Verifica si no se encontró un perfil y devuelve un error si es el caso.
- **Línea 28:** Guarda el perfil en la caché.
- **Línea 34:** Limpia cachés antiguos periódicamente.
- **Línea 41:** Devuelve una respuesta exitosa con el perfil.
- **Línea 47:** Captura errores al obtener el perfil.
- **Línea 50:** Define la función para actualizar el perfil.
- **Línea 51:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 52:** Extrae el ID del usuario y los datos del perfil del cuerpo de la solicitud.
- **Línea 63:** Verifica si ya existe un perfil.
- **Línea 65:** Actualiza el perfil existente.
- **Línea 82:** Crea un nuevo perfil.
- **Línea 92:** Invalida la caché después de actualizar.
- **Línea 94:** Devuelve una respuesta exitosa indicando que el perfil se actualizó.
- **Línea 100:** Captura errores al actualizar el perfil.
- **Línea 103:** Define la función para eliminar el perfil.
- **Línea 104:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 105:** Busca al usuario con su perfil, currículum, autenticación y tokens.
- **Línea 111:** Verifica si no se encontró un usuario y devuelve un error si es el caso.
- **Línea 114:** Inicia una transacción para eliminar todos los datos relacionados.
- **Línea 116:** Elimina todos los tokens del usuario.
- **Línea 121:** Elimina el currículum si existe.
- **Línea 127:** Elimina el perfil si existe.
- **Línea 132:** Elimina la autenticación si existe.
- **Línea 137:** Finalmente, elimina el usuario principal.
- **Línea 143:** Borra la cookie de autenticación.
- **Línea 148:** Devuelve una respuesta exitosa indicando que la cuenta se eliminó.
- **Línea 154:** Captura errores al eliminar la cuenta.

#### 10. roleController.js
Este archivo contiene las funciones para gestionar los roles de los usuarios. Permite obtener todos los roles y crear un nuevo rol.

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 3:** Define la función para obtener todos los roles.
- **Línea 4:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 5:** Busca todos los roles en la base de datos y los ordena por nombre.
- **Línea 11:** Devuelve una respuesta exitosa con los roles.
- **Línea 14:** Captura errores al obtener los roles.
- **Línea 17:** Define la función para crear un rol.
- **Línea 18:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 19:** Extrae el nombre del rol del cuerpo de la solicitud.
- **Línea 22:** Verifica si el rol ya existe en la base de datos.
- **Línea 27:** Verifica si ya existe un rol con el mismo nombre y devuelve un error si es el caso.
- **Línea 31:** Crea un nuevo rol en la base de datos.
- **Línea 36:** Devuelve una respuesta exitosa indicando que el rol se creó.
- **Línea 42:** Captura errores al crear el rol.

#### 11. uploadController.js
Este archivo contiene las funciones para subir y gestionar archivos, como imágenes de perfil y currículums, utilizando Google Drive. Utiliza Multer para manejar las subidas y se encarga de la validación, almacenamiento y eliminación de archivos.

- **Línea 1:** Importa Multer para el manejo de subidas de archivos.
- **Línea 2:** Importa el servicio de Google Drive para subir y gestionar archivos.
- **Línea 3:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 5:** Configura Multer para almacenar archivos en memoria con un límite de 2MB.
- **Línea 6:** Define la configuración de Multer para subidas de archivos.
- **Línea 13:** Define la función para subir una imagen de perfil.
- **Línea 14:** Configura Multer para aceptar un solo archivo con el campo "profileImage".
- **Línea 15:** Define una función asíncrona para manejar la subida.
- **Línea 16:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 17:** Verifica si no hay un archivo en la solicitud.
- **Línea 20:** Valida los tipos MIME permitidos para imágenes de perfil.
- **Línea 26:** Valida el tamaño del archivo.
- **Línea 34:** Asegura que la carpeta del usuario exista en Google Drive.
- **Línea 35:** Sube el archivo a Google Drive.
- **Línea 41:** Guarda el ID del archivo en el campo imagenPerfil del perfil del usuario.
- **Línea 48:** Devuelve una respuesta exitosa con el ID del archivo.
- **Línea 51:** Captura errores al subir la imagen de perfil.
- **Línea 56:** Define la función para obtener la imagen de perfil.
- **Línea 57:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 58:** Extrae el ID del usuario de los parámetros de la solicitud.
- **Línea 59:** Verifica si el usuario autenticado coincide con el ID del usuario.
- **Línea 61:** Busca el perfil del usuario en la base de datos.
- **Línea 62:** Verifica si no hay un perfil o imagen de perfil.
- **Línea 65:** Verifica si la imagen es una URL de Google Photos.
- **Línea 67:** Redirige directamente si es una URL de Google Photos.
- **Línea 71:** Obtiene el stream del archivo desde Google Drive si es un ID.
- **Línea 78:** Captura errores al obtener la imagen de perfil.
- **Línea 82:** Define la función para eliminar la imagen de perfil.
- **Línea 83:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 84:** Busca el perfil del usuario en la base de datos.
- **Línea 85:** Verifica si hay una imagen de perfil y la elimina.
- **Línea 91:** Devuelve una respuesta exitosa.
- **Línea 93:** Captura errores al eliminar la imagen de perfil.
- **Línea 96:** Define la función para subir un archivo de currículum.
- **Línea 97:** Configura Multer para aceptar un solo archivo con el campo "file".
- **Línea 98:** Define una función asíncrona para manejar la subida.
- **Línea 99:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 100:** Verifica si no hay un archivo en la solicitud.
- **Línea 101:** Valida que el archivo sea un PDF.
- **Línea 107:** Asegura que la carpeta del usuario exista en Google Drive.
- **Línea 108:** Sube el archivo a Google Drive.
- **Línea 114:** Guarda el ID del archivo en el campo hojaDeVida del perfil del usuario.
- **Línea 120:** Devuelve una respuesta exitosa con el ID del archivo.
- **Línea 122:** Captura errores al subir el currículum.
- **Línea 126:** Define la función para obtener el archivo de currículum.
- **Línea 127:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 128:** Busca el perfil del usuario en la base de datos.
- **Línea 129:** Verifica si no hay un perfil o archivo de currículum.
- **Línea 132:** Verifica si el archivo es una URL.
- **Línea 134:** Redirige directamente si es una URL.
- **Línea 138:** Obtiene el stream del archivo desde Google Drive si es un ID.
- **Línea 145:** Captura errores al obtener el currículum.
- **Línea 149:** Define la función para eliminar el archivo de currículum.
- **Línea 150:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 151:** Busca el perfil del usuario en la base de datos.
- **Línea 152:** Verifica si hay un archivo de currículum y lo elimina.
- **Línea 158:** Devuelve una respuesta exitosa.
- **Línea 160:** Captura errores al eliminar el currículum.

#### 12. userController.js
Este archivo contiene las funciones para gestionar los usuarios. Permite obtener una lista de usuarios con paginación y búsqueda, obtener un usuario por su ID y actualizar el rol de un usuario.

- **Línea 1:** Importa la instancia de Prisma para interactuar con la base de datos.
- **Línea 3:** Define la función para obtener una lista de usuarios.
- **Línea 4:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 5:** Extrae los parámetros de paginación y búsqueda de la solicitud.
- **Línea 9:** Calcula la cantidad de registros a omitir según la página.
- **Línea 12:** Construye un objeto where para filtrar usuarios según el término de búsqueda.
- **Línea 26:** Ejecuta dos consultas en paralelo para obtener la lista paginada y contar el total.
- **Línea 46:** Devuelve una respuesta exitosa con los usuarios y la paginación.
- **Línea 52:** Captura errores al obtener los usuarios.
- **Línea 55:** Define la función para obtener un usuario por su ID.
- **Línea 56:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 57:** Extrae el ID del usuario de los parámetros de la solicitud.
- **Línea 61:** Verifica si el ID no es un número y devuelve un error si es el caso.
- **Línea 64:** Busca al usuario por su ID en la base de datos.
- **Línea 75:** Verifica si no se encontró un usuario y devuelve un error si es el caso.
- **Línea 79:** Devuelve una respuesta exitosa con los datos del usuario.
- **Línea 85:** Captura errores al obtener el usuario.
- **Línea 88:** Define la función para actualizar el rol de un usuario.
- **Línea 89:** Inicia un bloque try-catch para manejar posibles errores.
- **Línea 90:** Extrae el ID del usuario y el ID del rol del cuerpo de la solicitud.
- **Línea 94:** Verifica si los IDs no son números y devuelve un error si es el caso.
- **Línea 98:** Verifica si el rol existe en la base de datos.
- **Línea 102:** Verifica si no se encontró el rol y devuelve un error si es el caso.
- **Línea 106:** Actualiza el rol del usuario en la base de datos.
- **Línea 116:** Devuelve una respuesta exitosa indicando que el rol se actualizó.
- **Línea 124:** Captura errores al actualizar el rol.

#### 13. auth/googleAuth.js, auth/googleDriveController.js, auth/index.js, auth/passwordAuth.js, auth/tokenAuth.js, auth/userProfile.js, backupController.js, curriculumController.js, perfilController.js, roleController.js, uploadController.js, userController.js
(Ver descripciones anteriores)

---

*Nota: Esta documentación está basada en los comentarios encontrados en cada archivo y en el análisis del código. Pueden haber más funcionalidades o detalles implementados que no estén completamente reflejados en esta documentación.*