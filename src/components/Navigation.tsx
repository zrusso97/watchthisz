"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { createClient } from "@/lib/supabase/client";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();

    // Get initial session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUserEmail(user?.email ?? null);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-[#1e1e2e] bg-[#0a0a0f]/80 backdrop-blur-md">
      <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl font-black tracking-widest text-white font-bebas">
            WATCH<span className="text-[#8b5cf6]">THIS</span>Z
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            href="/"
            className={clsx(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              pathname === "/"
                ? "text-white bg-[#8b5cf6]/20 border border-[#8b5cf6]/40"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
            )}
          >
            Search
          </Link>
          <Link
            href="/library"
            className={clsx(
              "px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200",
              pathname === "/library"
                ? "text-white bg-[#8b5cf6]/20 border border-[#8b5cf6]/40"
                : "text-zinc-400 hover:text-white hover:bg-white/5"
            )}
          >
            Library
          </Link>

          {userEmail && (
            <>
              <span className="hidden sm:block text-zinc-600 text-xs ml-2 max-w-[140px] truncate">
                {userEmail}
              </span>
              <button
                onClick={handleSignOut}
                className="ml-1 px-3 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all duration-200"
                title="Sign out"
              >
                Sign out
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
