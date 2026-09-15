"use client";

import { useState, useTransition } from "react";
import { updateTenantStatus } from "@/app/actions/platform-admin";

export default function TenantStatusActions({
  tenantId,
  status,
}: {
  tenantId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleUpdate(newStatus: "active" | "suspended" | "archived") {
    setError(null);
    startTransition(async () => {
      const result = await updateTenantStatus(tenantId, newStatus);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div className="flex items-center gap-2">
      {status !== "active" && status !== "archived" && (
        <button
          onClick={() => handleUpdate("active")}
          disabled={isPending}
          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 disabled:opacity-40"
        >
          Activate
        </button>
      )}
      {status === "active" && (
        <button
          onClick={() => handleUpdate("suspended")}
          disabled={isPending}
          className="text-xs font-medium text-amber-700 hover:text-amber-800 disabled:opacity-40"
        >
          Suspend
        </button>
      )}
      {status !== "archived" && (
        <button
          onClick={() => handleUpdate("archived")}
          disabled={isPending}
          className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-40"
        >
          Archive
        </button>
      )}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
