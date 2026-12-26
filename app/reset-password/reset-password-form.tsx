"use client";

import { useEffect, useState } from "react";
import { Check, Circle, Eye, EyeOff, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const RULES = [
  { label: "At least 8 characters", met: (p: string) => p.length >= 8 },
  { label: "One capital letter", met: (p: string) => /[A-Z]/.test(p) },
  { label: "One number", met: (p: string) => /[0-9]/.test(p) },
];

type Step = "checking" | "form" | "saving" | "done" | "expired" | "unavailable";

async function post(body: { code: string; password?: string }) {
  try {
    const res = await fetch("/api/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return (await res.json()) as { email?: string; problem?: string };
  } catch {
    return { problem: "unavailable" };
  }
}

export default function ResetPasswordForm({ code }: { code: string }) {
  const [step, setStep] = useState<Step>(code ? "checking" : "expired");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");

  // Find out about an old link before asking for a password.
  useEffect(() => {
    if (!code) return;
    let current = true;
    post({ code }).then(({ email, problem }) => {
      if (!current) return;
      if (email) {
        setEmail(email);
        setStep("form");
      } else setStep(problem === "expired" ? "expired" : "unavailable");
    });
    return () => {
      current = false;
    };
  }, [code]);

  const strong = RULES.every((rule) => rule.met(password));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!strong || step === "saving") return;
    setError("");
    setStep("saving");
    const { email, problem } = await post({ code, password });
    if (email) setStep("done");
    else if (problem === "expired") setStep("expired");
    else {
      setStep("form");
      setError(
        problem === "weak_password"
          ? "This password is too easy to guess. Try another one."
          : "We couldn't save it. Check your connection and try again."
      );
    }
  };

  if (step === "checking") {
    return (
      <p role="status" className="flex items-center gap-3 text-gray-600">
        <Loader2 size={20} className="animate-spin text-primary" />
        Checking your link…
      </p>
    );
  }

  if (step === "done" || step === "expired" || step === "unavailable") {
    const [title, text] = {
      done: ["Your password is changed", "Open the GoShats app and sign in with your new password."],
      expired: [
        "This link no longer works",
        "Reset links work once, for one hour. Open the GoShats app, tap Forgot password and we'll send you a new one.",
      ],
      unavailable: [
        "We couldn't check your link",
        "Something went wrong on our side. Wait a moment, then reload this page.",
      ],
    }[step];
    return (
      <div role="status">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">{title}</h1>
        <p className="mt-3 text-base leading-7 text-gray-600">{text}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <h1 className="text-3xl font-bold tracking-tight text-gray-900">Choose a new password</h1>
      <p className="mt-3 text-base leading-7 text-gray-600 break-words">For {email}</p>

      {/* Lets password managers save it under the right account. */}
      <input type="email" autoComplete="username" value={email} readOnly hidden />

      <label htmlFor="password" className="mt-8 block text-sm font-medium text-gray-700 mb-2">
        New password
      </label>
      <div className="relative">
        <input
          id="password"
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-describedby="password-rules"
          className="w-full rounded-xl border border-gray-300 bg-white pl-4 pr-14 py-3.5 text-base text-gray-900 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-1 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center rounded-lg text-gray-500 hover:text-gray-900"
        >
          {visible ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>

      <ul id="password-rules" className="mt-4 space-y-2">
        {RULES.map(({ label, met }) => {
          const ok = met(password);
          return (
            <li
              key={label}
              className={cn("flex items-center gap-2 text-sm", ok ? "text-primary" : "text-gray-600")}
            >
              {ok ? <Check size={16} /> : <Circle size={16} />}
              {label}
              <span className="sr-only">{ok ? "(done)" : "(missing)"}</span>
            </li>
          );
        })}
      </ul>

      {error && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!strong || step === "saving"}
        className="mt-8 w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-dark disabled:bg-gray-200 disabled:text-gray-500"
      >
        {step === "saving" && <Loader2 size={18} className="animate-spin" />}
        {step === "saving" ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}
