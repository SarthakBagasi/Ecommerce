"use client";

import { Suspense, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter, useSearchParams } from "next/navigation";

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0A0A0A]" />}>
      <LoginContent />
    </Suspense>
  );
}

function LoginContent() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const rawNext = searchParams.get("next") ?? "/account";
  const nextPath = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/account";

  const handleAuth = async (type: "login" | "signup") => {
    setLoading(true);
    setError(null);
    
    try {
      if (type === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(nextPath);
        router.refresh();
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
          },
        });
        if (error) throw error;
        // Proceeding directly since email confirmation is disabled
        router.push(nextPath);
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Failed to initialize Google Sign In. Ensure provider is enabled.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center p-6 text-[#F5F5F7] pt-24">
      <div className="bg-[#0B0C10] w-full max-w-md p-8 rounded border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
        {/* Subtle top edge glow */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#007AFF]/50 to-transparent"></div>

        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold uppercase tracking-[0.2em] mb-2 font-mono">
            Portal Access
          </h1>
          <p className="text-sm text-neutral-500 font-mono tracking-wider">
            SYSTEM IDENTIFICATION REQUIRED
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded text-sm mb-6 font-mono text-center">
            {error}
          </div>
        )}

        <form className="space-y-5 flex flex-col" onSubmit={(e) => { e.preventDefault(); handleAuth("login"); }}>
          <div>
            <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-[#007AFF] transition-colors font-mono"
              placeholder="operator@kinetic.io"
              required
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-neutral-400 mb-2 font-mono">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-[#007AFF] transition-colors font-mono tracking-widest"
              placeholder="••••••••"
              required
            />
          </div>

          <div className="pt-2 flex flex-col space-y-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-[#007AFF] hover:bg-blue-600 text-white font-bold uppercase tracking-widest text-xs rounded transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(0,122,255,0.2)] hover:shadow-[0_0_30px_rgba(0,122,255,0.4)]"
            >
              {loading ? "Authenticating..." : "Sign In"}
            </button>

            <button
              type="button"
              onClick={() => handleAuth("signup")}
              disabled={loading}
              className="w-full py-4 bg-transparent border border-white/10 hover:border-white/30 hover:bg-white/5 text-white font-bold uppercase tracking-widest text-xs rounded transition-all duration-300 disabled:opacity-50"
            >
              Initialize Account
            </button>
          </div>
        </form>

        <div className="my-8 flex items-center">
          <div className="flex-1 border-t border-white/10"></div>
          <span className="px-4 text-xs font-mono text-neutral-500 uppercase tracking-widest">Or</span>
          <div className="flex-1 border-t border-white/10"></div>
        </div>

        <button
          onClick={signInWithGoogle}
          className="w-full flex items-center justify-center space-x-3 py-4 bg-white text-black hover:bg-gray-200 font-bold uppercase tracking-widest text-xs rounded transition-all duration-300"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          <span>Sign In With Google</span>
        </button>
      </div>
    </div>
  );
}
