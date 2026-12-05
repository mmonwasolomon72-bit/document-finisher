import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-projects.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { projectsQuery } from "@/lib/portfolio";


export const Route = createFileRoute("/projects")({
  head: () => pageHead("Projects", "Practical IT projects: cabling, troubleshooting, networking and support."),
  loader: ({ context }) => context.queryClient.ensureQueryData(projectsQuery),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(projectsQuery);
  return (
    <PageSection image={bg.url} eyebrow="My Projects" title="Practical projects">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <GlassCard key={p.id} className="p-0 overflow-hidden">
            {p.photo_url ? <img src={p.photo_url} alt={p.title} loading="lazy" className="h-44 w-full object-cover" /> : null}
            <div className="p-6">
              <h2 className="font-display text-xl font-semibold">{p.title}</h2>
              <p className="mt-2 text-muted-foreground">{p.description}</p>
              {p.challenge ? <p className="mt-3 text-sm"><span className="text-primary">Challenge: </span>{p.challenge}</p> : null}
              {p.solution ? <p className="mt-1 text-sm"><span className="text-primary">Solution: </span>{p.solution}</p> : null}
            </div>
          </GlassCard>
        ))}
      </div>
    </PageSection>
  );
}
