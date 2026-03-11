import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

export async function POST(request: Request) {
    try {
        const { request_id } = await request.json();

        if (!request_id) {
            return NextResponse.json({ error: "ID da solicitação é obrigatório." }, { status: 400 });
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
        const adminSupabase = createClient(supabaseUrl, serviceKey, {
            auth: { autoRefreshToken: false, persistSession: false },
        });

        // 1. Get the registration request
        const { data: regRequest, error: fetchError } = await adminSupabase
            .from("registration_requests")
            .select("*")
            .eq("id", request_id)
            .eq("status", "pending")
            .single();

        if (fetchError || !regRequest) {
            return NextResponse.json(
                { error: "Solicitação não encontrada ou já processada." },
                { status: 404 }
            );
        }

        // 2. Check if user already exists in auth
        const email = regRequest.manager_email;
        let userId: string | null = null;

        // Try to create the user
        const { data: newUser, error: createError } = await adminSupabase.auth.admin.createUser({
            email,
            email_confirm: true,
            // No password - will be set via token
            password: crypto.randomBytes(32).toString("hex"),
        });

        if (createError) {
            if (createError.message.includes("User already registered")) {
                // Find existing user
                const { data: usersData } = await adminSupabase.auth.admin.listUsers();
                const existingUser = usersData?.users?.find((u) => u.email === email);
                if (existingUser) {
                    userId = existingUser.id;
                }
            } else {
                console.error("Create user error:", createError);
                return NextResponse.json(
                    { error: `Erro ao criar usuário: ${createError.message}` },
                    { status: 500 }
                );
            }
        } else {
            userId = newUser.user.id;
        }

        if (!userId) {
            return NextResponse.json(
                { error: "Não foi possível criar ou encontrar o usuário." },
                { status: 500 }
            );
        }

        // 3. Create or update school record
        const schoolEmail = `escola_${regRequest.inep_code}@educacaocaraguatatuba.com.br`;

        const { data: existingSchool } = await adminSupabase
            .from("schools")
            .select("id")
            .eq("inep_code", regRequest.inep_code)
            .single();

        let schoolId: string;

        if (existingSchool) {
            // Update existing school
            const { error: updateError } = await adminSupabase
                .from("schools")
                .update({
                    auth_user_id: userId,
                    email: schoolEmail,
                    password_changed: false,
                    term_accepted: false,
                    contact_updated: false,
                })
                .eq("id", existingSchool.id);

            if (updateError) {
                console.error("Update school error:", updateError);
                return NextResponse.json(
                    { error: `Erro ao atualizar escola: ${updateError.message}` },
                    { status: 500 }
                );
            }
            schoolId = existingSchool.id;
        } else {
            // Create new school
            const { data: newSchool, error: insertError } = await adminSupabase
                .from("schools")
                .insert({
                    inep_code: regRequest.inep_code,
                    name: regRequest.school_name,
                    email: schoolEmail,
                    auth_user_id: userId,
                    is_admin: false,
                    password_changed: false,
                    term_accepted: false,
                    contact_updated: false,
                })
                .select("id")
                .single();

            if (insertError || !newSchool) {
                console.error("Insert school error:", insertError);
                return NextResponse.json(
                    { error: `Erro ao criar escola: ${insertError?.message}` },
                    { status: 500 }
                );
            }
            schoolId = newSchool.id;
        }

        // 4. Generate recovery token (24h expiration)
        const rawToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
        const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

        const { error: tokenError } = await adminSupabase
            .from("recovery_tokens")
            .insert({
                token_hash: tokenHash,
                user_id: userId,
                school_id: schoolId,
                expires_at: expiresAt,
            });

        if (tokenError) {
            console.error("Token creation error:", tokenError);
            return NextResponse.json(
                { error: `Erro ao gerar token: ${tokenError.message}` },
                { status: 500 }
            );
        }

        // 5. Update registration request status
        // Get admin user from auth header
        const authHeader = request.headers.get("authorization");
        let reviewedBy = null;
        if (authHeader) {
            const token = authHeader.replace("Bearer ", "");
            const { data: { user } } = await adminSupabase.auth.getUser(token);
            reviewedBy = user?.id || null;
        }

        await adminSupabase
            .from("registration_requests")
            .update({
                status: "approved",
                reviewed_at: new Date().toISOString(),
                reviewed_by: reviewedBy,
            })
            .eq("id", request_id);

        // 6. Build activation link
        const baseUrl = process.env.NEXT_PUBLIC_APP_URL || request.headers.get("origin") || "http://localhost:3000";
        const activationLink = `${baseUrl}/definir-senha?token=${rawToken}`;

        // 7. Send Activation Email
        try {
            const { sendActivationEmail } = await import("@/lib/email");
            await sendActivationEmail({
                to: email,
                schoolName: regRequest.school_name,
                managerName: regRequest.manager_name,
                activationLink,
            });
        } catch (emailError) {
            console.error("Erro ao enviar e-mail de ativação:", emailError);
            // We proceed even if email fails, as the token was generated and can be copied from the UI
        }

        return NextResponse.json({
            success: true,
            activation_link: activationLink,
            manager_email: email,
            school_name: regRequest.school_name,
            raw_token: rawToken, // Only for sending email in the next step
        });
    } catch (error) {
        console.error("Approve registration error:", error);
        return NextResponse.json(
            { error: "Erro interno no servidor." },
            { status: 500 }
        );
    }
}
