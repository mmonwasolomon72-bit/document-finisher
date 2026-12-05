import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-about.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { profileQuery } from "@/lib/portfolio";


export const Route = createFileRoute("/about")({
  head: () => pageHead("About Me", "About Mmonwa Solomon, an aspiring IT professional in Chloorkop, Gauteng."),
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(profileQuery);
  return (
    <PageSection image={bg.url} eyebrow="About Me" title="Who I am">
      <GlassCard className="max-w-3xl space-y-4 text-lg leading-relaxed">
        {data.about.split("\n\n").map((p) => <p key={p}>{p}</p>)}
      </GlassCard>
    </PageSection>
  );
}
