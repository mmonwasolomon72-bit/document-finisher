import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const PUBLIC_BUCKET = "portfolio";
export const PRIVATE_BUCKET = "private-docs";

async function signMany(paths: string[]): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data, error } = await supabase.storage.from(PUBLIC_BUCKET).createSignedUrls(paths, 60 * 60 * 6);
  if (error) return {};
  const out: Record<string, string> = {};
  for (const item of data) {
    if (item.path && item.signedUrl) out[item.path] = item.signedUrl;
  }
  return out;
}

export const profileQuery = queryOptions({
  queryKey: ["profile"],
  queryFn: async () => {
    const { data, error } = await supabase.from("profile_info").select("*").eq("id", 1).single();
    if (error) throw error;
    return data;
  },
});

export const skillsQuery = queryOptions({
  queryKey: ["skills"],
  queryFn: async () => {
    const { data, error } = await supabase.from("skills").select("*").order("sort");
    if (error) throw error;
    return data;
  },
});

export const experiencesQuery = queryOptions({
  queryKey: ["experiences"],
  queryFn: async () => {
    const { data, error } = await supabase.from("experiences").select("*").order("sort");
    if (error) throw error;
    return data;
  },
});

export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: async () => {
    const { data, error } = await supabase.from("projects").select("*").order("sort");
    if (error) throw error;
    const urls = await signMany(data.flatMap((p) => (p.photo_path ? [p.photo_path] : [])));
    return data.map((p) => ({ ...p, photo_url: p.photo_path ? (urls[p.photo_path] ?? null) : null }));
  },
});

export const educationQuery = queryOptions({
  queryKey: ["education"],
  queryFn: async () => {
    const { data, error } = await supabase.from("education").select("*").order("sort");
    if (error) throw error;
    return data;
  },
});

/** Public documents only; private rows are never selected here. */
export const publicDocumentsQuery = queryOptions({
  queryKey: ["documents", "public"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("documents")
      .select("*")
      .eq("is_private", false)
      .order("created_at");
    if (error) throw error;
    const urls = await signMany(data.map((d) => d.file_path));
    return data.map((d) => ({ ...d, url: urls[d.file_path] ?? null }));
  },
});

export function safeFileName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
}
