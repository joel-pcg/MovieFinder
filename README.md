# MovieFinder (Expo React Native)

Aplicación móvil y web para buscar películas usando TMDB y OMDb, construida con Expo (React Native) y `expo-router`.

## Requisitos

- Node.js LTS (18 o superior)
- npm (incluido con Node)
- macOS para iOS (Xcode instalado) o Windows/macOS/Linux para Android (Android Studio)
- Expo Go en tu dispositivo móvil (opcional, para probar en físico)

No es necesario instalar `expo-cli` globalmente; se usa el CLI local vía `npm`.

## Instalación

1. Clona el repositorio
2. Instala dependencias:
   ```bash
   npm install
   ```

## Ejecución

1. Inicia el servidor de desarrollo:
   ```bash
   npm run start
   ```
2. Cuando aparezca el código QR en la consola de Expo, escanéalo con:
   - Expo Go en Android
   - Cámara en iOS (abre el enlace de Expo)
   Esto abrirá la aplicación en tu dispositivo.

## Dependencias clave

- `expo`, `react`, `react-native`
- `expo-router` para navegación basada en rutas
- `@expo/vector-icons`

## Variables de entorno

No se requiere configuración adicional para correr. Las integraciones con TMDB y OMDb ya están listas para uso en desarrollo.

## Estructura

- Entrada: `package.json -> main: expo-router/entry`
- Rutas: directorio `app/` (por ejemplo, `app/index.tsx`, `app/movie-detail.tsx`)
- Servicios: `services/` (TMDB y OMDb)

## Troubleshooting

- Limpiar caché de Metro/Expo:
  ```bash
  npx expo start -c
  ```
- iOS: abre Xcode al menos una vez y acepta licencias; crea un simulador desde Xcode si no tienes ninguno.
- Android: instala Android Studio, crea un AVD, o usa Expo Go en un dispositivo físico.
- Paquetes de Expo fuera de rango: si la consola sugiere versiones “expected”, actualiza con:
  ```bash
  npm i expo@<versión esperada> expo-linking@<versión> expo-router@<versión> expo-splash-screen@<versión>
  ```
- Mensaje “Unsupported MIME type: image/x-icon” en Web: proviene del proceso de generación/lectura de íconos (Jimp). Asegúrate de usar un favicon PNG (ya configurado en `app.json` con `web.favicon`). Puedes ignorarlo si la app funciona, o cambiar el favicon a otro PNG.

## Notas

- Convex y Better Auth fueron removidos; no se requiere backend adicional para las funciones actuales.
- El botón “X” de la barra de búsqueda limpia el input y resetea los resultados.
- Cuando no hay póster, se muestra un mockup local para mantener consistencia visual.