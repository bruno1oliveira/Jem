import { createClient } from "@supabase/supabase-js";
import fs from "fs";

// Parse .env.local manually
const envFile = fs.readFileSync(".env.local", "utf-8");
envFile.split("\n").forEach(line => {
    const match = line.match(/^\s*(NEXT_PUBLIC_SUPABASE_URL|SUPABASE_SERVICE_ROLE_KEY)\s*=\s*(.*)\s*$/);
    if (match) {
        process.env[match[1]] = match[2].trim();
    }
});

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function setupAdmin() {
    const { data: users, error: listError } = await supabase.auth.admin.listUsers();
    
    if (listError) {
        console.error("Error listing users:", listError);
        return;
    }
    
    const adminUser = users.users.find(u => u.email === "admin@educacaocaraguatatuba.com.br");
    if (!adminUser) {
        console.error("Admin user not found in auth.users");
        return;
    }

    const { data: existingSchool } = await supabase
        .from("schools")
        .select()
        .eq("email", "admin@educacaocaraguatatuba.com.br")
        .single();
    
    if (!existingSchool) {
        const { error: insertError } = await supabase.from("schools").insert({
            inep_code: "00000000",
            name: "Administrador JEM",
            email: "admin@educacaocaraguatatuba.com.br",
            auth_user_id: adminUser.id,
            is_admin: true,
            status: "active",
            password_changed: true,
            term_accepted: true,
            contact_updated: true
        });
        if (insertError) console.error("Insert error:", insertError.message);
        else console.log("Admin school linked successfully to ID:", adminUser.id);
    } else {
        const { error: updateError } = await supabase.from("schools").update({
            auth_user_id: adminUser.id,
            is_admin: true,
            password_changed: true,
            term_accepted: true,
            contact_updated: true
        }).eq("id", existingSchool.id);
        
        if (updateError) console.error("Update error:", updateError.message);
        else console.log("Admin school re-linked successfully! ID:", adminUser.id);
    }
}

setupAdmin();
