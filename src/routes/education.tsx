import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-education.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { educationQuery } from "@/lib/portfolio";


export const Route = createFileRoute("/education")({
  head: () => pageHead("Education", "Education and qualifications of Mmonwa Solomon."),
  loader: ({ context }) => context.queryClient.ensureQueryData(educationQuery),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(educationQuery);
  return (
    <PageSection image={bg.url} eyebrow="Education" title="Education and qualifications">
      <div className="grid gap-4">
        {data.map((e) => (
          <GlassCard key={e.id} className="space-y-2">
            <h2 className="font-display text-2xl font-semibold">{e.qualification}</h2>
            {e.school ? <p><span className="text-primary">School: </span>{e.school}</p> : null}
            {e.subjects ? <p><span className="text-primary">Subjects: </span>{e.subjects}</p> : null}
            {e.additional_training ? <p><span className="text-primary">Additional training: </span>{e.additional_training}</p> : null}
            {e.it_courses ? <p><span className="text-primary">IT courses: </span>{e.it_courses}</p> : null}
          </GlassCard>
        ))}
      </div>
    </PageSection>
  );
}
