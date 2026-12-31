"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Icons } from "@/components/icons";

export default function AuthClient() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [devCode, setDevCode] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetPw, setResetPw] = useState("");

  const call = async (payload: Record<string, unknown>) => {
    setBusy(true);
    const res = await fetch("/api/auth", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    }).then((r) => r.json()).catch(() => null);
    setBusy(false);
    return res;
  };

  return (
    <div className="card p-8 md:p-10">
      <div className="text-center mb-8">
        <Image src="/logo.png" alt="REHSA" width={120} height={36} className="mx-auto" style={{ height: 30, width: "auto" }} />
      </div>

      <div className="flex border-b border-mocha/10 mb-8" role="tablist">
        {(["login", "register"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`flex-1 py-3.5 text-[0.7rem] tracking-[0.24em] uppercase border-b-2 -mb-px transition-colors ${tab === t ? "text-mocha border-gold" : "text-mocha/55 border-transparent"}`}
            onClick={() => { setTab(t); setMsg(null); }}
          >
            {t === "login" ? "Sign In" : "Create Account"}
          </button>
        ))}
      </div>

      {tab === "login" ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const res = await call({ action: "login", email: fd.get("email"), password: fd.get("password") });
            if (res?.ok) window.location.href = "/account";
            else setMsg({ ok: false, text: res?.error ?? "Sign-in failed." });
          }}
        >
          <div className="field"><label htmlFor="li-email">Email</label><input id="li-email" name="email" type="email" required autoComplete="email" className="input" /></div>
          <div className="field"><label htmlFor="li-pass">Password</label><input id="li-pass" name="password" type="password" required autoComplete="current-password" className="input" /></div>
          <div className="flex items-center justify-between mb-5">
            <label className="check !text-[0.78rem]"><input type="checkbox" defaultChecked />Remember me</label>
            <button type="button" className="text-[0.72rem] tracking-[0.08em] uppercase text-mocha/60 hover:text-mocha" onClick={() => setForgotOpen(!forgotOpen)}>
              Forgot password?
            </button>
          </div>
          {forgotOpen && (
            <div className="card p-4 mb-5 bg-blush">
              <label className="field !mb-2"><span className="text-[0.66rem] font-medium tracking-[0.22em] uppercase text-mocha/70">Account email</span>
                <input className="input !py-2" type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} />
              </label>
              <button
                type="button" className="btn btn-sm mb-2"
                onClick={async () => {
                  const res = await call({ action: "forgot", email: forgotEmail });
                  if (res?.devCode) setDevCode(res.devCode); // shown in-app because no email provider is configured
                  setMsg({ ok: true, text: res?.sent ? "Reset code issued — see below." : "If that email has an account, a code has been issued." });
                }}
              >
                Send reset code
              </button>
              {devCode && (
                <>
                  <p className="text-[0.72rem] text-mocha/60 mb-2">Reset code (demo — normally emailed): <b className="font-mono">{devCode}</b></p>
                  <input className="input !py-2 mb-2" placeholder="Enter the 6-digit code" value={resetCode} onChange={(e) => setResetCode(e.target.value)} />
                  <input className="input !py-2 mb-2" type="password" placeholder="New password (min 8 chars)" value={resetPw} onChange={(e) => setResetPw(e.target.value)} />
                  <button
                    type="button" className="btn btn-sm btn-gold"
                    onClick={async () => {
                      const res = await call({ action: "reset", email: forgotEmail, code: resetCode, password: resetPw });
                      setMsg(res?.ok ? { ok: true, text: "Password updated — sign in with your new password." } : { ok: false, text: res?.error ?? "Reset failed." });
                      if (res?.ok) { setDevCode(""); setForgotOpen(false); }
                    }}
                  >
                    Set new password
                  </button>
                </>
              )}
            </div>
          )}
          <button className="btn btn-solid w-full justify-center" disabled={busy}>{busy ? "Signing in…" : "Sign In"}</button>
        </form>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const res = await call({ action: "register", name: fd.get("name"), email: fd.get("email"), password: fd.get("password") });
            if (res?.ok) window.location.href = "/account";
            else setMsg({ ok: false, text: res?.error ?? "Registration failed." });
          }}
        >
          <div className="field"><label htmlFor="rg-name">Full Name</label><input id="rg-name" name="name" required autoComplete="name" className="input" /></div>
          <div className="field"><label htmlFor="rg-email">Email</label><input id="rg-email" name="email" type="email" required autoComplete="email" className="input" /></div>
          <div className="field"><label htmlFor="rg-pass">Password <span className="opacity-55 lowercase tracking-normal normal-case font-light">(min 8 characters)</span></label><input id="rg-pass" name="password" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
          <button className="btn btn-solid w-full justify-center" disabled={busy}>{busy ? "Creating…" : "Create Account"}</button>
        </form>
      )}

      {msg && (
        <div className={`alert ${msg.ok ? "alert-ok" : "alert-warn"} mt-4 mb-0`} role="status">
          <span className="mt-0.5">{msg.ok ? <Icons.check /> : <Icons.sparkle />}</span>
          <span>{msg.text}</span>
        </div>
      )}

      <div className="flex items-center gap-4 my-6 text-mocha/55 text-[0.68rem] tracking-[0.2em] uppercase before:flex-1 before:h-px before:bg-mocha/10 after:flex-1 after:h-px after:bg-mocha/10">
        or
      </div>
      <Link href="/checkout" className="btn w-full justify-center">Continue as Guest</Link>
    </div>
  );
}
