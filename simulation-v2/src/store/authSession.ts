import { Session, User as AuthUser } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { clearAllLegacySimStorage } from './simStorage';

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
  status: isSupabaseConfigured ? 'loading' : 'local_fallback',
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

  const accessToken =
    hashParams.get('access_token') ||
    queryParams.get('access_token') ||
    queryParams.get('token_handoff');
  const refreshToken =
    hashParams.get('refresh_token') || queryParams.get('refresh_token') || '';

  if (!accessToken) return null;

  ['access_token', 'refresh_token', 'token_handoff', 'token_type', 'expires_in'].forEach(
    (k) => {
      queryParams.delete(k);
      hashParams.delete(k);
    }
  );
  const cleanSearch = queryParams.toString();
  const cleanHash = hashParams.toString();
  const cleanUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${cleanHash ? `#${cleanHash}` : ''}`;
  window.history.replaceState({}, document.title, cleanUrl);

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
      const byEmail = await supabase
        .from('User')
        .select('id, email, fullName, role, cohort, term')
        .ilike('email', email)
        .maybeSingle();
      if (!byEmail.error && byEmail.data) {
        dbUser = byEmail.data;
        error = null;
      }
    }

    if (error) {
      return {
        status: 'authenticated',
        userId: authUser.id,
        email,
        fullName:
          (authUser.user_metadata?.full_name as string | undefined) ||
          email ||
          'Learner',
        role: 'learner',
        cohort: null,
        error: `Could not load User profile: ${error.message}`,
      };
    }

    const role: SimRole = dbUser?.role === 'ADMIN' ? 'ADMIN' : 'learner';
    const cohort =
      (dbUser?.cohort && dbUser.cohort.trim()) ||
      (dbUser?.term && dbUser.term.trim()) ||
      null;
    const fullName =
      dbUser?.fullName ||
      (authUser.user_metadata?.full_name as string | undefined) ||
      email ||
      'Learner';

    return {
      status: 'authenticated',
      userId: authUser.id,
      email: dbUser?.email || email,
      fullName,
      role,
      cohort,
      error: cohort
        ? null
        : 'No cohort assigned to your LMS profile yet. Contact your instructor.',
    };
  } catch (err) {
    return {
      status: 'authenticated',
      userId: authUser.id,
      email,
      fullName: email || 'Learner',
      role: 'learner',
      cohort: null,
      error: err instanceof Error ? err.message : 'Failed to resolve LMS User profile.',
    };
  }
}

export async function initLmsSession(): Promise<LmsAuthProfile> {
  // Always remove legacy simulation state from localStorage
  clearLegacySimLocalStorage();

  if (!isSupabaseConfigured || !supabase) {
    const localState: LmsAuthProfile = {
      ...DEFAULT_LOCAL_STATE,
      status: 'local_fallback',
    };
    setAuthState(localState);
    return localState;
  }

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
        resolvedUserId = session.user.id;
        void resolveUserRecord(session.user).then(setAuthState);
      });
      authSubscription = data.subscription;
    }

    if (currentAuthState.status === 'authenticated' && currentAuthState.userId) {
      return currentAuthState;
    }

    setAuthState({ ...currentAuthState, status: 'loading', error: null });

    const { data: sessionData } = await supabase.auth.getSession();
    let session = sessionData.session;

    if (!session) {
      session = await tryTokenHandoffFromUrl();
    }

    if (!session?.user) {
      resolvedUserId = null;
      const unauth: LmsAuthProfile = {
        status: 'unauthenticated',
        userId: null,
        email: null,
        fullName: null,
        role: 'learner',
        cohort: null,
        error: 'Please sign in through the AIvalytics LMS to launch the simulation.',
      };
      setAuthState(unauth);
      return unauth;
    }

    resolvedUserId = session.user.id;
    const profile = await resolveUserRecord(session.user);
    setAuthState(profile);
    return profile;
  })().finally(() => {
    inflightInit = null;
  });

  return inflightInit;
}

/**
 * Re-check the shared `.aivalytics.com` Supabase cookie on tab focus / visibility
 * without firing redundant DB queries when the user ID hasn't changed.
 */
export async function syncCookieSessionOnFocus(): Promise<void> {
  if (!isSupabaseConfigured || !supabase || inflightInit) return;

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
    resolvedUserId = sessionUser.id;
    const profile = await resolveUserRecord(sessionUser);
    setAuthState(profile);
  }
}
