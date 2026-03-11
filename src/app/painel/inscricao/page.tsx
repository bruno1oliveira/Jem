"use client";

import React, { useState, useEffect, useCallback, Suspense } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { TermAcceptanceModal } from "@/components/TermAcceptanceModal";
import { DeadlineBar } from "@/components/DeadlineBar";
import { EnrollmentStatusBadge } from "@/components/EnrollmentStatusBadge";
import { EtapaFundamentalI } from "@/components/EtapaFundamentalI";
import { EtapaFundamentalII } from "@/components/EtapaFundamentalII";
import { motion } from "framer-motion";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, Save, SendHorizontal, FileText, BookOpen } from "lucide-react";
import {
    supabase,
    getCurrentSchool,
    getEnrollmentConfig,
    getModalities,
    getOrCreateEnrollment,
    getEnrollmentModalities,
    toggleModality,
    submitEnrollment,
    acceptTerm,
} from "@/lib/supabase";
import type { Tables } from "@/lib/database.types";
import { PDFDownloadButton } from "@/components/PDFDownloadButton";

type Modality = Tables<"modalities">;
type EnrollmentModality = Tables<"enrollment_modalities">;

function InscricaoContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<"fundamental_i" | "fundamental_ii">("fundamental_i");
    const [showTerm, setShowTerm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [saving, setSaving] = useState(false);

    // Data
    const [school, setSchool] = useState<Tables<"schools"> | null>(null);
    const [config, setConfig] = useState<Tables<"enrollment_config"> | null>(null);
    const [modalities, setModalities] = useState<Modality[]>([]);
    const [enrollment, setEnrollment] = useState<Tables<"enrollments"> | null>(null);
    const [selectedGenders, setSelectedGenders] = useState<Set<string>>(new Set());

    // Load data
    useEffect(() => {
        async function load() {
            try {
                const schoolData = await getCurrentSchool();
                if (!schoolData) {
                    router.push("/login");
                    return;
                }
                setSchool(schoolData);

                const [configData, modalitiesData] = await Promise.all([
                    getEnrollmentConfig(),
                    getModalities(),
                ]);

                setConfig(configData);
                setModalities(modalitiesData);

                // Get or create enrollment
                const enrollmentData = await getOrCreateEnrollment(schoolData.id);
                setEnrollment(enrollmentData);

                // Load existing selections
                if (enrollmentData) {
                    const existingMods = await getEnrollmentModalities(enrollmentData.id);
                    const genderSet = new Set<string>();
                    existingMods.forEach((mod: EnrollmentModality) => {
                        // Key format: category:modalityId-gender
                        genderSet.add(`${mod.category}:${mod.modality_id}-${mod.gender}`);
                    });
                    setSelectedGenders(genderSet);
                }

                // Show term if needed
                if (searchParams.get("showTerm") === "true" && !schoolData.term_accepted) {
                    setShowTerm(true);
                }
            } catch (err) {
                console.error("Error loading data:", err);
            } finally {
                setLoading(false);
            }
        }
        load();
    }, [router, searchParams]);

    // Check if deadline expired
    const isExpired = config ? new Date(config.enrollment_end) < new Date() : false;
    const isSubmitted = enrollment?.status === "submitted";
    const isDisabled = isExpired || isSubmitted;

    // Handle modality toggle for Fundamental I
    const handleFundIToggle = useCallback(
        async (modalityId: string, gender: "male" | "female" | "pcd", selected: boolean) => {
            if (!enrollment || isDisabled) return;

            const key = `fundamental_i:${modalityId}-${gender}`;
            setSaving(true);

            const newSet = new Set(selectedGenders);
            if (selected) {
                newSet.add(key);
            } else {
                newSet.delete(key);
            }
            setSelectedGenders(newSet);

            await toggleModality(enrollment.id, "fundamental_i", modalityId, gender, selected);
            setSaving(false);
        },
        [enrollment, selectedGenders, isDisabled]
    );

    // Handle modality toggle for Fundamental II
    const handleFundIIToggle = useCallback(
        async (
            modalityId: string,
            gender: "male" | "female" | "pcd",
            selected: boolean,
            category: "pre_mirim" | "mirim"
        ) => {
            if (!enrollment || isDisabled) return;

            const key = `${category}:${modalityId}-${gender}`;
            setSaving(true);

            const newSet = new Set(selectedGenders);
            if (selected) {
                newSet.add(key);
            } else {
                newSet.delete(key);
            }
            setSelectedGenders(newSet);

            await toggleModality(enrollment.id, category, modalityId, gender, selected);
            setSaving(false);
        },
        [enrollment, selectedGenders, isDisabled]
    );

    // Get selected genders for a specific category
    function getGendersForCategory(category: string): Set<string> {
        const filtered = new Set<string>();
        selectedGenders.forEach((key) => {
            if (key.startsWith(`${category}:`)) {
                filtered.add(key.replace(`${category}:`, ""));
            }
        });
        return filtered;
    }

    // Handle term acceptance
    async function handleAcceptTerm() {
        if (!school) return;
        await acceptTerm(school.id);
        setSchool({ ...school, term_accepted: true });
        setShowTerm(false);

        // Check if contacts need updating
        if (!school.contact_updated) {
            router.push("/atualizar-cadastro");
        }
    }

    // Handle final submission
    async function handleSubmit() {
        if (!enrollment || isDisabled) return;

        const confirmed = window.confirm(
            "Tem certeza que deseja enviar a inscrição final? Após o envio, as seleções não poderão ser alteradas."
        );
        if (!confirmed) return;

        setSubmitting(true);
        await submitEnrollment(enrollment.id);
        setEnrollment({ ...enrollment, status: "submitted", submitted_at: new Date().toISOString() });
        setSubmitting(false);
    }

    // Count selections
    const totalSelections = selectedGenders.size;

    const selectedModsForPdf = Array.from(selectedGenders).map((key) => {
        // key format: "category:modalityId-gender"
        const [catPart, rest] = key.split(":");
        const [modId, genderPart] = rest.split("-");
        const modality = modalities.find(m => m.id === modId);
        return {
            category: catPart,
            modalityName: modality?.name || "Desconhecida",
            gender: genderPart
        };
    });

    if (loading) {
        return (
            <AdminLayout title="Inscrição" subtitle="Carregando...">
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
            </AdminLayout>
        );
    }

    const enrollmentStatus = isExpired ? "expired" : (enrollment?.status ?? "draft") as "draft" | "submitted" | "expired";

    return (
        <AdminLayout
            title="Inscrição JEM 2026"
            subtitle={school?.name ?? ""}
        >
            {/* Deadline Bar */}
            {config && (
                <div className="mb-6">
                    <DeadlineBar
                        enrollmentEnd={config.enrollment_end}
                        enrollmentStart={config.enrollment_start}
                    />
                </div>
            )}

            {/* Status + Actions Bar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <EnrollmentStatusBadge status={enrollmentStatus} />
                    {saving && (
                        <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Salvando...
                        </span>
                    )}
                    {totalSelections > 0 && (
                        <span className="text-xs text-slate-500 font-medium">
                            {totalSelections} {totalSelections === 1 ? "equipe selecionada" : "equipes selecionadas"}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {isSubmitted && enrollment && school ? (
                        <PDFDownloadButton
                            school={school}
                            enrollment={enrollment}
                            selectedModalities={selectedModsForPdf}
                        />
                    ) : (
                        <button
                            type="button"
                            disabled={isDisabled || submitting || totalSelections === 0}
                            onClick={handleSubmit}
                            className="bg-primary text-white font-bold py-2.5 px-5 rounded-jem hover:bg-emerald-700 transition-all flex items-center gap-2 text-sm shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    ENVIANDO...
                                </>
                            ) : (
                                <>
                                    <SendHorizontal className="w-4 h-4" />
                                    ENVIAR INSCRIÇÃO FINAL
                                </>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 bg-slate-100 p-1 rounded-jem mb-6">
                <button
                    type="button"
                    onClick={() => setActiveTab("fundamental_i")}
                    className={`flex-1 py-3 px-4 rounded-jem text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${activeTab === "fundamental_i"
                        ? "bg-white text-primary shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                        }`}
                >
                    <BookOpen className="w-4 h-4" />
                    Etapa A — Fundamental I
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab("fundamental_ii")}
                    className={`flex-1 py-3 px-4 rounded-jem text-sm font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${activeTab === "fundamental_ii"
                        ? "bg-white text-primary shadow-sm"
                        : "text-slate-500 hover:text-slate-700"
                        }`}
                >
                    <FileText className="w-4 h-4" />
                    Etapa B — Fundamental II
                </button>
            </div>

            {/* Content */}
            <motion.div
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-jem border border-slate-200 shadow-jem p-6"
            >
                {activeTab === "fundamental_i" ? (
                    <EtapaFundamentalI
                        modalities={modalities}
                        selectedGenders={getGendersForCategory("fundamental_i")}
                        onToggle={handleFundIToggle}
                        disabled={isDisabled}
                    />
                ) : (
                    <EtapaFundamentalII
                        modalities={modalities}
                        selectedGenders={
                            // Merge both pre_mirim and mirim selections
                            new Set([
                                ...Array.from(getGendersForCategory("pre_mirim")),
                                ...Array.from(getGendersForCategory("mirim")),
                            ])
                        }
                        onToggle={handleFundIIToggle}
                        disabled={isDisabled}
                    />
                )}
            </motion.div>

            {/* Submitted overlay info */}
            {isSubmitted && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-6 bg-emerald-50 border border-emerald-200 rounded-jem p-5 text-center"
                >
                    <p className="text-sm text-emerald-800 font-bold mb-1">
                        Inscrição enviada com sucesso!
                    </p>
                    <p className="text-xs text-emerald-600">
                        Enviada em {enrollment?.submitted_at ? new Date(enrollment.submitted_at).toLocaleString("pt-BR") : "—"}
                    </p>
                </motion.div>
            )}

            {/* Footer */}
            <footer className="mt-10 text-center">
                <p className="text-xs text-slate-400">
                    © 2026 JEM - Jogos Escolares Municipais de Caraguatatuba. Todos os direitos reservados.
                </p>
            </footer>

            {/* Term Modal */}
            <TermAcceptanceModal
                isOpen={showTerm}
                onAccept={handleAcceptTerm}
            />
        </AdminLayout>
    );
}

export default function InscricaoPage() {
    return (
        <Suspense
            fallback={
                <AdminLayout title="Inscrição" subtitle="Carregando...">
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    </div>
                </AdminLayout>
            }
        >
            <InscricaoContent />
        </Suspense>
    );
}
