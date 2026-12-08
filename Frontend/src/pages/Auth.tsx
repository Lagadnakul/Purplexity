export default function Auth() {

    function login() {

    }
    return <div>
        <button onClick={() => login("Email")}>Login with Email</button>
        <button>Login with Google</button>
        <button onClick={() => login("Github")}>Login with Github</button>
             </div>
}