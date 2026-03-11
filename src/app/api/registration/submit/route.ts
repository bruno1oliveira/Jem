import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const inep_code = formData.get("inep_code") as string;
        const school_name = formData.get("school_name") as string;
        const manager_name = formData.get("manager_name") as string;
        const manager_email = formData.get("manager_email") as string;
        const manager_phone = formData.get("manager_phone") as string;
        const document_file = formData.get("document_file") as File | null;
        const term_file = formData.get("term_file") as File | null;

        // Validation
        if (!inep_code || !school_name || !manager_name || !manager_email) {
            return NextResponse.json(
                { error: "Campos obrigatórios não preenchidos." },
                { status: 400 }
            );
        }

        if (!document_file || !term_file) {
            return NextResponse.json(
                { error: "É necessário enviar o documento de identificação e o termo assinado." },
                { status: 400 }
            );
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const adminSupabase = createClient(supabaseUrl, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // Double-check: no pending request for this INEP
        const { data: existing } = await adminSupabase
            .from("registration_requests")
            .select("id")
            .eq("inep_code", inep_code)
            .eq("status", "pending")
            .single();

        if (existing) {
            return NextResponse.json(
                { error: "Já existe uma solicitação pendente para este código INEP." },
                { status: 409 }
            );
        }

        // Generate unique folder path
        const requestId = crypto.randomUUID();
        const folderPath = `${inep_code}/${requestId}`;

        // Upload document
        const docBuffer = Buffer.from(await document_file.arrayBuffer());
        const docExt = document_file.name.split(".").pop() || "pdf";
        const docPath = `${folderPath}/documento.${docExt}`;

        const { error: docUploadError } = await adminSupabase.storage
            .from("registration-documents")
            .upload(docPath, docBuffer, {
                contentType: document_file.type,
                upsert: false,
            });

        if (docUploadError) {
            console.error("Document upload error:", docUploadError);
            return NextResponse.json(
                { error: "Erro ao enviar documento. Tente novamente." },
                { status: 500 }
            );
        }

        // Upload term
        const termBuffer = Buffer.from(await term_file.arrayBuffer());
        const termExt = term_file.name.split(".").pop() || "pdf";
        const termPath = `${folderPath}/termo.${termExt}`;

        const { error: termUploadError } = await adminSupabase.storage
            .from("registration-documents")
            .upload(termPath, termBuffer, {
                contentType: term_file.type,
                upsert: false,
            });

        if (termUploadError) {
            console.error("Term upload error:", termUploadError);
            // Cleanup document already uploaded
            await adminSupabase.storage
                .from("registration-documents")
                .remove([docPath]);
            return NextResponse.json(
                { error: "Erro ao enviar termo. Tente novamente." },
                { status: 500 }
            );
        }

        // Get IP address
        const forwarded = request.headers.get("x-forwarded-for");
        const ip = forwarded?.split(",")[0]?.trim() || "0.0.0.0";

        // Insert registration request
        const { data: regRequest, error: insertError } = await adminSupabase
            .from("registration_requests")
            .insert({
                id: requestId,
                inep_code,
                school_name,
                manager_name,
                manager_email,
                manager_phone: manager_phone || null,
                document_path: docPath,
                term_path: termPath,
                status: "pending",
                ip_address: ip,
            })
            .select()
            .single();

        if (insertError) {
            console.error("Insert error:", insertError);
            // Cleanup uploads
            await adminSupabase.storage
                .from("registration-documents")
                .remove([docPath, termPath]);
            return NextResponse.json(
                { error: "Erro ao registrar solicitação. Tente novamente." },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: "Solicitação enviada com sucesso! Você receberá um e-mail quando sua conta for aprovada.",
            request_id: regRequest.id,
        });
    } catch (error) {
        console.error("Registration submit error:", error);
        return NextResponse.json(
            { error: "Erro interno no servidor." },
            { status: 500 }
        );
    }
}
