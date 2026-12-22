export type AutoLockDelay = 'immediate' | '1m' | '5m';

export interface AppLockConfig {
  enabled: boolean;
  biometricEnabled: boolean;
  credentialId?: string;
  pinHash: string;
  pinSalt: string;
  pinLength: number;
  autoLockDelay: AutoLockDelay;
  failedAttempts: number;
  lockoutUntil: number;
  updatedAt: number;
}

const STORAGE_PREFIX = 'fincraft_app_lock_v1_';
const PBKDF2_ITERATIONS = 120000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 30_000;

export function getAppLockStorageKey(uid: string): string {
  return `${STORAGE_PREFIX}${uid}`;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function base64UrlEncode(bytes: Uint8Array): string {
  return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlDecode(input: string): Uint8Array<ArrayBuffer> {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((input.length + 3) % 4);
  return base64ToBytes(padded);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function loadAppLockConfig(uid: string): AppLockConfig | null {
  if (typeof window === 'undefined' || !uid) return null;
  try {
    const raw = window.localStorage.getItem(getAppLockStorageKey(uid));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AppLockConfig>;
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof parsed.enabled !== 'boolean' ||
      typeof parsed.pinHash !== 'string' ||
      typeof parsed.pinSalt !== 'string' ||
      !parsed.pinHash ||
      !parsed.pinSalt
    ) {
      return null;
    }
    const delay: AutoLockDelay =
      parsed.autoLockDelay === '1m' || parsed.autoLockDelay === '5m'
        ? parsed.autoLockDelay
        : 'immediate';
    const pinLength =
      typeof parsed.pinLength === 'number' && parsed.pinLength >= 4 && parsed.pinLength <= 6
        ? parsed.pinLength
        : 4;
    return {
      enabled: parsed.enabled,
      biometricEnabled: Boolean(parsed.biometricEnabled && typeof parsed.credentialId === 'string' && parsed.credentialId),
      credentialId: typeof parsed.credentialId === 'string' ? parsed.credentialId : undefined,
      pinHash: parsed.pinHash,
      pinSalt: parsed.pinSalt,
      pinLength,
      autoLockDelay: delay,
      failedAttempts: typeof parsed.failedAttempts === 'number' && parsed.failedAttempts >= 0 ? parsed.failedAttempts : 0,
      lockoutUntil: typeof parsed.lockoutUntil === 'number' && parsed.lockoutUntil > 0 ? parsed.lockoutUntil : 0,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
  } catch {
    return null;
  }
}

export function saveAppLockConfig(uid: string, config: AppLockConfig): void {
  if (typeof window === 'undefined' || !uid) return;
  window.localStorage.setItem(getAppLockStorageKey(uid), JSON.stringify(config));
}

export function clearAppLockConfig(uid: string): void {
  if (typeof window === 'undefined' || !uid) return;
  window.localStorage.removeItem(getAppLockStorageKey(uid));
}

export function isValidPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

async function derivePinHash(pin: string, salt: Uint8Array<ArrayBuffer>): Promise<Uint8Array<ArrayBuffer>> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Secure cryptography is unavailable in this browser.');
  }
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const derived = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return new Uint8Array(derived);
}

export async function createPinSecret(pin: string): Promise<{ pinHash: string; pinSalt: string; pinLength: number }> {
  if (!isValidPin(pin)) {
    throw new Error('PIN must be 4 to 6 digits.');
  }
  const salt = new Uint8Array(new ArrayBuffer(16));
  crypto.getRandomValues(salt);
  const hash = await derivePinHash(pin, salt);
  return {
    pinHash: bytesToBase64(hash),
    pinSalt: bytesToBase64(salt),
    pinLength: pin.length,
  };
}

export async function verifyPinWithThrottle(
  uid: string,
  config: AppLockConfig,
  enteredPin: string
): Promise<{ ok: boolean; updatedConfig: AppLockConfig; remainingSeconds: number }> {
  const now = Date.now();
  if (config.lockoutUntil > now) {
    return {
      ok: false,
      updatedConfig: config,
      remainingSeconds: Math.ceil((config.lockoutUntil - now) / 1000),
    };
  }

  let match = false;
  if (isValidPin(enteredPin)) {
    const salt = base64ToBytes(config.pinSalt);
    const expected = base64ToBytes(config.pinHash);
    const actual = await derivePinHash(enteredPin, salt);
    match = timingSafeEqual(expected, actual);
  }

  if (match) {
    const updatedConfig: AppLockConfig = {
      ...config,
      failedAttempts: 0,
      lockoutUntil: 0,
    };
    saveAppLockConfig(uid, updatedConfig);
    return { ok: true, updatedConfig, remainingSeconds: 0 };
  }

  const nextFailures = config.failedAttempts + 1;
  const triggerLockout = nextFailures >= MAX_FAILED_ATTEMPTS;
  const lockoutUntil = triggerLockout ? now + LOCKOUT_MS : 0;
  const updatedConfig: AppLockConfig = {
    ...config,
    failedAttempts: triggerLockout ? 0 : nextFailures,
    lockoutUntil,
  };
  saveAppLockConfig(uid, updatedConfig);
  return {
    ok: false,
    updatedConfig,
    remainingSeconds: triggerLockout ? Math.ceil(LOCKOUT_MS / 1000) : 0,
  };
}

export function getAutoLockDelayMs(delay: AutoLockDelay): number {
  if (delay === '1m') return 60_000;
  if (delay === '5m') return 5 * 60_000;
  return 0;
}

export function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export async function checkBiometricSupport(): Promise<{
  supported: boolean;
  inIframe: boolean;
}> {
  const inIframe = isEmbeddedIframe();
  if (
    typeof window === 'undefined' ||
    !window.isSecureContext ||
    typeof window.PublicKeyCredential === 'undefined' ||
    typeof navigator.credentials?.create !== 'function' ||
    typeof navigator.credentials?.get !== 'function'
  ) {
    return { supported: false, inIframe };
  }
  try {
    const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
    return { supported: available, inIframe };
  } catch {
    return { supported: false, inIframe };
  }
}

function getFriendlyWebAuthnError(err: unknown): { code: 'cancelled' | 'blocked' | 'failed'; message: string } {
  const name = err instanceof Error ? err.name : '';
  const msg = err instanceof Error ? err.message : String(err);

  if (name === 'NotAllowedError' || name === 'AbortError') {
    if (msg.toLowerCase().includes('publickey-credentials') || msg.toLowerCase().includes('permissions policy')) {
      return {
        code: 'blocked',
        message: 'Biometrics are restricted inside an embedded preview frame. Open FinCraft directly in your browser or installed app, or use your PIN.',
      };
    }
    return {
      code: 'cancelled',
      message: 'Biometric prompt was cancelled or timed out. You can try again or unlock with your PIN.',
    };
  }
  if (name === 'SecurityError') {
    return {
      code: 'blocked',
      message: 'Biometrics cannot run in this embedded frame. Use your backup PIN here, or open FinCraft directly in Chrome / installed app.',
    };
  }
  return {
    code: 'failed',
    message: 'Biometric verification is unavailable right now. Please unlock with your PIN.',
  };
}

export async function registerBiometricCredential(params: {
  uid: string;
  userEmail: string;
  userName: string;
}): Promise<{ ok: true; credentialId: string } | { ok: false; error: string }> {
  const support = await checkBiometricSupport();
  if (!support.supported) {
    return {
      ok: false,
      error: 'No device biometric sensor (Fingerprint / Face ID / Windows Hello) was detected. Your PIN lock still works everywhere.',
    };
  }

  try {
    const challenge = new Uint8Array(new ArrayBuffer(32));
    crypto.getRandomValues(challenge);
    const enc = new TextEncoder();
    const userIdBytes = enc.encode(params.uid.slice(0, 64));

    const credential = (await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: {
          name: 'FinCraft',
        },
        user: {
          id: userIdBytes,
          name: params.userEmail || params.uid,
          displayName: params.userName || 'FinCraft User',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 }, // ES256
          { type: 'public-key', alg: -257 }, // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          residentKey: 'preferred',
        },
        timeout: 60000,
        attestation: 'none',
      },
    })) as PublicKeyCredential | null;

    if (!credential || !credential.rawId) {
      return { ok: false, error: 'Could not register biometric credential. Please try again.' };
    }
    return {
      ok: true,
      credentialId: base64UrlEncode(new Uint8Array(credential.rawId)),
    };
  } catch (err) {
    const friendly = getFriendlyWebAuthnError(err);
    return { ok: false, error: friendly.message };
  }
}

export async function verifyBiometricCredential(
  credentialId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const challenge = new Uint8Array(new ArrayBuffer(32));
    crypto.getRandomValues(challenge);
    const assertion = (await navigator.credentials.get({
      publicKey: {
        challenge,
        allowCredentials: [
          {
            type: 'public-key',
            id: base64UrlDecode(credentialId),
            transports: ['internal'],
          },
        ],
        userVerification: 'required',
        timeout: 60000,
      },
    })) as PublicKeyCredential | null;

    if (!assertion || !assertion.rawId) {
      return { ok: false, error: 'Biometric verification was not completed.' };
    }
    return { ok: true };
  } catch (err) {
    const friendly = getFriendlyWebAuthnError(err);
    return { ok: false, error: friendly.message };
  }
}
