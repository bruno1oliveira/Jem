"use client";

import React, { useState, useEffect } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { motion } from "framer-motion";
import { User, Phone, ArrowRight, Loader2, GraduationCap, BookOpen } from "lucide-react";
import { getCurrentSchool, updateSchoolContacts } from "@/lib/supabase";
import { useRouter } from "next/navigation";

function formatWhatsApp(value: string): string {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function unformatWhatsApp(value: string): string {
    return value.replace(/\D/g, "");
}

export default function AtualizarCadastroPage() {
    const [managerName, setManagerName] = useState("");
    const [managerWhatsApp, setManagerWhatsApp] = useState("");
    const [teacherName, setTeacherName] = useState("");
    const [teacherWhatsApp, setTeacherWhatsApp] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [schoolId, setSchoolId] = useState<string | null>(null);
    const [schoolName, setSchoolName] = useState("");
    const router = useRouter();

    useEffect(() => {
        async function loadSchool() {
            const school = await getCurrentSchool();
            if (school) {
                setSchoolId(school.id);
                setSchoolName(school.name);
            } else {
                router.replace("/login");
            }
        }
        loadSchool();
    }, []);

    const isValid =
        managerName.trim().length >= 3 &&
        unformatWhatsApp(managerWhatsApp).length === 11 &&
        teacherName.trim().length >= 3 &&
        unformatWhatsApp(teacherWhatsApp).length === 11;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!isValid || !schoolId) return;

        setLoading(true);
        setError("");

        const { error: updateError } = await updateSchoolContacts(schoolId, {
            manager_name: managerName.trim(),
            manager_whatsapp: unformatWhatsApp(managerWhatsApp),
            teacher_name: teacherName.trim(),
            teacher_whatsapp: unformatWhatsApp(teacherWhatsApp),
        });

        if (updateError) {
            setError("Erro ao salvar os dados. Tente novamente.");
            setLoading(false);
            return;
        }

        router.push("/painel/inscricao");
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <PublicNavbar />

            <div className="flex-1 flex items-center justify-center p-8">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="w-full max-w-lg"
                >
                    <div className="bg-white rounded-xl shadow-jem border border-slate-200 overflow-hidden">
                        {/* Header */}
                        <div className="bg-primary p-6 text-white text-center">
                            <h1 className="text-2xl font-display font-bold">Atualização Cadastral</h1>
                            <p className="text-emerald-200 text-sm mt-1">
                                {schoolName || "Carregando..."}
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="bg-amber-50 border border-amber-200 rounded-jem p-4">
                                <p className="text-xs text-amber-700 font-medium leading-relaxed">
                                    Preencha os dados de contato dos responsáveis. Esses dados são obrigatórios
                                    para prosseguir com as inscrições no JEM 2026.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-jem p-4">
                                    <p className="text-sm text-red-700 font-medium">{error}</p>
                                </div>
                            )}

                            {/* Gestor Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                    <GraduationCap className="w-4 h-4 text-primary" />
                                    <h3 className="font-display font-bold text-slate-900 text-sm">Gestor da Escola</h3>
                                </div>

                                <div>
                                    <label htmlFor="manager-name" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                        Nome Completo
                                    </label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                        <input
                                            id="manager-name"
                                            type="text"
                                            value={managerName}
                                            onChange={(e) => setManagerName(e.target.value)}
                                            placeholder="Nome do Gestor"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="manager-whatsapp" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                        WhatsApp do Gestor
                                    </label>
                                    <div className="relative group">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                        <input
                                            id="manager-whatsapp"
                                            type="tel"
                                            value={managerWhatsApp}
                                            onChange={(e) => setManagerWhatsApp(formatWhatsApp(e.target.value))}
                                            placeholder="(12) 99999-9999"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Professor Section */}
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                    <BookOpen className="w-4 h-4 text-primary" />
                                    <h3 className="font-display font-bold text-slate-900 text-sm">Professor Responsável</h3>
                                </div>

                                <div>
                                    <label htmlFor="teacher-name" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                        Nome Completo
                                    </label>
                                    <div className="relative group">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                        <input
                                            id="teacher-name"
                                            type="text"
                                            value={teacherName}
                                            onChange={(e) => setTeacherName(e.target.value)}
                                            placeholder="Nome do Professor"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="teacher-whatsapp" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                        WhatsApp do Professor
                                    </label>
                                    <div className="relative group">
                                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                        <input
                                            id="teacher-whatsapp"
                                            type="tel"
                                            value={teacherWhatsApp}
                                            onChange={(e) => setTeacherWhatsApp(formatWhatsApp(e.target.value))}
                                            placeholder="(12) 99999-9999"
                                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={!isValid || loading}
                                className="w-full bg-primary text-white font-bold py-3 px-6 rounded-jem hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 group shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        SALVANDO...
                                    </>
                                ) : (
                                    <>
                                        SALVAR E CONTINUAR
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>

            <footer className="border-t border-slate-200 py-4 px-6 text-center bg-white">
                <p className="text-xs text-slate-400">
                    © 2026 JEM - Jogos Esportivos Municipais • Secretaria de Esportes e Recreação de Caraguatatuba
                </p>
            </footer>
        </div>
    );
}
