export function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl p-8">
        {eyebrow && (
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wide mb-2">
            {eyebrow}
          </p>
        )}
        <h1 className="text-xl font-semibold text-slate-900 mb-1">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mb-6">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
