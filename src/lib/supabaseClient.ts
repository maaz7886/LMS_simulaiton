/// <reference types="vite/client" />
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const env = import.meta.env as unknown as Record<string, string | undefined>;
const supabaseUrl =
  env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey =
  env.VITE_SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== 'https://your-project.supabase.co' &&
    !supabaseUrl.includes('placeholder')
);

export function isAivalyticsProdDomain(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'aivalytics.com' || host.endsWith('.aivalytics.com');
}

export function resolveLmsPortalUrl(): string {
  const configured = (env.VITE_LMS_URL || env.NEXT_PUBLIC_LMS_URL)?.trim().replace(/\/+$/, '');
  if (isAivalyticsProdDomain()) {
    if (configured && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configured)) {
      return configured;
    }
    return `${window.location.protocol}//lms.aivalytics.com`;
  }
  if (configured) return configured;
  return import.meta.env.DEV ? 'http://localhost:3000' : 'https://lms.aivalytics.com';
}

/**
 * Hosts outside `aivalytics.com` (workers.dev, pages.dev, localhost) never receive
 * the shared LMS cookie, so they sign in on the page with the same LMS account.
 * On `*.aivalytics.com` this is false and the shared cookie is used instead.
 */
export function usesDirectLmsLogin(): boolean {
  return isSupabaseConfigured && !isAivalyticsProdDomain();
}

export function getSupabaseAuthStorageKey(): string | null {
  if (!supabaseUrl) return null;
  try {
    const projectRef = new URL(supabaseUrl).hostname.split('.')[0];
    return projectRef ? `sb-${projectRef}-auth-token` : null;
  } catch {
    return null;
  }
}

const COOKIE_CHUNK_SIZE = 2800;
const MAX_COOKIE_CHUNKS = 20;

function getCookieDomainAndAttrs(): string {
  if (typeof window === 'undefined') return '; Path=/; SameSite=Lax';
  const host = window.location.hostname;
  const isSiblingDomain =
    host === 'aivalytics.com' || host.endsWith('.aivalytics.com');
  const domainAttr = isSiblingDomain ? '; Domain=.aivalytics.com' : '';
  const isLocal = host === 'localhost' || host === '127.0.0.1';
  const secureAttr =
    !isLocal && window.location.protocol === 'https:' ? '; Secure' : '';
  return `; Path=/${domainAttr}; SameSite=Lax${secureAttr}`;
}

function parseCookies(): Record<string, string> {
  if (typeof document === 'undefined' || !document.cookie) return {};
  const out: Record<string, string> = {};
  for (const part of document.cookie.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const rawKey = part.slice(0, eqIdx).trim();
    const rawVal = part.slice(eqIdx + 1).trim();
    try {
      out[decodeURIComponent(rawKey)] = decodeURIComponent(rawVal);
    } catch {
      out[rawKey] = rawVal;
    }
  }
  return out;
}

function encodeCookieValue(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `base64-${btoa(binary)}`;
}

function decodeCookieValue(raw: string): string {
  if (!raw.startsWith('base64-')) return raw;
  try {
    let b64 = raw.slice('base64-'.length).replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return raw;
  }
}

function readCookieOrChunks(key: string): string | null {
  const cookies = parseCookies();
  if (cookies[key] !== undefined) {
    return decodeCookieValue(cookies[key]);
  }
  const chunks: string[] = [];
  for (let i = 0; i < MAX_COOKIE_CHUNKS; i += 1) {
    const chunk = cookies[`${key}.${i}`];
    if (chunk === undefined) break;
    chunks.push(chunk);
  }
  if (chunks.length > 0) {
    return decodeCookieValue(chunks.join(''));
  }
  return null;
}

