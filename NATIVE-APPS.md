# VV Electric native applications

## Android

The Android shell uses Capacitor and opens the production VV Electric website:
https://vvelectric.github.io/VV-Electric/

The application data, authentication and business logic remain online in the existing Supabase project. Changes to the web interface are delivered by the website and do not require a new APK.

A new APK is required only when the native Android shell or its native plugins change. Android requires the standard system confirmation when installing a sideloaded APK update; the app is updated over the existing installation and its app data is retained.

The current workflow produces a **debug APK for device testing only**. It is not the signed production release. Before distributing production builds, configure a persistent private Android signing key in GitHub Actions secrets and build a signed release APK. Never commit a keystore or its password to the repository.

## Native Android notifications

The Capacitor Push Notifications plugin is installed. The existing browser/PWA Web Push implementation remains unchanged.

Firebase setup still required:
1. Register Android application ID `com.vvelectric.app` in a Firebase project and download `google-services.json`.
2. Add that file to `firebase/google-services.json` on the packaging branch. It contains client configuration, not the service-account private key.
3. Create a Firebase service account with Firebase Cloud Messaging send permission.
4. Store the full service-account JSON as the Supabase Edge Function secret `FCM_SERVICE_ACCOUNT_JSON`. Never commit or send the private key in chat.
5. The `vv-push` Edge Function v20 supports authenticated Android token registration and FCM delivery once that secret is configured.

The database table `public.vv_fcm_tokens` is created with RLS enabled and service-role-only access. The existing web push subscriptions and VAPID delivery are preserved.

## Windows

Windows packaging is separate from the Android shell and will be added after the Android native update and release-signing flow is validated.
