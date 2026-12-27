"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

export function Newsletter({ dark = false }: { dark?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setStatus("done");
      setMessage(data.message);
      setEmail("");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not subscribe");
    }
  }

  return (
    <div>
      <form onSubmit={submit} className={`flex items-center border-b ${dark ? "border-ivory/35" : "border-ink/35"}`}>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className={`w-full bg-transparent py-3 text-sm outline-none ${dark ? "placeholder:text-ivory/40" : "placeholder:text-ink/40"}`}
        />
        <button type="submit" disabled={status === "loading"} aria-label="Subscribe" className="p-2 transition-opacity hover:opacity-60 disabled:opacity-40">
          {status === "done" ? <Check size={17} /> : <ArrowRight size={17} />}
        </button>
      </form>
      {message && <p className={`mt-2 text-xs ${status === "error" ? "text-red-300" : dark ? "text-sky" : "text-sky-deep"}`}>{message}</p>}
    </div>
  );
}
