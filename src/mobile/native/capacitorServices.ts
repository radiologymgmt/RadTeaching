import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Geolocation } from '@capacitor/geolocation';
import { PushNotifications, PushNotificationSchema, ActionPerformed } from '@capacitor/push-notifications';
import { SplashScreen } from '@capacitor/splash-screen';
import { StatusBar, Style } from '@capacitor/status-bar';
import { BarcodeFormat, BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import {
  getRedirectResult,
  GoogleAuthProvider,
  signInWithCredential,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'firebase/auth';
import { auth, googleProvider } from '../../lib/firebase';

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export function isNativeMobile(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Native Android Google Sign-In via @capacitor-firebase/authentication
 * (avoids blocked WebView popups on Android), bridged directly into the
 * Firebase JS Auth SDK so Firestore & Cloud Storage share the verified session.
 */
export async function completePendingMobileRedirect(): Promise<void> {
  if (Capacitor.isNativePlatform()) return;
  try {
    await getRedirectResult(auth);
  } catch (err) {
    console.warn('Google redirect sign-in check:', err);
  }
}

export async function signInWithGoogleMobile(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    const result = await FirebaseAuthentication.signInWithGoogle();
    const idToken = result.credential?.idToken;
    if (!idToken) {
      throw new Error('Native Google Sign-In did not return an ID token. Verify SHA-1/SHA-256 and google-services.json.');
    }
    const credential = GoogleAuthProvider.credential(idToken);
    await signInWithCredential(auth, credential);
    return;
  }
  try {
    await signInWithPopup(auth, googleProvider);
  } catch (err: unknown) {
    const code = typeof err === 'object' && err && 'code' in err ? String((err as { code?: unknown }).code) : '';
    if (
      code === 'auth/popup-blocked' ||
      code === 'auth/operation-not-supported-in-this-environment'
    ) {
      await signInWithRedirect(auth, googleProvider);
      return;
    }
    throw err;
  }
}

export async function signOutMobile(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    try {
      await FirebaseAuthentication.signOut();
    } catch {
      // Continue JS sign-out
    }
  }
  await signOut(auth);
}

/**
 * High-accuracy GPS lookup via @capacitor/geolocation (Android ACCESS_FINE_LOCATION),
 * with clean browser geolocation fallback for mobile web previews.
 */
export async function getCurrentGpsPosition(): Promise<{
  lat: number;
  lng: number;
  accuracyMeters: number;
  sourceLabel: 'Native Android GPS' | 'Live Browser GPS';
}> {
  if (Capacitor.isNativePlatform()) {
    const perm = await Geolocation.checkPermissions();
    if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
      const requested = await Geolocation.requestPermissions({ permissions: ['location'] });
      if (requested.location !== 'granted' && requested.coarseLocation !== 'granted') {
        throw new Error('Location permission denied. Enable GPS access in Android Settings for hospital geofence check-in.');
      }
    }
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 10000,
    });
    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
      accuracyMeters: Math.round(pos.coords.accuracy || 15),
      sourceLabel: 'Native Android GPS',
    };
  }

  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation unavailable on this device.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy || 25),
          sourceLabel: 'Live Browser GPS',
        }),
      (err) => reject(new Error(err.message || 'Unable to acquire GPS fix.')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 10000 }
    );
  });
}

/**
 * Native ML Kit QR scanner for Proctor Bedside QR Fast-Pass sign-off.
 */
export async function scanFastPassQrCode(): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  const { camera } = await BarcodeScanner.checkPermissions();
  if (camera !== 'granted' && camera !== 'limited') {
    const req = await BarcodeScanner.requestPermissions();
    if (req.camera !== 'granted' && req.camera !== 'limited') {
      throw new Error('Camera permission is required to scan student QR Fast-Pass codes.');
    }
  }

  if (Capacitor.getPlatform() === 'android') {
    const { available } = await BarcodeScanner.isGoogleBarcodeScannerModuleAvailable();
    if (!available) {
      await BarcodeScanner.installGoogleBarcodeScannerModule();
    }
  }

  const { barcodes } = await BarcodeScanner.scan({
    formats: [BarcodeFormat.QrCode],
  });

  const first = barcodes[0]?.rawValue || barcodes[0]?.displayValue;
  return first ? first.trim() : null;
}

