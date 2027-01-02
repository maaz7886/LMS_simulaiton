import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Everything matching these prefixes is published in the browser bundle, so list
// only public values. Never add SUPABASE_, DATABASE_ or a bare NEXT_PUBLIC_.
const PUBLIC_ENV_PREFIXES = ['VITE_', 'NEXT_PUBLIC_SUPABASE_', 'NEXT_PUBLIC_LMS_'];

function isPrivilegedSupabaseKey(value: string): boolean {
  if (value.startsWith('sb_secret_')) return true;
  const payload = value.split('.')[1];
  if (!payload) return false;
  try {
    return JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role';
  } catch {
    return false;
  }
}

export default defineConfig(({ mode }) => {
  const publicEnv = loadEnv(mode, '.', PUBLIC_ENV_PREFIXES);
  for (const [name, value] of Object.entries(publicEnv)) {
    if (isPrivilegedSupabaseKey(value.trim())) {
      throw new Error(
        `${name} holds a Supabase service role/secret key, which would be public in the browser. Use the anon/publishable key.`
      );
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    envPrefix: PUBLIC_ENV_PREFIXES,
    server: {
      port: 5195,
      strictPort: true,
    },
  };
});
