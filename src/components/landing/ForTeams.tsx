import { Icon } from "@iconify/react";

function OrderedItem({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-4">
      <span className="text-base text-[var(--accent)] shrink-0 mt-1">
        {String(n).padStart(2, "0")}
      </span>
      <div>
        <p className="text-lg font-medium">{title}</p>
        <p className="text-base text-[var(--ink)]/60">
          {children}
        </p>
      </div>
    </li>
  );
}

export function ForTeams() {
  return (
    <section id="for-teams" className="border-t border-[var(--ink)]/10 bg-white">
      <div className="max-w-6xl mx-auto px-6 sm:px-8 py-24 grid lg:grid-cols-2 gap-16">
        <div>
          <h2 className="text-3xl md:text-4xl font-medium">
            Set up in the order that makes sense for your org
          </h2>
          <p className="mt-5 text-lg text-[var(--ink)]/70">
            Start from a framework built for your industry, trim it to what
            actually matters to you, then bring your team in.
          </p>

          <ol className="mt-10 space-y-6">
            <OrderedItem n={1} title="Pick a starting framework">
              Choose the industry template closest to how your org is
              structured.
            </OrderedItem>
            <OrderedItem n={2} title="Customize the skill library">
              Turn off what doesn&apos;t apply — every skill your team is assessed
              on is one you chose to keep.
            </OrderedItem>
            <OrderedItem n={3} title="Invite your team">
              Send invites one at a time or in bulk. People set their own
              password from the link.
            </OrderedItem>
          </ol>
        </div>

        <div className="rounded-xl border border-[var(--ink)]/10 p-7 bg-[var(--paper)]">
          <p className="text-lg font-medium text-[var(--ink)]/50 mb-7">
            Every skill is one of two kinds
          </p>
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <Icon icon="lucide:cpu" width={20} className="mt-0.5 text-[var(--accent)]" />
              <div>
                <p className="text-base font-medium">Technical</p>
                <p className="text-sm text-[var(--ink)]/60 mt-1">
                  Tools, languages, and practices specific to the work itself.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Icon icon="lucide:users" width={20} className="mt-0.5 text-[var(--accent)]" />
              <div>
                <p className="text-base font-medium">Behavioral</p>
                <p className="text-sm text-[var(--ink)]/60 mt-1">
                  How someone communicates, leads, and works with others.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}