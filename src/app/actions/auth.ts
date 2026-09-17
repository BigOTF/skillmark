"use server";

import { createClient } from "@/lib/supabase/server";
import { defaultPathForRole } from "@/lib/auth/rbac";
import { redirect } from "next/navigation";

export async function signIn(_prevState: unknown, formData: FormData) {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    return { error: "Incorrect email or password." };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("role, status")
    .eq("id", data.user.id)
    .single();

  if (!profile) {
    return { error: "Your account isn't fully set up yet. Contact your admin." };
  }

  if (profile.status === "deactivated") {
    await supabase.auth.signOut();
    return { error: "This account has been deactivated. Contact your admin." };
  }

  redirect(defaultPathForRole(profile.role));
}

// By the time this runs, /auth/confirm has already exchanged the invite
// token for a real session and written it to cookies — so getUser() here
// just works, no client-side session handling needed.
export async function completeInviteSetup(_prevState: unknown, formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "");

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "This invite link has expired. Ask your admin to resend it." };
  }

  const { error: pwError } = await supabase.auth.updateUser({ password });
  if (pwError) {
    return { error: pwError.message };
  }

  const { data: profile, error: profileError } = await supabase
    .from("users")
    .update({ full_name: fullName, status: "active" })
    .eq("id", user.id)
    .select("role")
    .single();

  if (profileError || !profile) {
    return { error: "Couldn't finish setting up your account. Try again." };
  }

  redirect(defaultPathForRole(profile.role));
}
