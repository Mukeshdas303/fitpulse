"use client";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useActionState } from "react";
import { login, register, type AuthState } from "@/app/(auth)/actions";
import { Logo } from "./Logo";

function Field({ name, label, type = "text", auto }: { name: string; label: string; type?: string; auto: string }) {
  return (
    <label className="relative block">
      <input name={name} type={type} autoComplete={auto} required placeholder=" "
        className="peer w-full rounded-xl border border-white/10 bg-white/5 px-4 pb-2 pt-6 text-white outline-none transition focus:border-emerald-400 focus:shadow-[0_0_16px_#34d39955]" />
      <span className="pointer-events-none absolute left-4 top-2 text-xs text-zinc-400 transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-focus:top-2 peer-focus:text-xs">{label}</span>
    </label>
  );
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(mode === "login" ? login : register, { step: "form" });
  const otp = state.step === "otp";
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
      <Logo />
      <p className="heading flex flex-wrap justify-center gap-2 text-2xl font-bold">
        {"Your health. Your data. Your score.".split(" ").map((w, i) => (
          <motion.span key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>{w}</motion.span>
        ))}
      </p>
      <AnimatePresence mode="wait">
        <motion.form key={state.step} action={action} className="glass w-full max-w-sm space-y-3 rounded-2xl p-6"
          initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}>
          {otp ? (
            <>
              <p>Enter the code sent to {state.email}. Check your Spam folder too.</p>
              <Field name="code" label="Verification code" auto="one-time-code" />
            </>
          ) : (
            <>
              <Field name="username" label="User ID" auto="username" />
              {mode === "register" && <Field name="email" label="Email" type="email" auto="email" />}
              <Field name="password" label="Password" type="password" auto={mode === "login" ? "current-password" : "new-password"} />
            </>
          )}
          {state.error && <p role="alert" className="text-sm text-rose-400">{state.error}</p>}
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} disabled={pending}
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 font-bold text-black disabled:opacity-60">
            {pending ? "Please wait…" : otp ? "Verify" : mode === "login" ? "Sign in" : "Create account"}
          </motion.button>
          <p className="text-center text-sm">
            <Link className="underline" href={mode === "login" ? "/register" : "/login"}>
              {mode === "login" ? "New here? Register" : "Have an account? Sign in"}
            </Link>
          </p>
        </motion.form>
      </AnimatePresence>
    </main>
  );
}
