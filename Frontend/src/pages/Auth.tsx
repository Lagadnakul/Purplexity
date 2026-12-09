
import { createClient } from "../lib/client";
const supabase = createClient();
 
export default function Auth() {

   async function login(provider: "github" | "email") {
        const { data, error } = await supabase.auth.signInWithOAuth ({
            provider: 'github'
        })

        if(error) {
            alert("Error while signing in");
        } else{
            alert("Signed in ")
        }

    }
    return <div>
        <button onClick={() => login("Email")}>Login with Email</button>
        <button>Login with Google</button>
        <button onClick={() => login("Github")}>Login with Github</button>
             </div>
}