import { CheckCheck, GitPullRequestArrow, ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui/card";

const FEATURES = [
  {
    icon: GitPullRequestArrow,
    title: "Automated Commit Translation",
    description:
      "Pull commits from GitHub and turn cryptic messages like 'fix(jwt): race condition' into clear, executive-friendly progress updates.",
    highlight: "Save 2+ hours every week",
  },
  {
    icon: CheckCheck,
    title: "Frictionless Milestone Sign-Off",
    description:
      "Give clients one clean URL—no Jira accounts or Slack threads. They see real-time progress and click 'Approve Milestone' with timestamped proof.",
    highlight: "Get invoices paid faster",
  },
  {
    icon: ShieldAlert,
    title: "Built-In Scope-Creep Guard",
    description:
      "When a client asks for 'one tiny extra feature,' it automatically lands in the Out-of-Scope queue where you attach extra cost & timeline before coding.",
    highlight: "Stop doing unpaid extra work",
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="border-y border-zinc-200/80 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            Everything you need to look like a $500/hr agency
          </h2>
          <p className="mt-3 text-sm text-zinc-600 sm:text-base">
            Clients pay more—and trust you faster—when they can clearly see what you shipped.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="flex flex-col p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold text-zinc-950">
                  {feature.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600">
                  {feature.description}
                </p>
                <div className="mt-5 border-t border-zinc-100 pt-3 text-xs font-semibold text-indigo-600">
                  {feature.highlight}
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
