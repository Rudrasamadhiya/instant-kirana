import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as admin from 'firebase-admin';

const BUCKET = 'instant-kirana-app.firebasestorage.app';

/**
 * Parses the service account from env. Accepts either:
 *   FIREBASE_SERVICE_ACCOUNT      — the raw JSON (single line)
 *   FIREBASE_SERVICE_ACCOUNT_B64  — the same JSON, base64-encoded
 *     (base64 avoids every quoting/newline problem when pasting into Vercel)
 */
function loadServiceAccount(): Record<string, any> {
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;

  let text: string | undefined;
  if (b64?.trim()) {
    text = Buffer.from(b64.trim(), 'base64').toString('utf8');
  } else if (raw?.trim()) {
    text = raw.trim();
  }
  if (!text) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT (or FIREBASE_SERVICE_ACCOUNT_B64) env var is not set');
  }
  if (text.includes('...')) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT still contains the placeholder from .env.example — ' +
      'paste the FULL service-account JSON (or set FIREBASE_SERVICE_ACCOUNT_B64 with its base64).',
    );
  }

  let parsed: Record<string, any>;
  try {
    parsed = JSON.parse(text);
  } catch (e: any) {
    throw new Error(
      `FIREBASE_SERVICE_ACCOUNT is not valid JSON (${e?.message}). ` +
      'Tip: set FIREBASE_SERVICE_ACCOUNT_B64 with the base64 of the JSON file instead.',
    );
  }

  // Common paste mistake: real newlines inside private_key instead of \n escapes
  if (typeof parsed.private_key === 'string') {
    parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
  }
  return parsed;
}

@Injectable()
export class FirebaseStorageService {
  /**
   * Lazy init (instead of onModuleInit) so a missing/broken credential fails
   * the upload request with a clear message instead of crashing the whole
   * service at boot.
   */
  private ensureInit() {
    if (admin.apps.length) return;
    try {
      admin.initializeApp({
        credential: admin.credential.cert(loadServiceAccount() as admin.ServiceAccount),
        storageBucket: BUCKET,
      });
    } catch (err: any) {
      console.error('[Firebase Storage] init error:', err?.message);
      throw new InternalServerErrorException(
        'Image storage is not configured: ' + (err?.message ?? 'unknown error'),
      );
    }
  }

  /**
   * Uploads a buffer to Firebase Storage and returns a permanent public URL.
   * The file is made public so it can be served directly by URL.
   */
  async upload(path: string, buffer: Buffer, contentType = 'image/webp'): Promise<string> {
    this.ensureInit();
    try {
      const bucket = admin.storage().bucket();
      const file   = bucket.file(path);

      await file.save(buffer, {
        metadata: {
          contentType,
          cacheControl: 'public, max-age=31536000',
        },
      });

      // Make the file publicly readable
      await file.makePublic();

      // Return CDN-friendly public URL
      return `https://storage.googleapis.com/${BUCKET}/${path}`;
    } catch (err: any) {
      console.error('[Firebase Storage] upload error:', err?.message);
      throw new InternalServerErrorException('Failed to upload image');
    }
  }

  async delete(path: string): Promise<void> {
    this.ensureInit();
    try {
      await admin.storage().bucket().file(path).delete({ ignoreNotFound: true });
    } catch (err: any) {
      console.warn('[Firebase Storage] delete error:', err?.message);
    }
  }
}
