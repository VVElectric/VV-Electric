# VV Electric native applications

## Android

The Android shell uses Capacitor and opens the production VV Electric website:
https://vvelectric.github.io/VV-Electric/

The application data, authentication and business logic remain online in the existing Supabase project. Web-interface changes are served by the website and therefore do not require a new APK.

A new APK is required only when the native Android shell or its native plugins change. Android will still require the standard system confirmation when installing a sideloaded APK update.

The current workflow produces a **debug APK for device testing only**. It is not the signed production release. Before distributing production builds, configure a persistent private Android signing key in GitHub Actions secrets and build a signed release APK. Never commit a keystore or its password to the repository.

## Notifications

The existing web application uses Web Push and its service worker. Native Android push delivery must be connected separately through Firebase Cloud Messaging before the APK can be considered feature-complete. Do not remove or replace the existing browser/PWA push implementation while adding native push.

## Windows

Windows packaging is intentionally separate from the Android shell and will be added after the shared online-update and release-signing flow is validated.
