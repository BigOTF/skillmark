"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { defaultPathForRole } from "@/lib/auth/rbac";
import { getAppUser } from "@/lib/auth/get-app-user";

type ActionState = { error: string } | null;

export async function signIn(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "Invalid email or password." };
  }

  const appUser = await getAppUser();

  if (!appUser) {
    return { error: "Could not load your account. Contact support." };
  }

  redirect(defaultPathForRole(appUser.role));
}

export async function completeInviteSetup(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const fullName = formData.get("fullName") as string;
  const password = formData.get("password") as string;

  if (!fullName || !password) {
    return { error: "Name and password are required." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();

  const { error: authError } = await supabase.auth.updateUser({
    password,
    data: { full_name: fullName },
  });

  if (authError) {
    return { error: "Could not set up your account. Try the invite link again." };
  }

  const appUser = await getAppUser();

  if (!appUser) {
    return { error: "Account setup failed. Contact support." };
  }

  const { error: updateError } = await supabase
    .from("users")
    .update({ full_name: fullName, status: "active" })
    .eq("id", appUser.id);

  if (updateError) {
    return { error: "Account setup failed. Contact support." };
  }

  redirect(defaultPathForRole(appUser.role));
}