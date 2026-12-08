"use server";

import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthorized } from "./admin-auth";

export async function getAdminUsers() {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) {
    console.error("Error fetching admin users:", error);
    return [];
  }
  return data || [];
}

export async function addAdminUser(email: string, fullName: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("Invalid email address.");
  }

  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .insert({
      email: normalizedEmail,
      full_name: String(fullName || "").trim(),
      role: 'admin',
      is_active: true
    })
    .select()
    .single();

  if (error) {
    console.error("Error adding admin:", error);
    throw new Error(error.message);
  }
  return data;
}

export async function removeAdminUser(id: string) {
  const isAuth = await isAdminAuthorized();
  if (!isAuth) throw new Error("Unauthorized");

  const primaryAdmin = (process.env.ADMIN_PRIMARY_EMAIL || 'jdeweghe@wevino.be').trim().toLowerCase();

  // Safeguard: Do not allow deleting the master admin
  const { data: targetUser } = await supabaseAdmin
    .from('admin_users')
    .select('email, role')
    .eq('id', id)
    .maybeSingle();

  if (
    targetUser?.role === 'super_admin' ||
    targetUser?.email?.toLowerCase() === primaryAdmin
  ) {
    throw new Error(`Primary admin account ${primaryAdmin} cannot be deleted.`);
  }

  const { error } = await supabaseAdmin
    .from('admin_users')
    .delete()
    .eq('id', id);

  if (error) {
    console.error("Error removing admin:", error);
    throw new Error(error.message);
  }
  return true;
}
