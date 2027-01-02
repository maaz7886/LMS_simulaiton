import { isAuthApiError, isAuthSessionMissingError, Session, User as AuthUser } from '@supabase/supabase-js';
import {
  hasFallbackSessionToken,
  isAivalyticsProdDomain,
  isSupabaseConfigured,
  purgeLegacyLocalAuthTokens,
  readLiveCookieSessionPayload,
  supabase,
  usesDirectLmsLogin,
} from '../lib/supabaseClient';
import { clearAllLegacySimStorage } from './simStorage';

export const SIGN_IN_PROMPT =
  'Please sign in through the AIvalytics LMS to launch the simulation.';

export type SimRole = 'ADMIN' | 'learner';

export interface LmsAuthProfile {
  status: 'local_fallback' | 'loading' | 'authenticated' | 'unauthenticated';
  userId: string | null;
  email: string | null;
  fullName: string | null;
  role: SimRole;
  cohort: string | null;
  error: string | null;
}

const DEFAULT_LOCAL_STATE: LmsAuthProfile = {
  status: isSupabaseConfigured || isAivalyticsProdDomain() ? 'loading' : 'local_fallback',
  userId: null,
  email: null,
  fullName: null,
  role: 'learner',
  cohort: null,
  error: null,
};

let currentAuthState: LmsAuthProfile = { ...DEFAULT_LOCAL_STATE };
const authListeners = new Set<(state: LmsAuthProfile) => void>();
let authSubscription: { unsubscribe: () => void } | null = null;
let inflightInit: Promise<LmsAuthProfile> | null = null;
let resolvedUserId: string | null = null;

function setAuthState(next: LmsAuthProfile) {
  currentAuthState = next;
  authListeners.forEach((cb) => {
    try {
      cb(next);
    } catch {
      // Ignore listener errors
    }
  });
}

export function clearLegacySimLocalStorage(): void {
  clearAllLegacySimStorage();
}

export function getAuthSession(): LmsAuthProfile {
  return currentAuthState;
}

export function isAuthenticatedAdmin(
  profile: LmsAuthProfile = currentAuthState
): boolean {
  return profile.status === 'authenticated' && profile.role === 'ADMIN';
}

/**
 * Passcode sign-in for the Instructor Control Room, offered only by the local dev
 * server with no database connected. Builds drop it, and connected or deployed
 * copies stay LMS-ADMIN only. It never makes the learner an admin.
 */
export function isLocalPasscodeLoginAvailable(): boolean {
  return (
    import.meta.env.DEV &&
    !isSupabaseConfigured &&
    !isAivalyticsProdDomain() &&
    ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  );
}

export function subscribeAuthSession(
  cb: (state: LmsAuthProfile) => void
): () => void {
  authListeners.add(cb);
  cb(currentAuthState);
  return () => {
    authListeners.delete(cb);
  };
}

/**
 * Short-lived token-handoff fallback for cross-origin preview environments
 * where the `.aivalytics.com` cookie cannot be shared. Immediately scrubs
 * tokens from the URL bar after establishing the Supabase session.
 */
async function tryTokenHandoffFromUrl(): Promise<Session | null> {
  if (typeof window === 'undefined' || !supabase) return null;

  const hashParams = new URLSearchParams(
    window.location.hash.startsWith('#') ? window.location.hash.slice(1) : ''
  );
  const queryParams = new URLSearchParams(window.location.search);

  const authCode = queryParams.get('code');
  const accessToken =
    hashParams.get('access_token') ||
    queryParams.get('access_token') ||
    queryParams.get('token_handoff');
  const refreshToken =
    hashParams.get('refresh_token') || queryParams.get('refresh_token') || '';

  const rawNext = queryParams.get('next') || queryParams.get('redirect');
  const safeNext =
    rawNext && rawNext.startsWith('/') && !rawNext.startsWith('//') && !rawNext.toLowerCase().startsWith('/auth/callback')
      ? rawNext
      : '/northstar';

  const scrubUrl = () => {
    ['access_token', 'refresh_token', 'token_handoff', 'token_type', 'expires_in', 'code', 'next', 'redirect'].forEach(
      (k) => {
        queryParams.delete(k);
        hashParams.delete(k);
      }
    );
    const basePath =
      window.location.pathname.toLowerCase() === '/auth/callback'
        ? safeNext
        : window.location.pathname;
    const cleanSearch = queryParams.toString();
    const cleanHash = hashParams.toString();
    const [targetPath, targetSearch = ''] = basePath.split('?');
    const mergedSearch = [targetSearch, cleanSearch].filter(Boolean).join('&');
    const cleanUrl = `${targetPath}${mergedSearch ? `?${mergedSearch}` : ''}${cleanHash ? `#${cleanHash}` : ''}`;
    window.history.replaceState({}, document.title, cleanUrl);
  };

  if (authCode) {
    scrubUrl();
    const { data, error } = await supabase.auth.exchangeCodeForSession(authCode);
    if (!error && data.session) return data.session;
    return null;
  }

  if (!accessToken) {
    if (window.location.pathname.toLowerCase() === '/auth/callback') {
      scrubUrl();
    }
    return null;
  }

  scrubUrl();

  if (refreshToken) {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (!error && data.session) return data.session;
  }

  return null;
}

