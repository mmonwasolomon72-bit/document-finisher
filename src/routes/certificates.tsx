import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-certificates.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { publicDocumentsQuery } from "@/lib/portfolio";
import { FileText } from "lucide-react";

export const Route = createFileRoute("/certificates")({
  head: () => pageHead("Certificates", "Certificates and qualifications of Mmonwa Solomon."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicDocumentsQuery),
  component: Page,
});

function Page() {
  const { data } = useSuspenseQuery(publicDocumentsQuery);
  return (
    <PageSection image={bg.url} eyebrow="Certificates" title="Certificates and documents">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((d) => (
          <GlassCard key={d.id}>
            <FileText className="h-8 w-8 text-primary" />
            <h2 className="mt-3 font-display text-lg font-semibold">{d.title}</h2>
            <p className="text-sm text-muted-foreground">{d.category}</p>
            {d.url ? <a href={d.url} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">View document</a> : null}
          </GlassCard>
        ))}
      </div>
    </PageSection>
  );
}
