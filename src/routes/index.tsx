import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import bg from "@/assets/bg-hero.jpg.asset.json";
import { PageSection } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { NAV } from "@/components/site/SiteNav";
import { profileQuery } from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  head: () => pageHead("Home", "Professional IT portfolio of Mmonwa Solomon, Chloorkop, Gauteng, South Africa."),
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  component: Index,
});

function Index() {
  const { data } = useSuspenseQuery(profileQuery);
  return (
    <PageSection image={bg.url} eyebrow={data.headline} title={data.name.toUpperCase()} intro={data.intro}>
      <div className="flex flex-wrap gap-3">
        {NAV.filter((n) => n.to !== "/").map((n) => (
          <Link key={n.to} to={n.to} className="rounded-md border border-primary/60 bg-glass px-5 py-3 font-medium transition hover:bg-primary hover:text-primary-foreground">
            {n.to === "/contact" ? "Contact Me" : n.to === "/skills" ? "My Skills" : n.to === "/experience" ? "My Experience" : n.to === "/projects" ? "My Projects" : n.label}
          </Link>
        ))}
      </div>
    </PageSection>
  );
}
