import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { SettingsForm } from "./form";

export default async function OrgSettingsPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();
  const { data: tenant } = await supabase
    .from("tenants")
    .select("name, logo_url")
    .eq("id", appUser.tenantId)
    .single();

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Organization settings</h1>
      <p className="text-base text-slate-500 mb-6">Update your organization&apos;s name and logo.</p>

      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <SettingsForm currentName={tenant?.name ?? ""} currentLogoUrl={tenant?.logo_url ?? ""} />
      </div>
    </div>
  );
}