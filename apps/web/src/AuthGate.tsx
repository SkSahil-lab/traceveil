import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { authClient } from "./lib/auth-client";

type Org = { id: string; name: string; role: string };

export function AuthGate({ children }: { children: ReactNode }) {
  const { data: session, isPending } = authClient.useSession();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [org, setOrg] = useState<Org>();
  const userId = session?.user.id;

  useEffect(() => {
    setOrg(undefined);
    if (!userId) return;
    fetch("/api/orgs")
      .then((r) => (r.ok ? r.json() : []))
      .then((orgs: Org[]) => setOrg(orgs[0]))
      .catch(() => setError("Could not load your company."));
  }, [userId]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const result = await authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (result.error) setError(result.error.message ?? "Sign-in failed.");
    } catch {
      setError("Cannot reach the server.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    setError("");
    const result = await authClient.signOut();
    if (result.error) setError("Sign-out failed. You are still signed in.");
  }

  if (isPending) return <p role="status">Checking your session…</p>;

  if (!session) {
    return (
      <main style={{ maxWidth: 360, margin: "15vh auto", padding: 24 }}>
        <h1>Sign in to TRACEVEIL</h1>
        <form onSubmit={signIn} style={{ display: "grid", gap: 12 }}>
          <label htmlFor="email">Work email</label>
          <input id="email" name="email" type="email" className="form-input" autoComplete="email" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="form-input" autoComplete="current-password" required />
          <button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
          {error && <p role="alert">{error}</p>}
        </form>
      </main>
    );
  }

  return (
    <>
      <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", padding: 8 }}>
        <span>{session.user.email}{org && ` · ${org.name} (${org.role})`}</span>
        <button onClick={signOut}>Sign out</button>
        {error && <span role="alert">{error}</span>}
      </div>
      {children}
    </>
  );
}