/**
 * Resolve role (`ADMIN` -> instructor, everyone else -> learner) and cohort
 * from `public."User"`, matching P4's `id` first then `email` fallback.
 */
async function resolveUserRecord(authUser: AuthUser): Promise<LmsAuthProfile> {
  if (!supabase) {
    return { ...DEFAULT_LOCAL_STATE, status: 'local_fallback' };
  }

  const email = authUser.email?.toLowerCase().trim() || null;

  try {
    let { data: dbUser, error } = await supabase
      .from('User')
      .select('id, email, fullName, role, cohort, term')
      .eq('id', authUser.id)
      .maybeSingle();

    if ((!dbUser || error) && email) {
      const escapedEmail = email.replace(/[\\%_]/g, '\\$&');
      const byEmail = await supabase
        .from('User')
        .select('id, email, fullName, role, cohort, term')
        .ilike('email', escapedEmail)
        .maybeSingle();
      if (
        !byEmail.error &&
        byEmail.data &&
        typeof byEmail.data.email === 'string' &&
        byEmail.data.email.toLowerCase().trim() === email
      ) {
        dbUser = byEmail.data;
        error = null;
      }
    }

    if (error || !dbUser) {
      return {
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: error
          ? `Could not verify LMS User profile: ${error.message}`
          : 'No active AIvalytics LMS User record matched this session. Please sign in through the LMS.',
      };
    }

    const role: SimRole = dbUser.role === 'ADMIN' ? 'ADMIN' : 'learner';
    const cohort =
      (dbUser.cohort && dbUser.cohort.trim()) ||
      (dbUser.term && dbUser.term.trim()) ||
      null;
    if (!cohort && role !== 'ADMIN') {
      return {
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: 'No cohort assigned to your LMS profile yet. Contact your instructor.',
      };
    }

    const fullName =
      dbUser.fullName ||
      (authUser.user_metadata?.full_name as string | undefined) ||
      dbUser.email ||
      email ||
      'PM Learner';

    return {
      status: 'authenticated',
      userId: authUser.id,
      email: dbUser.email || email,
      fullName,
      role,
      cohort: cohort ?? (role === 'ADMIN' ? 'All Cohorts' : null),
      error: null,
    };
  } catch (err) {
    return {
      status: 'unauthenticated',
      userId: null,
      email: null,
      fullName: null,
      role: 'learner',
      cohort: null,
      error: err instanceof Error ? err.message : 'Failed to resolve LMS User profile.',
    };
  }
}

/**
 * Signs in with the learner's LMS email and password on hosts that cannot read
 * the shared LMS cookie. Creates a session separate from the LMS one; the
 * onAuthStateChange listener then verifies it and loads the LMS profile.
 * Returns an error message, or null on success.
 */
export async function signInWithLmsCredentials(
  email: string,
  password: string
): Promise<string | null> {
  if (!supabase || !usesDirectLmsLogin()) {
    return 'Please sign in through the AIvalytics LMS.';
  }
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (!error) return null;
    if (error.code === 'invalid_credentials') return 'Email or password is incorrect.';
    if (error.status === 429) return 'Too many attempts. Please wait a minute and try again.';
    return `Could not sign in: ${error.message}`;
  } catch {
    return 'Could not reach the sign-in service. Check your connection and try again.';
  }
}

