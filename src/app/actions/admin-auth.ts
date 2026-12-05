"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

/**
 * Check if authenticated user is authorized as admin
 * Strictly verifies office@primeratop.ro or authorized database admin
 */
export async function isAdminAuthorized(): Promise<boolean> {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return false;
    }

    const email = user.email?.toLowerCase();
    console.log(`[${new Date().toISOString()}] Admin check Email: ${email}`);

    // 🛡️ Single dedicated primary admin account
    if (email === 'office@primeratop.ro') {
      return true;
    }

    // Database check for active admin in admin_users table
    const { data: adminData } = await supabaseAdmin
      .from('admin_users')
      .select('id, is_active')
      .eq('email', email)
      .maybeSingle();

    if (adminData && adminData.is_active !== false) {
      return true;
    }

    return false;
  } catch (error: any) {
    if (error?.digest === 'DYNAMIC_SERVER_USAGE' || error?.message?.includes('Dynamic server usage')) {
      throw error;
    }
    console.error('Eroare autorizare admin:', error);
    return false;
  }
}

/**
 * Update password for office@primeratop.ro directly in Supabase Auth
 * Uses Supabase Admin API - industrial grade bcrypt/argon2 hashing, zero plain text
 */
export async function updateAdminPassword(newPassword: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Neautorizat.");
  
  if (!newPassword || newPassword.length < 6) {
    throw new Error("Parola trebuie să conțină cel puțin 6 caractere.");
  }

  const { data: usersData, error: listError } = await supabaseAdmin.auth.admin.listUsers();
  if (listError) throw new Error("Eroare listare utilizatori: " + listError.message);

  const adminUser = usersData.users.find(u => u.email?.toLowerCase() === 'office@primeratop.ro');
  
  if (!adminUser) {
    const { error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email: 'office@primeratop.ro',
      password: newPassword,
      email_confirm: true,
      user_metadata: { name: 'Administrator Primera' }
    });
    if (createErr) throw new Error(createErr.message);
  } else {
    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(adminUser.id, {
      password: newPassword,
      email_confirm: true
    });
    if (updateErr) throw new Error(updateErr.message);
  }

  // Update audit timestamp in admin_users table
  await supabaseAdmin
    .from('admin_users')
    .update({ updated_at: new Date().toISOString() })
    .eq('email', 'office@primeratop.ro');

  return { success: true };
}

export async function logoutAdmin() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

