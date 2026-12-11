
import { createClient } from "../lib/client";
const supabase = createClient();

export default function Auth() {
    async function loginWithOAuth(provider: "github" | "google") {
        const { error } = await supabase.auth.signInWithOAuth({ provider });

        if (error) {
            alert("Error while signing in");
    }
    }

    async function loginWithEmail() {
        const email = window.prompt("Enter your email address")?.trim();
        if (!email) {
            return;
        }

        const { error } = await supabase.auth.signInWithOtp({ email });

        if (error) {
            alert("Error while signing in");
            return;
        }

        alert("Check your email for a sign-in link");
    }

    return (
        <div>
            <button onClick={loginWithEmail}>Login with Email</button>
            <button onClick={() => loginWithOAuth("google")}>Login with Google</button>
            <button onClick={() => loginWithOAuth("github")}>Login with GitHub</button>
        </div>
    );
}