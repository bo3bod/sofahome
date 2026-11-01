import { createClient, type SupabaseClient } from "@supabase/supabase-js";

type AccountDependencies = {
  hasAdminRole: () => Promise<boolean>;
  getCurrentEmail: () => Promise<string | undefined>;
  verifyPassword: (email: string, password: string) => Promise<string | undefined>;
  updateEmail: (userId: string, email: string) => Promise<void>;
};

export async function changeOwnAdminEmail(
  userId: string,
  input: { email: string; currentPassword: string },
  deps: AccountDependencies,
) {
  const email = input.email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Adresse e-mail invalide");
  if (!input.currentPassword) throw new Error("Saisissez votre mot de passe actuel");
  if (!(await deps.hasAdminRole())) throw new Error("Accès refusé");
  const currentEmail = await deps.getCurrentEmail();
  if (!currentEmail) throw new Error("Session expirée. Reconnectez-vous");
  const verifiedId = await deps.verifyPassword(currentEmail, input.currentPassword);
  if (verifiedId !== userId) throw new Error("Mot de passe actuel incorrect");
  await deps.updateEmail(userId, email);
  return { email };
}

export function createPasswordVerifier() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Configuration du compte indisponible");
  const client: SupabaseClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
  return async (email: string, password: string) => {
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error || !data.user) return undefined;
    const id = data.user.id;
    await client.auth.signOut({ scope: "local" });
    return id;
  };
}