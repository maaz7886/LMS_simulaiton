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

export function resolveLmsPortalUrl(): string {
  const configured = env.VITE_LMS_URL?.trim();
  if (configured) return configured.replace(/\/+$/, '');
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'aivalytics.com' || host.endsWith('.aivalytics.com')) {
      return `${window.location.protocol}//lms.aivalytics.com`;
    }
  }
  return 'http://localhost:3000';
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
    const b64 = raw.slice('base64-'.length).replace(/-/g, '+').replace(/_/g, '/');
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
  document.cookie = `${encodeURIComponent(key)}=; Max-Age=0${attrs}`;
  for (let i = 0; i < MAX_COOKIE_CHUNKS; i += 1) {
    document.cookie = `${encodeURIComponent(`${key}.${i}`)}=; Max-Age=0${attrs}`;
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
 * Shared Supabase session storage scoped to `.aivalytics.com` cookies (and
 * host-only cookies on `localhost` across ports) so lms.aivalytics.com and
 * simulator.aivalytics.com share the exact same Supabase Auth session.
 */
const gatewayCookieAwareStorage = {
  getItem(key: string): string | null {
    if (typeof window === 'undefined') return null;
    const cookieVal = readCookieOrChunks(key);
    if (cookieVal) return cookieVal;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    writeSharedSessionCookie(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota errors
    }
  },
  removeItem(key: string): void {
    if (typeof window === 'undefined') return;
    writeSharedSessionCookie(key, null);
    try {
      window.localStorage.removeItem(key);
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
