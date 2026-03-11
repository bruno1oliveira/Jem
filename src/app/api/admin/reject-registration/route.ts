import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
    try {
        const { request_id, reason } = await request.json();

        if (!request_id) {
            return NextResponse.json({ error: "ID da solicitação é obrigatório." }, { status: 400 });
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const adminSupabase = createClient(supabaseUrl, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // Get admin user from auth header
        const authHeader = request.headers.get("authorization");
        let reviewedBy = null;
        if (authHeader) {
            const token = authHeader.replace("Bearer ", "");
            const { data: { user } } = await adminSupabase.auth.getUser(token);
            reviewedBy = user?.id || null;
        }

        // 1. Get request details for email
        const { data: regRequest, error: fetchError } = await adminSupabase
            .from("registration_requests")
            .select("*")
            .eq("id", request_id)
            .eq("status", "pending")
            .single();

        if (fetchError || !regRequest) {
            return NextResponse.json(
                { error: "Solicitação não encontrada ou não está mais pendente." },
                { status: 404 }
            );
        }

        const rejectionReason = reason || "Documentação insuficiente ou inválida.";

        // 2. Update status
        const { error } = await adminSupabase
            .from("registration_requests")
            .update({
                status: "rejected",
                rejection_reason: rejectionReason,
                reviewed_at: new Date().toISOString(),
                reviewed_by: reviewedBy,
            })
            .eq("id", request_id);

        if (error) {
            console.error("Reject error:", error);
            return NextResponse.json(
                { error: "Erro ao rejeitar solicitação." },
                { status: 500 }
            );
        }

        // 3. Send Rejection Email
        try {
            const { sendRejectionEmail } = await import("@/lib/email");
            await sendRejectionEmail({
                to: regRequest.manager_email,
                schoolName: regRequest.school_name,
                managerName: regRequest.manager_name,
                reason: rejectionReason,
            });
        } catch (emailError) {
            console.error("Erro ao enviar e-mail de rejeição:", emailError);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Reject registration error:", error);
        return NextResponse.json(
            { error: "Erro interno no servidor." },
            { status: 500 }
        );
    }
}
