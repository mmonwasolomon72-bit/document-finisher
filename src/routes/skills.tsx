import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-skills.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { skillsQuery } from "@/lib/portfolio";
import { SkillIcon } from "@/components/site/SkillIcon";

export const Route = createFileRoute("/skills")({
  head: () => pageHead("Skills", "Technical and professional IT skills of Mmonwa Solomon."),
  loader: ({ context }) => context.queryClient.ensureQueryData(skillsQuery),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(skillsQuery);
  return (
    <PageSection image={bg.url} eyebrow="My Skills" title="Technical skills">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((s) => (
          <GlassCard key={s.id} className="flex items-center gap-4">
            <SkillIcon name={s.icon} className="h-8 w-8 shrink-0 text-primary" />
            <span className="font-medium">{s.title}</span>
          </GlassCard>
        ))}
      </div>
    </PageSection>
  );
}