export async function signOutLmsSession(): Promise<void> {
  resolvedUserId = null;
  if (supabase) {
    try {
      // A direct login is its own session, so leave the learner's LMS session alone
      await supabase.auth.signOut({ scope: usesDirectLmsLogin() ? 'local' : 'global' });
    } catch {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch {
        // Ignore cleanup errors
      }
    }
  }
  purgeLegacyLocalAuthTokens();
  clearLegacySimLocalStorage();
  setAuthState({
    status: isSupabaseConfigured || isAivalyticsProdDomain() ? 'unauthenticated' : 'local_fallback',
    userId: null,
    email: null,
    fullName: null,
    role: 'learner',
    cohort: null,
    error: usesDirectLmsLogin()
      ? 'You are signed out.'
      : 'Signed out. Please sign in through the AIvalytics LMS to continue.',
  });
}

async function verifyLiveSessionUser(): Promise<AuthUser | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    // The session cookie is shared with the LMS, so clearing it also signs the
    // user out there. Only do that when Supabase rejects the session itself,
    // not on network failures, rate limits or server errors.
    const sessionRejected =
      isAuthSessionMissingError(error) ||
      (isAuthApiError(error) && (error.status === 401 || error.status === 403));
    if (sessionRejected) {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch {
        // Ignore cleanup errors
      }
    }
    return null;
  }
  return data.user;
}

export async function initLmsSession(): Promise<LmsAuthProfile> {
  purgeLegacyLocalAuthTokens();

  if (!isSupabaseConfigured || !supabase) {
    if (isAivalyticsProdDomain()) {
      const prodUnauth: LmsAuthProfile = {
        ...DEFAULT_LOCAL_STATE,
        status: 'unauthenticated',
        error:
          'LMS Single Sign-On requires Supabase environment variables on aivalytics.com. Please sign in through the AIvalytics LMS.',
      };
      setAuthState(prodUnauth);
      return prodUnauth;
    }
    const localState: LmsAuthProfile = {
      ...DEFAULT_LOCAL_STATE,
      status: 'local_fallback',
    };
    setAuthState(localState);
    return localState;
  }

  // Only clear legacy offline localStorage when Supabase persistence is active
  clearLegacySimLocalStorage();

  if (inflightInit) {
    return inflightInit;
  }

  inflightInit = (async () => {
    if (!authSubscription) {
      const { data } = supabase.auth.onAuthStateChange((event, session) => {
        // INITIAL_SESSION is handled by the active initLmsSession call below;
        // TOKEN_REFRESHED keeps the same user profile without redundant DB reads.
        if (event === 'INITIAL_SESSION') return;
        if (!session?.user) {
          resolvedUserId = null;
          setAuthState({
            status: 'unauthenticated',
            userId: null,
            email: null,
            fullName: null,
            role: 'learner',
            cohort: null,
            error: null,
          });
          return;
        }
        if (event === 'TOKEN_REFRESHED' && resolvedUserId === session.user.id) {
          return;
        }
        if (resolvedUserId === null && currentAuthState.status === 'unauthenticated') {
          setAuthState({ ...currentAuthState, status: 'loading', error: null });
        }
        void verifyLiveSessionUser().catch(() => null).then((verified) => {
          if (!verified) {
            resolvedUserId = null;
            setAuthState({
              status: 'unauthenticated',
              userId: null,
              email: null,
              fullName: null,
              role: 'learner',
              cohort: null,
              error: 'Your LMS session could not be verified. Please sign in through the LMS.',
            });
            return;
          }
          void resolveUserRecord(verified).then((profile) => {
            resolvedUserId = profile.status === 'authenticated' ? verified.id : null;
            setAuthState(profile);
          });
        });
      });
      authSubscription = data.subscription;
    }

    if (currentAuthState.status === 'authenticated' && currentAuthState.userId) {
      return currentAuthState;
    }

    setAuthState({ ...currentAuthState, status: 'loading', error: null });

    let { data: sessionData } = await supabase.auth.getSession();
    let session = sessionData.session;

    // Ensure the live shared `.aivalytics.com` / `localhost` cookie takes precedence
    const cookieSnap = readLiveCookieSessionPayload();
    if (
      cookieSnap?.accessToken &&
      cookieSnap?.refreshToken &&
      (!session || session.user?.id !== cookieSnap.userId)
    ) {
      const swapped = await supabase.auth.setSession({
        access_token: cookieSnap.accessToken,
        refresh_token: cookieSnap.refreshToken,
      });
      if (!swapped.error && swapped.data.session) {
        session = swapped.data.session;
      }
    }

    if (!session) {
      session = await tryTokenHandoffFromUrl();
    }

    const verifiedUser = session ? await verifyLiveSessionUser() : null;

    if (!verifiedUser) {
      resolvedUserId = null;
      const unauth: LmsAuthProfile = {
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: SIGN_IN_PROMPT,
      };
      setAuthState(unauth);
      return unauth;
    }

    const profile = await resolveUserRecord(verifiedUser);
    resolvedUserId = profile.status === 'authenticated' ? verifiedUser.id : null;
    setAuthState(profile);
    return profile;
  })().finally(() => {
    inflightInit = null;
  });

  return inflightInit;
}

