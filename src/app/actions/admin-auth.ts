"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

function getPrimaryAdminEmail(): string {
  return (process.env.ADMIN_PRIMARY_EMAIL || "jdeweghe@wevino.be").trim().toLowerCase();
}

async function isEmailAuthorizedAdmin(rawEmail: string): Promise<boolean> {
  const email = rawEmail.trim().toLowerCase();

  const { data: adminData, error } = await supabaseAdmin
    .from('admin_users')
    .select('id, is_active')
    .eq('email', email)
    .maybeSingle();

  if (adminData) {
    return adminData.is_active !== false;
  }

  // Allow configured primary owner only during initial DB bootstrap before seeding admin_users
  if (!error && email === getPrimaryAdminEmail()) {
    const { count } = await supabaseAdmin
      .from('admin_users')
      .select('id', { count: 'exact', head: true });
    if ((count ?? 0) === 0) {
      return true;
    }
  }

  return false;
}

/**
 * Check if authenticated user is authorized as admin.
 * Strictly checks active record in Supabase `admin_users` table
 * (or verified primary bootstrap owner email from env).
 */
export async function isAdminAuthorized(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || !user.email) {
      return false;
    }

    return await isEmailAuthorizedAdmin(user.email);
  } catch (error: any) {
    if (error?.digest === 'DYNAMIC_SERVER_USAGE' || error?.message?.includes('Dynamic server usage')) {
      throw error;
    }
    console.error('Admin authorization error:', error);
    return false;
  }
}

/**
 * Authenticate an admin user via Supabase Auth and verify active admin privileges
 * before allowing navigation into /admin.
 */
export async function loginAdmin(
  email: string,
  password: string
): Promise<{ success?: boolean; error?: string }> {
  const { headers } = await import('next/headers');
  const { rateLimiters, getClientIpFromHeaders, checkRateLimit } = await import('@/lib/ratelimit');
  const headersList = await headers();
  const ip = getClientIpFromHeaders(headersList);
  const { allowed } = await checkRateLimit(rateLimiters.affiliateLogin, ip, 'adminLogin');
  if (!allowed) {
    return { error: "Too many login attempts. Please wait a few minutes before retrying." };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return { error: "Please enter both your email address and password." };
  }

  try {
    const supabase = await createClient();
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (authError) {
      if (authError.message.includes("Invalid login credentials")) {
        return { error: "Invalid email or password." };
      }
      return { error: authError.message };
    }

    if (!data?.session || !data.user?.email) {
      return { error: "Unable to establish an authenticated session." };
    }

    const authorized = await isEmailAuthorizedAdmin(data.user.email);
    if (!authorized) {
      await supabase.auth.signOut();
      return { error: "This account is not authorized for the WeVino Admin Console." };
    }

    return { success: true };
  } catch (error: any) {
    console.error("Admin login error:", error);
    return { error: error?.message || "Authentication error." };
  }
}

/**
 * Update password for the currently authenticated admin user in Supabase Auth.
 */
export async function updateAdminPassword(newPassword: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized.");

  if (!newPassword || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long.");
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email) {
    throw new Error("Session expired.");
  }

  const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
    password: newPassword,
    email_confirm: true
  });
  if (updateErr) throw new Error(updateErr.message);

  await supabaseAdmin
    .from('admin_users')
    .update({ updated_at: new Date().toISOString() })
    .eq('email', user.email.trim().toLowerCase());

  return { success: true };
}

export async function logoutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

