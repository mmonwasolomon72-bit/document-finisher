import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/components/site/head";

export const Route = createFileRoute("/auth")({
  head: () => pageHead("Owner sign in", "Sign in to manage the portfolio."),
  component: Auth,
});

function Auth() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [msg, setMsg] = useState("");
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? ""); const password = String(f.get("password") ?? "");
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return setMsg(error.message);
      navigate({ to: "/admin" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin + "/auth" } });
      setMsg(error ? error.message : "Check your email to confirm your account, then sign in.");
    }
  }
  const input = "w-full rounded-md border border-input bg-background px-3 py-2";
  return (
    <div className="mx-auto max-w-sm px-4 py-20">
      <h1 className="font-display text-3xl font-bold">{mode === "in" ? "Owner sign in" : "Create owner account"}</h1>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <input name="email" type="email" required placeholder="Email" aria-label="Email" className={input} />
        <input name="password" type="password" required minLength={8} placeholder="Password" aria-label="Password" className={input} />
        <button className="w-full rounded-md bg-primary py-2 font-medium text-primary-foreground">{mode === "in" ? "Sign in" : "Create account"}</button>
      </form>
      {msg ? <p className="mt-3 text-sm text-muted-foreground">{msg}</p> : null}
      <button type="button" className="mt-4 text-sm text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "First time? Create the owner account" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
