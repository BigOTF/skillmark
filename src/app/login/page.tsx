"use client";

import { useActionState } from "react";
import { signIn } from "@/app/actions/auth";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Icon } from "@iconify/react";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(signIn, null);

  return (
    <AuthLayout
      eyebrow="Skills Assessment Platform"
      title="Sign in"
      subtitle="Pick up your assessments, review your team, or manage your org."
    >
      <form action={formAction} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-base font-medium text-slate-700 mb-1.5">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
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
            className="w-full rounded-md border border-slate-300 px-3 py-2 font-medium text-sm text-slate-900 outline-none focus:ring-[0.5px] focus:ring-slate-900 focus:border-slate-900"
          />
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
          {pending ? "Signing in…" : "Sign in"}
          {!pending && <Icon icon="lucide:arrow-right" width={15} />}
        </button>
      </form>
    </AuthLayout>
  );
}
