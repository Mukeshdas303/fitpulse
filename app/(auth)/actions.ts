"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminClient, userClient } from "@/lib/supabase/server";

export interface AuthState { step: "form" | "otp"; email?: string; error?: string }

const text = (f: FormData, key: string) => String(f.get(key) ?? "").trim();

async function findUser(username: string) {
  const admin = adminClient();
  const { data, error } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return (await admin.auth.admin.getUserById(data.id)).data.user;
}

export async function register(prev: AuthState, f: FormData): Promise<AuthState> {
  const supabase = await userClient();

  if (prev.step === "otp") {
    const { error } = await supabase.auth.verifyOtp({ email: prev.email!, token: text(f, "code"), type: "email" });
    if (error) return { ...prev, error: "That code is wrong or has expired." };
    redirect("/dashboard");
  }

  const username = text(f, "username").toLowerCase();
  const email = text(f, "email").toLowerCase();
  const password = String(f.get("password") ?? "");
  if (!/^[a-z0-9_]{3,20}$/.test(username)) return { step: "form", error: "User ID: 3-20 letters, numbers or _." };
  if (password.length < 8) return { step: "form", error: "Password needs at least 8 characters." };

  const taken = await findUser(username);
  // The same person may retry before verifying
  if (taken && (taken.email !== email || taken.email_confirmed_at)) return { step: "form", error: "That user ID is taken." };

  const { error } = await supabase.auth.signUp({ email, password, options: { data: { username } } });
  return error ? { step: "form", error: error.message } : { step: "otp", email };
}

export async function login(_prev: AuthState, f: FormData): Promise<AuthState> {
  const wrong: AuthState = { step: "form", error: "Wrong user ID or password, or email not verified." };
  const user = await findUser(text(f, "username").toLowerCase());
  if (!user?.email) return wrong;
  const supabase = await userClient();
  const { error } = await supabase.auth.signInWithPassword({ email: user.email, password: String(f.get("password") ?? "") });
  if (error) return wrong;
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await userClient();
  await supabase.auth.signOut();
  (await cookies()).delete("g_token");
  redirect("/login");
}
