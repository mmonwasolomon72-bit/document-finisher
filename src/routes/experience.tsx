import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-experience.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { experiencesQuery } from "@/lib/portfolio";


export const Route = createFileRoute("/experience")({
  head: () => pageHead("Experience", "Workplace experience and practical IT activities."),
  loader: ({ context }) => context.queryClient.ensureQueryData(experiencesQuery),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(experiencesQuery);
  return (
    <PageSection image={bg.url} eyebrow="My Experience" title="Experience and practical activities">
      <div className="grid gap-4 md:grid-cols-2">
        {data.map((e) => (
          <GlassCard key={e.id}>
            <h2 className="font-display text-xl font-semibold text-primary">{e.title}</h2>
            <p className="mt-2 text-muted-foreground">{e.description}</p>
          </GlassCard>
        ))}
      </div>
    </PageSection>
  );
}
