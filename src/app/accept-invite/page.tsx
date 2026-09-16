"use client";

import { Suspense } from "react";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { completeInviteSetup } from "@/app/actions/auth";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Icon } from "@iconify/react";

function AcceptInviteForm() {
  const [state, formAction, pending] = useActionState(completeInviteSetup, null);
  const searchParams = useSearchParams();
  const linkError = searchParams.get("error") === "invalid_link";

  if (linkError) {
    return (
      <AuthLayout title="Invite link problem">
        <p className="text-sm text-red-700">
          This invite link is invalid or has expired.
        </p>
        <p className="text-sm text-slate-500 mt-2">
          Ask whoever invited you to generate a fresh link.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      eyebrow="You've been invited"
      title="Set up your account"
      subtitle="Add your name and choose a password to get started."
    >
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="fullName" className="block text-base font-medium text-slate-700 mb-1.5">
            Full name
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
        </div>
        <div>
          <label htmlFor="password" className="block text-base font-medium text-slate-700 mb-1.5">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
          <p className="text-xs text-slate-400 mt-1.5">At least 8 characters.</p>
        </div>

        {state?.error && (
          <div className="rounded-md bg-red-50 border border-red-100 px-3 py-2">
            <p className="text-sm text-red-700">{state.error}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 text-white px-4 py-3 text-base font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
        >
          {pending ? "Setting up…" : "Continue"}
          {!pending && <Icon icon="lucide:arrow-right" width={15} />}
        </button>
      </form>
    </AuthLayout>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense fallback={null}>
      <AcceptInviteForm />
    </Suspense>
  );
}