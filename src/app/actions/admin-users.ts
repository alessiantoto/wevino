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

  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .insert({
      email,
      full_name: fullName,
      role: 'admin'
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

  // Safeguard: Do not allow deleting the master admin
  const { data: targetUser } = await supabaseAdmin
    .from('admin_users')
    .select('email')
    .eq('id', id)
    .maybeSingle();

  if (targetUser?.email?.toLowerCase() === 'office@primeratop.ro') {
    throw new Error("Contul principal office@primeratop.ro nu poate fi șters.");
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
