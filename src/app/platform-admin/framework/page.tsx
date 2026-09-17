import { createClient } from "@/lib/supabase/server";
import { FrameworkForm } from "./form";

export default async function FrameworkPage() {
  const supabase = await createClient();

  const { data: skills } = await supabase
    .from("skills")
    .select("id, name, type, description, skill_categories(name)")
    .order("created_at", { ascending: false });

  const rows = (skills ?? []).map((s) => {
    const category = Array.isArray(s.skill_categories) ? s.skill_categories[0] : s.skill_categories;
    return { ...s, categoryName: category?.name ?? "Uncategorized" };
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-semibold text-slate-900 mb-1">Framework skills</h1>
      <p className="text-base text-slate-500 mb-8">
        The canonical skill library every tenant draws from.
      </p>

      <FrameworkForm />

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden mt-8">
        <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr] gap-4 px-5 py-3 bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wide">
          <span>Skill</span>
          <span>Category</span>
          <span>Type</span>
        </div>

        {!rows.length && (
          <p className="px-5 py-8 text-sm text-slate-500 text-center">
            No skills added yet — use the form above to add the first one.
          </p>
        )}

        <div className="divide-y divide-slate-100">
          {rows.map((s) => (
            <div
              key={s.id}
              className="flex flex-col gap-2 sm:grid sm:grid-cols-[2fr_1fr_1fr] sm:items-center px-5 py-4 hover:bg-slate-50/70 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{s.name}</p>
                  {s.description && (
                    <p className="text-xs text-slate-400 truncate">{s.description}</p>
                  )}
                </div>
              </div>
              <span className="text-sm text-slate-600">{s.categoryName}</span>
              <div>
                <TypePill type={s.type} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TypePill({ type }: { type: string }) {
  const styles: Record<string, { pill: string; dot: string }> = {
    technical: { pill: "bg-blue-50 text-blue-700", dot: "bg-blue-500" },
    behavioral: { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
  };
  const style = styles[type] ?? { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400" };

  return (
    <span
      className={`inline-flex items-center gap-1.5 w-fit text-xs font-medium px-3 py-1.5 rounded-full capitalize ${style.pill}`}
    >
      {type}
    </span>
  );
}