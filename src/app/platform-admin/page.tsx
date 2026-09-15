import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Icon } from "@iconify/react";
import TenantStatusActions from "./TenantStatusActions";

export default async function PlatformAdminHome() {
  const supabase = await createClient();
  const { data: tenants } = await supabase
    .from("tenants")
    .select("id, name, status, subscription_plan, seat_limit, created_at")
    .order("created_at", { ascending: false });

  const total = tenants?.length ?? 0;
  const active = tenants?.filter((t) => t.status === "active").length ?? 0;
  const suspended = tenants?.filter((t) => t.status === "suspended").length ?? 0;
  const totalSeats = tenants?.reduce((sum, t) => sum + (t.seat_limit ?? 0), 0) ?? 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Tenant Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage client organizations on the platform.
          </p>
        </div>
        <Link
          href="/platform-admin/new"
          className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-2.5 text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <Icon icon="lucide:plus" width={16} />
          New tenant
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
        <StatCard label="Total tenants" value={total} />
        <StatCard label="Active" value={active} accent="text-emerald-600" />
        <StatCard label="Suspended" value={suspended} accent="text-amber-600" />
        <StatCard label="Total seats" value={totalSeats} />
      </div>

      {/* Tenant list */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500 uppercase tracking-wide">
          <span>Organization</span>
          <span>Plan</span>
          <span>Seats</span>
          <span>Status</span>
          <span></span>
        </div>

        {!tenants?.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No tenants yet. Create one to send the first org admin their
            invite.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {tenants?.map((t) => (
            <div
              key={t.id}
              className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-center px-5 py-4"
            >
              <div>
                <p className="text-sm font-medium text-slate-900">{t.name}</p>
                <p className="text-xs text-slate-400 sm:hidden">
                  {t.subscription_plan} · {t.seat_limit} seats
                </p>
              </div>
              <span className="hidden sm:block text-sm text-slate-600 capitalize">
                {t.subscription_plan}
              </span>
              <span className="hidden sm:block text-sm text-slate-600">
                {t.seat_limit}
              </span>
              <div>
                <StatusPill status={t.status} />
              </div>
              <TenantStatusActions tenantId={t.id} status={t.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg px-4 py-4">
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className={`text-2xl font-semibold ${accent ?? "text-slate-900"}`}>
        {value}
      </p>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-700",
    suspended: "bg-amber-100 text-amber-700",
    archived: "bg-slate-100 text-slate-500",
  };
  return (
    <span
      className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
        styles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}