import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createClient } from "../lib/client";
import { useNavigate } from "react-router";

const supabase = createClient();

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    async function getInfo() {
      const { data, error } = await supabase.auth.getUser();

      if (error) {
        console.error("Could not get user:", error.message);
        return;
      }

      setUser(data.user);
    }

    void getInfo();
  }, []);

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Could not sign out:", error.message);
      return;
    }

    setUser(null);
  }

  return (
    <div>
      {!user && (
        <button onClick={() => navigate("/auth")}>Sign in</button>
      )}

      {user && (
        <div>
          <p>{user.email}</p>
          <button onClick={handleLogout }>Logout</button>
        </div>
      )}
    </div>
  );
}