function clearCookieAndChunks(key: string, attrs: string): void {
  if (typeof document === 'undefined') return;
  const expireAttrs = [attrs];
  // Also expire any host-only duplicate cookie if Domain=.aivalytics.com is set
  if (attrs.includes('Domain=.aivalytics.com')) {
    expireAttrs.push(attrs.replace('; Domain=.aivalytics.com', ''));
  }
  for (const attr of expireAttrs) {
    document.cookie = `${encodeURIComponent(key)}=; Max-Age=0${attr}`;
    for (let i = 0; i < MAX_COOKIE_CHUNKS; i += 1) {
      document.cookie = `${encodeURIComponent(`${key}.${i}`)}=; Max-Age=0${attr}`;
    }
  }
}

export function purgeLegacyLocalAuthTokens(): void {
  if (typeof window === 'undefined') return;
  try {
    const toDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && /^sb-.*-auth-token(\.\d+)?$/.test(k)) {
        toDelete.push(k);
      }
    }
    toDelete.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage access errors
  }
}

export function readLiveCookieSessionPayload(): {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
} | null {
  const storageKey = getSupabaseAuthStorageKey();
  if (!storageKey) return null;
  const raw = readCookieOrChunks(storageKey);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      access_token?: string;
      refresh_token?: string;
      user?: { id?: string };
    };
    return {
      accessToken: parsed.access_token,
      refreshToken: parsed.refresh_token,
      userId: parsed.user?.id,
    };
  } catch {
    return null;
  }
}

export function hasFallbackSessionToken(): boolean {
  if (typeof window === 'undefined' || isAivalyticsProdDomain()) return false;
  const storageKey = getSupabaseAuthStorageKey();
  if (!storageKey) return false;
  try {
    return Boolean(window.sessionStorage.getItem(storageKey));
  } catch {
    return false;
  }
}

function writeSharedSessionCookie(key: string, value: string | null): void {
  if (typeof document === 'undefined') return;
  const attrs = getCookieDomainAndAttrs();
  clearCookieAndChunks(key, attrs);
  if (value === null) return;

  const encoded = encodeCookieValue(value);
  const maxAge = `; Max-Age=604800${attrs}`;
  if (encoded.length <= COOKIE_CHUNK_SIZE) {
    document.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(encoded)}${maxAge}`;
    return;
  }
  for (let offset = 0, idx = 0; offset < encoded.length && idx < MAX_COOKIE_CHUNKS; offset += COOKIE_CHUNK_SIZE, idx += 1) {
    const chunk = encoded.slice(offset, offset + COOKIE_CHUNK_SIZE);
    document.cookie = `${encodeURIComponent(`${key}.${idx}`)}=${encodeURIComponent(chunk)}${maxAge}`;
  }
}

/**
 * Shared Supabase session storage scoped to `.aivalytics.com` cookies
 * (`Path=/; Domain=.aivalytics.com; SameSite=Lax; Secure` in production and
 * host-only cookies without `Domain`/`Secure` on `localhost`/`127.0.0.1`) so
 * `lms.aivalytics.com` and `simulator.aivalytics.com` share the exact same
 * Supabase Auth session.
 *
 * Companion Supabase Auth URLs:
 * - Site URL: `https://lms.aivalytics.com`
 * - Redirect URLs: `https://lms.aivalytics.com/**`,
 *   `https://simulator.aivalytics.com/**`, `http://localhost:5195/**`
 */
const gatewayCookieAwareStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Never read stale Supabase auth tokens from persistent localStorage
    }
    const cookieVal = readCookieOrChunks(key);
    if (cookieVal) return cookieVal;
    if (!isAivalyticsProdDomain()) {
      try {
        return window.sessionStorage.getItem(key);
      } catch {
        return null;
      }
    }
    return null;
  },
  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    writeSharedSessionCookie(key, value);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
    if (!isAivalyticsProdDomain() && !readCookieOrChunks(key)) {
      try {
        window.sessionStorage.setItem(key, value);
      } catch {
        // Fallback only for non-aivalytics preview frames where cookies are blocked
      }
    }
  },
  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    writeSharedSessionCookie(key, null);
    try {
      window.localStorage.removeItem(key);
      window.sessionStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
  },
};

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: gatewayCookieAwareStorage,
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
