import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PRIVATE_BUCKET, PUBLIC_BUCKET, safeFileName } from "@/lib/portfolio";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Manage portfolio" }, { name: "robots", content: "noindex" }] }),
  component: Admin,
});

const CATEGORIES = ["Matric certificate", "Training certificate", "IT certificate", "Qualification", "Other", "ID document"];

function Admin() {
  const qc = useQueryClient();
  const [msg, setMsg] = useState("");
  const docs = useQuery({
    queryKey: ["documents", "all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("documents").select("*").order("created_at");
      if (error) throw error;
      return data;
    },
  });
  async function open(path: string, priv: boolean) {
    const { data } = await supabase.storage.from(priv ? PRIVATE_BUCKET : PUBLIC_BUCKET).createSignedUrl(path, 300);
    if (data) window.open(data.signedUrl, "_blank");
  }
  async function upload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    const file = f.get("file");
    if (!(file instanceof File) || file.size === 0) return;
    if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type)) return setMsg("Only PDF, JPG or PNG files.");
    const category = String(f.get("category") ?? "Other");
    const priv = category === "ID document";
    const path = `${priv ? "id" : "certificates"}/${Date.now()}-${safeFileName(file.name)}`;
    const up = await supabase.storage.from(priv ? PRIVATE_BUCKET : PUBLIC_BUCKET).upload(path, file);
    if (up.error) return setMsg(up.error.message);
    const { error } = await supabase.from("documents").insert({ title: String(f.get("title") ?? file.name), category, file_path: path, file_type: file.type, is_private: priv });
    setMsg(error ? error.message : "Uploaded.");
    form.reset();
    void qc.invalidateQueries({ queryKey: ["documents"] });
  }
  async function remove(id: string, path: string, priv: boolean) {
    await supabase.storage.from(priv ? PRIVATE_BUCKET : PUBLIC_BUCKET).remove([path]);
    await supabase.from("documents").delete().eq("id", id);
    void qc.invalidateQueries({ queryKey: ["documents"] });
  }
  const input = "w-full rounded-md border border-input bg-background px-3 py-2";
  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">My documents</h1>
        <button type="button" className="text-sm text-primary" onClick={async () => { qc.clear(); await supabase.auth.signOut(); window.location.replace("/"); }}>Sign out</button>
      </div>
      <form onSubmit={upload} className="mt-6 grid gap-3 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
        <input name="title" required placeholder="Document title" aria-label="Document title" className={input} />
        <select name="category" aria-label="Category" className={input}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        <input name="file" type="file" required accept=".pdf,.jpg,.jpeg,.png" aria-label="File" className="sm:col-span-2" />
        <button className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground sm:col-span-2">Upload</button>
        <p className="text-sm text-muted-foreground sm:col-span-2">ID documents are stored privately and never shown to visitors. {msg}</p>
      </form>
      {docs.error ? <p className="mt-6 text-destructive">Only the site owner can manage documents.</p> : null}
      <ul className="mt-6 space-y-2">
        {(docs.data ?? []).map((d) => (
          <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border border-border bg-card p-4">
            <div className="min-w-0">
              <p className="truncate font-medium">{d.title}</p>
              <p className="text-sm text-muted-foreground">{d.category}{d.is_private ? " · Private" : " · Public"}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <button type="button" className="text-primary" onClick={() => open(d.file_path, d.is_private)}>Open</button>
              <button type="button" className="text-destructive" onClick={() => remove(d.id, d.file_path, d.is_private)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
