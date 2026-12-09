import {createClient} from "@/lib/supabase/client"
const supabase = createClient();

export default function Dashboard() {

    const [user, setUser] = useState<User | null>(null);
    
    useEffect(() =>{

        async function getInfo() {
            const {data,error} = await supabase.auth.getUser()
            setUser(data.user);
        }

    }, [])
    return <div>
        {user?.email}

    </div>
}