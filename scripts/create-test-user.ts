import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error("Missing environment variables.");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createTestSchool() {
    console.log("Criando usuário de auth para adaly@educacaocaraguatatuba.com.br...");

    // 1. Sign Up the user
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email: "adaly@educacaocaraguatatuba.com.br",
        password: "12345678",
    });

    if (authError) {
        if (authError.message.includes("User already registered")) {
            console.log("O usuário já existe na tabela auth.users. Fazendo login...");
            const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                email: "adaly@educacaocaraguatatuba.com.br",
                password: "12345678",
            });
            if (signInError) {
                console.error("Erro ao fazer login:", signInError.message);
                return;
            }
            return linkUser(signInData.user?.id);
        }
        console.error("Erro no cadastro Auth:", authError.message);
        return;
    }

    console.log("Usuário criado com sucesso no Auth! ID:", authData.user?.id);

    if (authData.user?.identities && authData.user.identities.length === 0) {
        console.log("⚠ AVISO: A conta foi criada, mas a confirmação de e-mail ainda deve estar ativa no Supabase (Confirm email). Você precisará confirmar no email ou desativar a opção no dashboard.");
    }

    await linkUser(authData.user?.id);
}

// Emulate output parsing
async function linkUser(userId: string | undefined) {
    if (!userId) return;
    console.log(`\n\n[INSTRUÇÃO MCP] Para vincular a escola, execute este SQL via MCP:\nUPDATE schools SET auth_user_id = '${userId}' WHERE inep_code = '35123456';`);
}

createTestSchool();
