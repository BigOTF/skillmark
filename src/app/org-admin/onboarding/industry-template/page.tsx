import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { IndustryTemplateForm } from "./form";

export default async function IndustryTemplatePage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: tenant } = await supabase
    .from("tenants")
    .select("framework_version_id")
    .eq("id", appUser.tenantId)
    .single();

  const { data: templates } = await supabase
    .from("industry_templates")
    .select("id, name, description")
    .eq("framework_version_id", tenant?.framework_version_id ?? "");

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
        Step 1 of 3 — Setup
      </p>
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">
        Choose your starting skill library
      </h1>
      <p className="text-base text-slate-500 mb-8">
        This picks the skills your organization starts with. You can customize
        which ones you actually use on the next screen.
      </p>

      <IndustryTemplateForm templates={templates ?? []} />
    </div>
  );
}
