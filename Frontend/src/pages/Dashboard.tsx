import type { User } from "@supabase/supabase-js";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { createClient } from "../lib/client";
import { BACKEND_URL } from "../lib/config";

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

  useEffect(() => {
    if (!user) {
      return;
    }

    async function getExistingConversation() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Could not get session:", error.message);
        return;
      }

      const token = data.session?.access_token;
      if (!token) {
        return;
      }

      try {
        const response = await axios.get(`${BACKEND_URL}/conversations`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        console.log(response.data);
      } catch (error) {
        console.error("Could not get conversations:", error);
      }
    }

    void getExistingConversation();
  }, [user]);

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