import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl!, supabaseAnonKey!);

async function createAdmin() {
    console.log("Criando Admin admin@educacaocaraguatatuba.com.br / 12345678");
    const { data, error } = await supabase.auth.signUp({
        email: "admin@educacaocaraguatatuba.com.br",
        password: "jemadmin!",
    });
    if (error) {
        if (error.message.includes("User already registered")) {
            console.log("Admin já existe. ID:");
            const { data: signIn } = await supabase.auth.signInWithPassword({
                email: "admin@educacaocaraguatatuba.com.br",
                password: "jemadmin!"
            });
            console.log(signIn.user?.id);
        } else {
            console.error("Erro no Auth:", error.message);
        }
    } else {
        console.log("Admin criado no Auth! ID:", data.user?.id);
    }
}
createAdmin();
