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
        <div className="hidden sm:grid grid-cols-[2.2fr_1fr_1fr_1fr_1fr_160px] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
          <span>Organization</span>
          <span>Plan</span>
          <span>Seats</span>
          <span>Status</span>
          <span>Created</span>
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
              className="flex flex-col gap-2 sm:grid sm:grid-cols-[2.2fr_1fr_1fr_1fr_1fr_160px] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="shrink-0 h-10 w-10 rounded-full bg-slate-900 text-white text-sm font-medium flex items-center justify-center">
                  {getInitials(t.name)}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-400 sm:hidden">
                    {t.subscription_plan} · {t.seat_limit} seats
                  </p>
                </div>
              </div>
              <span className="hidden sm:block text-sm text-slate-600 capitalize">
                {t.subscription_plan}
              </span>
              <span className="hidden sm:flex items-center gap-1.5 text-sm text-slate-600">
                <Icon icon="lucide:users" width={14} className="text-slate-400" />
                {t.seat_limit}
              </span>
              <div>
                <StatusPill status={t.status} />
              </div>
              <span className="hidden sm:block text-sm text-slate-500 italic">
                {formatDate(t.created_at)}
              </span>
              <TenantStatusActions tenantId={t.id} status={t.status} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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
  const styles: Record<string, { pill: string; dot: string }> = {
    active: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
    suspended: { pill: "bg-amber-50 text-amber-700", dot: "bg-amber-500" },
    archived: { pill: "bg-slate-100 text-slate-500", dot: "bg-slate-400" },
  };
  const style = styles[status] ?? { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" };

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full capitalize ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}