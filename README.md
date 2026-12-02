# LabControl Mobile

Sistema de Control de Laboratorios de Cómputo.

Proyecto Final Integrador Transversal — Universidad Tecnológica El Retoño (UTR).

## Desarrollador

- Rodrigo Zamacona De la Concha
- ID: 4256
- Ingeniería en Desarrollo y Gestión de Software
- 9.º Cuatrimestre

## Descripción

Aplicación móvil desarrollada para la consulta, administración y asignación de equipos de cómputo en laboratorios universitarios. Consume una API REST compartida con LabControl Web.

## Tecnologías

- React Native
- Expo
- Expo Router
- TypeScript
- Expo SecureStore
- REST API y JWT
- Android SDK y Gradle
- Git y GitHub

## Funcionalidades

- Registro e inicio de sesión.
- Autenticación mediante doble token.
- Almacenamiento seguro de sesión.
- Navegación protegida y control de roles.
- Catálogo de computadoras y periféricos.
- Búsqueda y filtros.
- Registro y administración de computadoras.
- Registro de periféricos.
- Asignación y liberación de computadoras.
- Reporte de fallas y mantenimiento.
- Monitor de asignaciones para administradores.
- Gestión de usuarios y roles.

## Instalación

```bash
npm ci
```

Crear un archivo `.env` tomando como referencia `.env.example` y configurar las variables proporcionadas para el proyecto.

## Variables de entorno

- `EXPO_PUBLIC_API_BASE_URL`
- `EXPO_PUBLIC_API_APP_TOKEN`

## Ejecución en desarrollo

```bash
npx expo start
```

## Validación del código

```bash
npm run lint
npx tsc --noEmit
```

## Compilación local del APK

La aplicación fue compilada localmente en Windows mediante Expo Prebuild, Android SDK y Gradle, sin utilizar EAS Build en la nube.

Configuración utilizada:

- JDK 17 (Eclipse Temurin).
- Android SDK.
- Gradle 9.4.1.
- CMake 3.31.6.
- Ninja 1.12.1.

Para resolver los problemas de longitud de rutas en Windows se habilitó el soporte de rutas largas y se utilizó una copia del proyecto en `C:\LC`, fuera de OneDrive.

Generar el proyecto nativo:

```powershell
npx expo prebuild --platform android
```

Agregar la siguiente propiedad al archivo generado `android/gradle.properties`:

```properties
android.cmakeVersion=3.31.6
```

Compilar desde el directorio Android:

```powershell
cd android
.\gradlew.bat assembleRelease
```

El APK se genera en:

`android/app/build/outputs/apk/release/app-release.apk`

La compilación académica utiliza la firma de depuración configurada en la variante Release.

El APK generado fue instalado y probado en un dispositivo físico Android.

## Control de versiones

Metodología GitFlow mediante ramas `main`, `develop`, `feature/*` y `fix/*`, con commits y Pull Requests documentados.

## Aplicación web

https://github.com/UTRodrigo/LabControl-Web