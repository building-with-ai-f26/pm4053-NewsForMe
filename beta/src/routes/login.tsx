import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DEMO_EMAIL, DEMO_PASSWORD } from "@/lib/demo";
import { supabase } from "@/lib/supabase";
import { MagicLinkForm } from "@/components/magic-link-form";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in | NewsForMe" },
      { name: "description", content: "Sign in to NewsForMe with a link sent to your email." },
      { property: "og:title", content: "Sign in | NewsForMe" },
      { property: "og:description", content: "Sign in to NewsForMe with a link sent to your email." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Login,
});

function Login() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl font-semibold">Sign in</h1>
      <p className="mt-3 text-muted-foreground">
        No password needed. We will email you a code to sign in.
      </p>
      <div className="mt-8">
        <MagicLinkForm cta="Send code" />
      </div>
      <DemoLogin />
    </div>
  );
}

function DemoLogin() {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function go() {
    setBusy(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: DEMO_EMAIL, password: DEMO_PASSWORD });
    setBusy(false);
    if (error) setError("The demo is not available right now. Please try again later.");
    else navigate({ to: "/" });
  }
  return (
    <div className="mt-10 border-t border-border pt-8">
      <h2 className="text-lg font-semibold">Just looking?</h2>
      <p className="mt-1 text-sm text-muted-foreground">See a sample PhD scholar's brief. No email needed.</p>
      <Button variant="outline" className="mt-4 w-full" onClick={go} disabled={busy}>
        {busy ? "Opening demo..." : "Try the PhD scholar demo"}
      </Button>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
