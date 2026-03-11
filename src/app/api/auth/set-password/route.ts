import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

export async function POST(request: Request) {
    try {
        const { token, password } = await request.json();

        if (!token || !password) {
            return NextResponse.json(
                { error: "Token e senha são obrigatórios." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return NextResponse.json(
                { error: "A senha deve ter no mínimo 8 caracteres." },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const adminSupabase = createClient(supabaseUrl, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // Hash the incoming token to compare with stored hash
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

        // Find the token
        const { data: tokenRecord, error: tokenError } = await adminSupabase
            .from("recovery_tokens")
            .select("*")
            .eq("token_hash", tokenHash)
            .single();

        if (tokenError || !tokenRecord) {
            return NextResponse.json(
                { error: "Token inválido ou não encontrado." },
                { status: 404 }
            );
        }

        // Check if already used
        if (tokenRecord.used_at) {
            return NextResponse.json(
                { error: "Este link já foi utilizado. Solicite um novo acesso se necessário." },
                { status: 410 }
            );
        }

        // Check expiration
        if (new Date(tokenRecord.expires_at) < new Date()) {
            return NextResponse.json(
                { error: "Este link expirou. Solicite um novo acesso à Secretaria de Esportes." },
                { status: 410 }
            );
        }

        // Set the user's password via admin API
        const { error: updateError } = await adminSupabase.auth.admin.updateUserById(
            tokenRecord.user_id,
            { password }
        );

        if (updateError) {
            console.error("Update password error:", updateError);
            return NextResponse.json(
                { error: "Erro ao definir senha. Tente novamente." },
                { status: 500 }
            );
        }

        // Mark token as used
        await adminSupabase
            .from("recovery_tokens")
            .update({ used_at: new Date().toISOString() })
            .eq("id", tokenRecord.id);

        // Mark school password as changed
        await adminSupabase
            .from("schools")
            .update({ password_changed: true })
            .eq("id", tokenRecord.school_id);

        return NextResponse.json({
            success: true,
            message: "Senha definida com sucesso! Agora você pode fazer login com seu código INEP.",
        });
    } catch (error) {
        console.error("Set password error:", error);
        return NextResponse.json(
            { error: "Erro interno no servidor." },
            { status: 500 }
        );
    }
}
