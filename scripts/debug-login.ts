import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Missing env");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testLogin() {
    console.log("Tentando login com adaly@educacaocaraguatatuba.com.br / 12345678...");
    const { data, error } = await supabase.auth.signInWithPassword({
        email: "adaly@educacaocaraguatatuba.com.br",
        password: "12345678",
    });

    if (error) {
        console.error("ERRO COMPLETO:", JSON.stringify(error, null, 2));
        console.error("MENSAGEM:", error.message);
        console.error("STATUS:", error.status);
    } else {
        console.log("LOGIN BEM SUCEDIDO:", data.user?.id);
    }
}

testLogin();
