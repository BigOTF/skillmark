"use client";

import { useState, useTransition } from "react";
import { setMemberStatus } from "@/app/actions/team-members";

export function MemberStatusActions({
  userId,
  status,
}: {
  userId: string;
  status: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleUpdate(newStatus: "active" | "deactivated") {
    setError(null);
    startTransition(async () => {
      const result = await setMemberStatus(userId, newStatus);
      if (result?.error) setError(result.error);
    });
  }

  if (status === "invited") return null; // nothing to deactivate before they've even accepted

  return (
    <div className="flex items-center gap-2">
      {status === "active" && (
        <button
          onClick={() => handleUpdate("deactivated")}
          disabled={isPending}
          className="text-xs font-medium text-red-600 hover:text-red-700 disabled:opacity-40"
        >
          Deactivate
        </button>
      )}
      {status === "deactivated" && (
        <button
          onClick={() => handleUpdate("active")}
          disabled={isPending}
          className="text-xs font-medium text-emerald-700 hover:text-emerald-800 disabled:opacity-40"
        >
          Reactivate
        </button>
      )}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </div>
  );
}
