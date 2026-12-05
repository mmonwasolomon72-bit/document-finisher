import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import bg from "@/assets/bg-contact.jpg.asset.json";
import { PageSection, GlassCard } from "@/components/site/PageSection";
import { pageHead } from "@/components/site/head";
import { profileQuery } from "@/lib/portfolio";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Contact", "Get in touch with Mmonwa Solomon."),
  loader: ({ context }) => context.queryClient.ensureQueryData(profileQuery),
  component: Contact,
});

function Contact() {
  const { data } = useSuspenseQuery(profileQuery);
  const [status, setStatus] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const form = e.currentTarget;
    const { error } = await supabase.from("contact_messages").insert({
      name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), message: String(f.get("message") ?? ""),
    });
    setStatus(error ? "Sorry, your message could not be sent." : "Thank you! Your message was sent.");
    if (!error) form.reset();
  }
  const input = "w-full rounded-md border border-input bg-background/60 px-3 py-2";
  return (
    <PageSection image={bg.url} eyebrow="Contact Me" title="Let's work together">
      <div className="grid gap-6 md:grid-cols-2">
        <GlassCard className="space-y-4">
          <p className="font-display text-xl font-semibold">{data.name}</p>
          <p className="flex items-center gap-3"><MapPin className="h-5 w-5 text-primary" />{data.location}</p>
          <a href={`mailto:${data.email}`} className="flex items-center gap-3 hover:text-primary"><Mail className="h-5 w-5 text-primary" />{data.email}</a>
          <a href={`tel:${data.phone}`} className="flex items-center gap-3 hover:text-primary"><Phone className="h-5 w-5 text-primary" />{data.phone}</a>
          <div className="flex gap-4 text-sm">
            {data.linkedin ? <a href={data.linkedin} target="_blank" rel="noreferrer" className="text-primary">LinkedIn</a> : null}
            {data.facebook ? <a href={data.facebook} target="_blank" rel="noreferrer" className="text-primary">Facebook</a> : null}
            {data.github ? <a href={data.github} target="_blank" rel="noreferrer" className="text-primary">GitHub</a> : null}
          </div>
        </GlassCard>
        <GlassCard>
          <form onSubmit={submit} className="space-y-3">
            <input name="name" required maxLength={200} placeholder="Your name" aria-label="Your name" className={input} />
            <input name="email" type="email" required maxLength={255} placeholder="Your email" aria-label="Your email" className={input} />
            <textarea name="message" required maxLength={5000} rows={5} placeholder="Your message" aria-label="Your message" className={input} />
            <button className="rounded-md bg-primary px-5 py-2 font-medium text-primary-foreground">Send message</button>
            {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
          </form>
        </GlassCard>
      </div>
    </PageSection>
  );
}
