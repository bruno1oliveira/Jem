import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
    try {
        const { inep_code } = await request.json();

        if (!inep_code || inep_code.length !== 8) {
            return NextResponse.json(
                { error: "Código INEP deve conter 8 dígitos." },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const adminSupabase = createClient(supabaseUrl, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // 1. Check if school exists in the database
        const { data: school, error: schoolError } = await adminSupabase
            .from("schools")
            .select("id, name, inep_code, auth_user_id, password_changed")
            .eq("inep_code", inep_code)
            .single();

        if (schoolError || !school) {
            return NextResponse.json(
                { valid: false, reason: "not_found", message: "Código INEP não encontrado na base de escolas do município." },
                { status: 200 }
            );
        }

        // 2. Check if school already has an active account
        if (school.auth_user_id && school.password_changed) {
            return NextResponse.json(
                { valid: false, reason: "already_active", message: "Esta escola já possui cadastro ativo no sistema." },
                { status: 200 }
            );
        }

        // 3. Check for pending registration request
        const { data: pendingRequest } = await adminSupabase
            .from("registration_requests")
            .select("id, status")
            .eq("inep_code", inep_code)
            .eq("status", "pending")
            .single();

        if (pendingRequest) {
            return NextResponse.json(
                { valid: false, reason: "pending_request", message: "Já existe uma solicitação pendente para este código INEP. Aguarde a análise pela Secretaria de Esportes." },
                { status: 200 }
            );
        }

        // 4. All good
        return NextResponse.json({
            valid: true,
            school_name: school.name,
            inep_code: school.inep_code,
        });
    } catch (error) {
        console.error("Validate INEP error:", error);
        return NextResponse.json(
            { error: "Erro interno no servidor." },
            { status: 500 }
        );
    }
}