/**
 * Capture a BLS/ACLS card, immunization record, or de-identified clinical photo via @capacitor/camera
 * and return a standard Web File object ready for Firebase Cloud Storage upload.
 */
export async function captureDocumentPhotoAsFile(prefix = 'clinical-doc'): Promise<File | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  const photo = await Camera.getPhoto({
    quality: 85,
    allowEditing: false,
    resultType: CameraResultType.Base64,
    source: CameraSource.Prompt,
    promptLabelHeader: 'Attach Clinical Document (No PHI)',
    promptLabelPhoto: 'Choose from Gallery',
    promptLabelPicture: 'Take Photo',
  });

  if (!photo.base64String) return null;
  const format = (photo.format || 'jpeg').toLowerCase();
  const mimeType =
    format === 'png'
      ? 'image/png'
      : format === 'webp'
      ? 'image/webp'
      : 'image/jpeg';

  const byteChars = atob(photo.base64String);
  const byteNumbers = new Array<number>(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const fileName = `${prefix}_${Date.now()}.${format === 'jpeg' ? 'jpg' : format}`;
  return new File([byteArray], fileName, { type: mimeType });
}

/**
 * Biometric verification (Android BiometricPrompt) for Proctor competency sign-off.
 * Returns { verified, usedBiometric, fallbackToPin }.
 */
export async function verifyProctorBiometric(reason: string): Promise<{
  verified: boolean;
  usedBiometric: boolean;
  fallbackToPin: boolean;
}> {
  if (!Capacitor.isNativePlatform()) {
    return { verified: false, usedBiometric: false, fallbackToPin: true };
  }

  try {
    const availability = await NativeBiometric.isAvailable();
    if (!availability.isAvailable) {
      return { verified: false, usedBiometric: false, fallbackToPin: true };
    }
    await NativeBiometric.verifyIdentity({
      reason,
      title: 'Proctor Competency Attestation',
      subtitle: 'Verify identity to lock clinical competency',
      description: 'Confirm direct observation and sign off bedside.',
      useFallback: true,
    });
    return { verified: true, usedBiometric: true, fallbackToPin: false };
  } catch {
    return { verified: false, usedBiometric: false, fallbackToPin: true };
  }
}

/**
 * Wire @capacitor/push-notifications to Firebase Cloud Messaging (FCM).
 */
export async function initPushNotifications(callbacks: {
  onToken: (token: string) => void;
  onNotificationReceived: (notification: PushNotificationSchema) => void;
  onNotificationAction: (action: ActionPerformed) => void;
}): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) {
    return () => {};
  }

  let permStatus = await PushNotifications.checkPermissions();
  if (permStatus.receive === 'prompt') {
    permStatus = await PushNotifications.requestPermissions();
  }
  if (permStatus.receive !== 'granted') {
    return () => {};
  }

  const regListener = await PushNotifications.addListener('registration', (token) => {
    if (token?.value) {
      callbacks.onToken(token.value);
    }
  });

  const recvListener = await PushNotifications.addListener(
    'pushNotificationReceived',
    (notification) => {
      callbacks.onNotificationReceived(notification);
    }
  );

  const tapListener = await PushNotifications.addListener(
    'pushNotificationActionPerformed',
    (action) => {
      callbacks.onNotificationAction(action);
    }
  );

  await PushNotifications.register();

  return () => {
    void regListener.remove();
    void recvListener.remove();
    void tapListener.remove();
  };
}

export async function syncNativeChrome(theme: 'dark' | 'light'): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await StatusBar.setStyle({ style: theme === 'dark' ? Style.Dark : Style.Light });
    await StatusBar.setBackgroundColor({ color: theme === 'dark' ? '#041434' : '#ffffff' });
  } catch {
    // Ignore on platforms where StatusBar API is unavailable
  }
}

export async function hideSplashScreenSafe(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await SplashScreen.hide();
  } catch {
    // Ignore
  }
}

export function listenAndroidBackButton(handler: () => boolean): () => void {
  if (!Capacitor.isNativePlatform()) return () => {};
  let removed = false;
  const handlePromise = CapApp.addListener('backButton', ({ canGoBack }) => {
    const consumed = handler();
    if (!consumed && !canGoBack) {
      void CapApp.minimizeApp();
    }
  });
  return () => {
    if (removed) return;
    removed = true;
    void handlePromise.then((h) => h.remove());
  };
}
