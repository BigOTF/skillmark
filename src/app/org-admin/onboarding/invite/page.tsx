import { createClient } from "@/lib/supabase/server";
import { getAppUser } from "@/lib/auth/get-app-user";
import { redirect } from "next/navigation";
import { InviteForm } from "./form";

export default async function InviteTeamPage() {
  const appUser = await getAppUser();
  if (!appUser?.tenantId) redirect("/login");

  const supabase = await createClient();

  const { data: managers } = await supabase
    .from("users")
    .select("id, email, full_name")
    .eq("tenant_id", appUser.tenantId)
    .eq("role", "manager");

  return (
    <div className="max-w-lg mx-auto px-4 sm:px-6 py-10">
      <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
        Step 3 of 3 — Setup
      </p>
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Invite your team</h1>
      <p className="text-base text-slate-500 mb-8">
        Invite people one at a time. You can invite more later from your
        dashboard.
      </p>

      <InviteForm managers={managers ?? []} />
    </div>
  );
}
