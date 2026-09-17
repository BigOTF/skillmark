"use server";

import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { assertRole } from "@/lib/auth/rbac";
import { revalidatePath } from "next/cache";

export async function addSkill(_prevState: unknown, formData: FormData) {
  const appUser = await getAppUser();
  if (!appUser) return { error: "Not signed in." };

  try {
    assertRole(appUser, ["platform_admin"]);
  } catch {
    return { error: "Only platform admins can edit the framework." };
  }

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const type = String(formData.get("type") ?? "technical") as "technical" | "behavioral";
  const categoryName = String(formData.get("category") ?? "").trim();

  if (!name) return { error: "Name is required." };

  const supabase = await createClient();

  const { data: framework } = await supabase
    .from("framework_versions")
    .select("id")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(1)
    .single();

  if (!framework) return { error: "No published framework version exists." };

  let categoryId: string | null = null;

  if (categoryName) {
    const { data: existingCategory } = await supabase
      .from("skill_categories")
      .select("id")
      .eq("framework_version_id", framework.id)
      .eq("name", categoryName)
      .maybeSingle();

    if (existingCategory) {
      categoryId = existingCategory.id;
    } else {
      const { data: newCategory, error: categoryError } = await supabase
        .from("skill_categories")
        .insert({ framework_version_id: framework.id, name: categoryName })
        .select("id")
        .single();
      if (categoryError) return { error: categoryError.message };
      categoryId = newCategory.id;
    }
  }

  const { error: skillError } = await supabase.from("skills").insert({
    framework_version_id: framework.id,
    category_id: categoryId,
    name,
    description,
    type,
  });

  if (skillError) return { error: skillError.message };

  revalidatePath("/platform-admin/framework");
  return { success: `Added "${name}" to the framework.` };
}
