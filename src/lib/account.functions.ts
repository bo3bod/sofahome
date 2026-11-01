import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const updateAdminEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { email: string; currentPassword: string }) => {
    if (!input || typeof input.email !== "string" || typeof input.currentPassword !== "string") {
      throw new Error("Informations du compte invalides");
    }
    return { email: input.email, currentPassword: input.currentPassword };
  })
  .handler(async ({ data, context }) => {
    const { changeOwnAdminEmail, createPasswordVerifier } = await import("./account.server");
    return changeOwnAdminEmail(context.userId, data, {
      hasAdminRole: async () => {
        const { data: allowed, error } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
        return !error && allowed === true;
      },
      getCurrentEmail: async () => {
        const { data: user, error } = await context.supabase.auth.getUser();
        return error ? undefined : user.user?.email;
      },
      verifyPassword: async (email, password) => createPasswordVerifier()(email, password),
      updateEmail: async (userId, email) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.auth.admin.updateUserById(userId, { email, email_confirm: true });
        if (error) throw new Error("Impossible de modifier l'adresse e-mail. Vérifiez qu'elle n'est pas déjà utilisée.");
      },
    });
  });