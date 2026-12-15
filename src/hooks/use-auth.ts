import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    let version = 0;
    const load = async (u: User | null) => {
      if (!active) return;
      const current = ++version;
      setUser(u);
      setIsAdmin(false);
      if (u) {
        const { data } = await supabase.rpc("has_role", { _user_id: u.id, _role: "admin" });
        if (active && current === version) setIsAdmin(Boolean(data));
      } else setIsAdmin(false);
      if (active && current === version) setReady(true);
    };
    supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      // Auth callbacks run under the auth lock; defer queries until it is released.
      setTimeout(() => { if (active) void load(session?.user ?? null); }, 0);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, isAdmin, ready };
}
