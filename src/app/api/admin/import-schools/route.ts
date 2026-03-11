import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { schools } = body;

        if (!Array.isArray(schools)) {
            return NextResponse.json({ error: "Invalid data format" }, { status: 400 });
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !supabaseServiceRoleKey) {
            return NextResponse.json({
                error: "Falta configurar a variável SUPABASE_SERVICE_ROLE_KEY no arquivo .env.local"
            }, { status: 500 });
        }

        // Create an admin client bypassing RLS, which also can create auth users
        const adminSupabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        });

        const results = {
            success: 0,
            failed: 0,
            errors: [] as { inep: string, name: string, error: string }[]
        };

        for (const school of schools) {
            const inep = school["Código INEP"];
            const name = school["Escola"];
            if (!inep || !name) continue;

            // Normalize email
            const email = `escola_${inep}@educacaocaraguatatuba.com.br`;
            const randomPassword = Math.random().toString(36).slice(-8) + "!"; // just a placeholder

            // 1. Create or ensure user in auth.users
            const { data: authData, error: authError } = await adminSupabase.auth.admin.createUser({
                email,
                password: randomPassword,
                email_confirm: true,
            });

            if (authError && !authError.message.includes("User already registered")) {
                results.failed++;
                results.errors.push({ inep, name, error: authError.message });
                continue;
            }

            // Get UID
            let uid = authData?.user?.id;
            if (!uid) {
                // Fetch existing user if already existed via admin API
                const { data: usersData, error: usersError } = await adminSupabase.auth.admin.listUsers();
                if (!usersError) {
                    const existingUser = usersData.users.find(u => u.email === email);
                    if (existingUser) {
                        uid = existingUser.id;
                    }
                }
            }

            if (!uid) {
                results.failed++;
                results.errors.push({ inep, name, error: "Cloud not retrieve UID after creation" });
                continue;
            }

            // 2. Insert into schools table
            const { error: insertError } = await adminSupabase.from("schools").upsert({
                inep_code: inep.toString(),
                name: name,
                email: email,
                auth_user_id: uid,
                is_admin: false,
                password_changed: false,
                term_accepted: false,
                contact_updated: false
            }, { onConflict: "inep_code" });

            if (insertError) {
                results.failed++;
                results.errors.push({ inep, name, error: insertError.message });
            } else {
                results.success++;
            }
        }

        return NextResponse.json(results);
    } catch (error) {
        console.error("Import error:", error);
        return NextResponse.json({ error: "Erro interno no servidor" }, { status: 500 });
    }
}