/**
 * Re-verifies the live LMS session and queries `public."User"` before allowing
 * entry to the Instructor Control Room so cached or downgraded sessions fail closed.
 */
export async function verifyAdminAccessNow(): Promise<boolean> {
  if (inflightInit) {
    try {
      await inflightInit;
    } catch {
      // Ignore init error and proceed to live check
    }
  }

  if (!isSupabaseConfigured || !supabase) {
    return false;
  }

  try {
    const cookieSnap = readLiveCookieSessionPayload();
    if (cookieSnap?.accessToken && cookieSnap?.refreshToken) {
      const { data: sessData } = await supabase.auth.getSession();
      if (!sessData.session || sessData.session.user?.id !== cookieSnap.userId) {
        await supabase.auth.setSession({
          access_token: cookieSnap.accessToken,
          refresh_token: cookieSnap.refreshToken,
        });
      }
    }

    const verifiedUser = await verifyLiveSessionUser();
    if (!verifiedUser) {
      resolvedUserId = null;
      setAuthState({
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: 'Instructor Control Room requires an active AIvalytics LMS ADMIN session.',
      });
      return false;
    }

    const profile = await resolveUserRecord(verifiedUser);
    resolvedUserId = profile.status === 'authenticated' ? verifiedUser.id : null;
    setAuthState(profile);
    return isAuthenticatedAdmin(profile);
  } catch {
    return false;
  }
}

/**
 * Re-check the shared `.aivalytics.com` Supabase cookie on tab focus / visibility
 * so LMS sign-out or account switches in another tab apply immediately.
 */
export async function syncCookieSessionOnFocus(): Promise<void> {
  if (!isSupabaseConfigured || !supabase || inflightInit) return;

  const cookieSnap = readLiveCookieSessionPayload();
  if (!cookieSnap?.accessToken && !hasFallbackSessionToken()) {
    if (resolvedUserId !== null || currentAuthState.status !== 'unauthenticated') {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch {
        // Ignore signOut cleanup errors
      }
      resolvedUserId = null;
      setAuthState({
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: 'Your LMS session ended. Please sign in through the AIvalytics LMS.',
      });
    }
    return;
  }

  if (
    cookieSnap?.accessToken &&
    cookieSnap?.refreshToken &&
    cookieSnap.userId &&
    cookieSnap.userId !== resolvedUserId
  ) {
    await supabase.auth.setSession({
      access_token: cookieSnap.accessToken,
      refresh_token: cookieSnap.refreshToken,
    });
  }

  const { data } = await supabase.auth.getSession();
  const sessionUser = data.session?.user ?? null;

  if (!sessionUser) {
    if (resolvedUserId !== null || currentAuthState.status !== 'unauthenticated') {
      resolvedUserId = null;
      setAuthState({
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: 'Your LMS session ended. Please sign in through the AIvalytics LMS.',
      });
    }
    return;
  }

  if (sessionUser.id !== resolvedUserId || currentAuthState.status !== 'authenticated') {
    const verifiedUser = await verifyLiveSessionUser();
    if (!verifiedUser) {
      resolvedUserId = null;
      setAuthState({
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: 'Your LMS session expired. Please sign in through the AIvalytics LMS.',
      });
      return;
    }
    const profile = await resolveUserRecord(verifiedUser);
    resolvedUserId = profile.status === 'authenticated' ? verifiedUser.id : null;
    setAuthState(profile);
  }
}
