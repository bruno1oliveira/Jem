import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Auth helpers
export async function signInWithInep(inepCode: string, password: string) {
    // First, look up the school's email by INEP code
    const { data: school, error: lookupError } = await supabase
        .from("schools")
        .select("email")
        .eq("inep_code", inepCode)
        .single();

    if (lookupError || !school) {
        return { data: null, error: { message: "Código INEP não encontrado." } };
    }

    // Sign in with the school's email
    const { data, error } = await supabase.auth.signInWithPassword({
        email: school.email,
        password,
    });

    return { data, error };
}

export async function signOut() {
    return supabase.auth.signOut();
}

export async function getSession() {
    return supabase.auth.getSession();
}

export async function getCurrentSchool() {
    const {
        data: { session },
    } = await getSession();
    if (!session) return null;

    const { data } = await supabase
        .from("schools")
        .select("*")
        .eq("auth_user_id", session.user.id)
        .single();

    return data;
}

export async function updatePassword(newPassword: string) {
    return supabase.auth.updateUser({ password: newPassword });
}

export async function acceptTerm(schoolId: string) {
    return supabase
        .from("schools")
        .update({
            term_accepted: true,
            term_accepted_at: new Date().toISOString(),
        })
        .eq("id", schoolId);
}

export async function updateSchoolContacts(
    schoolId: string,
    contacts: {
        manager_name: string;
        manager_whatsapp: string;
        teacher_name: string;
        teacher_whatsapp: string;
    }
) {
    // Upsert contacts
    const { error: contactError } = await supabase
        .from("school_contacts")
        .upsert(
            { school_id: schoolId, ...contacts },
            { onConflict: "school_id" }
        );

    if (contactError) return { error: contactError };

    // Mark contact as updated
    return supabase
        .from("schools")
        .update({ contact_updated: true })
        .eq("id", schoolId);
}

export async function getEnrollmentConfig() {
    const { data } = await supabase
        .from("enrollment_config")
        .select("*")
        .eq("is_active", true)
        .single();

    return data;
}

export async function getModalities() {
    const { data } = await supabase
        .from("modalities")
        .select("*")
        .order("display_order");

    return data ?? [];
}

export async function getCategoryModalities(
    category: Database["public"]["Enums"]["teaching_category"]
) {
    const { data } = await supabase
        .from("category_modalities")
        .select("*, modalities(*)")
        .eq("category", category);

    return data ?? [];
}

export async function getOrCreateEnrollment(schoolId: string) {
    // Try to get existing enrollment
    const { data: existing } = await supabase
        .from("enrollments")
        .select("*")
        .eq("school_id", schoolId)
        .eq("edition_year", 2026)
        .single();

    if (existing) return existing;

    // Create new
    const { data } = await supabase
        .from("enrollments")
        .insert({ school_id: schoolId, edition_year: 2026 })
        .select()
        .single();

    return data;
}

export async function getEnrollmentModalities(enrollmentId: string) {
    const { data } = await supabase
        .from("enrollment_modalities")
        .select("*")
        .eq("enrollment_id", enrollmentId);

    return data ?? [];
}

export async function toggleModality(
    enrollmentId: string,
    category: Database["public"]["Enums"]["teaching_category"],
    modalityId: string,
    gender: Database["public"]["Enums"]["gender_option"],
    selected: boolean
) {
    if (selected) {
        return supabase.from("enrollment_modalities").insert({
            enrollment_id: enrollmentId,
            category,
            modality_id: modalityId,
            gender,
        });
    } else {
        return supabase
            .from("enrollment_modalities")
            .delete()
            .eq("enrollment_id", enrollmentId)
            .eq("category", category)
            .eq("modality_id", modalityId)
            .eq("gender", gender);
    }
}

export async function submitEnrollment(enrollmentId: string) {
    return supabase
        .from("enrollments")
        .update({
            status: "submitted",
            submitted_at: new Date().toISOString(),
        })
        .eq("id", enrollmentId);
}
