"use client";

import React, { useState } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { motion } from "framer-motion";
import { Hash, Lock, ArrowRight, Trophy, Users, Medal, AlertCircle, Loader2 } from "lucide-react";
import { signInWithInep } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const [inepCode, setInepCode] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (inepCode.length !== 8) {
            setError("O Código INEP deve conter 8 dígitos.");
            setLoading(false);
            return;
        }

        const { data, error: authError } = await signInWithInep(inepCode, password);

        if (authError || !data?.session) {
            setError(
                typeof authError === "object" && authError !== null && "message" in authError
                    ? (authError as { message: string }).message
                    : "Credenciais inválidas. Verifique seu Código INEP e senha."
            );
            setLoading(false);
            return;
        }

        // Check school status for first-access flow
        const { supabase } = await import("@/lib/supabase");
        const { data: school } = await supabase
            .from("schools")
            .select("password_changed, term_accepted, contact_updated, is_admin")
            .eq("auth_user_id", data.session.user.id)
            .single();

        if (school) {
            if (school.is_admin) {
                // Ignore the password_changed checks for the default admin, or you can keep them if you want
                // For admins let's take them straight to the main Dashboard (/) which is now properly protected
                router.push("/");
            } else if (!school.password_changed) {
                router.push("/primeiro-acesso");
            } else if (!school.term_accepted) {
                router.push("/painel/inscricao?showTerm=true");
            } else if (!school.contact_updated) {
                router.push("/atualizar-cadastro");
            } else {
                router.push("/painel/inscricao");
            }
        } else {
            router.push("/painel/inscricao");
        }
    }

    function handleInepChange(value: string) {
        const cleaned = value.replace(/\D/g, "").slice(0, 8);
        setInepCode(cleaned);
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <PublicNavbar />

            <div className="flex-1 flex">
                {/* Left Panel - Hero */}
                <div className="hidden lg:flex w-1/2 bg-primary relative overflow-hidden flex-col justify-center items-center p-16">
                    <div className="relative z-10 max-w-md text-center">
                        <motion.div
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ duration: 0.6, type: "spring" }}
                            className="w-24 h-24 bg-accent rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-xl transform rotate-6"
                        >
                            <Trophy className="w-12 h-12 text-primary" />
                        </motion.div>

                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-5xl font-display font-bold text-white mb-4"
                        >
                            JEM 2026
                        </motion.h1>
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="text-lg text-emerald-100 font-medium mb-2"
                        >
                            Caraguatatuba
                        </motion.p>
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.4 }}
                            className="text-emerald-200/80 text-sm"
                        >
                            Portal Governamental de Inscrições Esportivas
                        </motion.p>

                        <motion.div
                            initial={{ y: 30, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.6 }}
                            className="mt-12 grid grid-cols-3 gap-4"
                        >
                            {[
                                { icon: Trophy, label: "18 Modalidades", value: "Ativas" },
                                { icon: Users, label: "1.280 Atletas", value: "Inscritos" },
                                { icon: Medal, label: "42 Escolas", value: "Cadastradas" },
                            ].map((stat, i) => (
                                <div key={i} className="bg-white/10 backdrop-blur-sm rounded-jem p-3 border border-white/10">
                                    <stat.icon className="w-5 h-5 text-accent mx-auto mb-1" />
                                    <p className="text-xs font-bold text-white">{stat.label}</p>
                                    <p className="text-[10px] text-emerald-200">{stat.value}</p>
                                </div>
                            ))}
                        </motion.div>
                    </div>

                    {/* Background decorative elements */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/20 rounded-full -mr-48 -mt-48 blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-700/30 rounded-full -ml-40 -mb-40 blur-3xl" />
                    <div className="absolute top-1/3 left-1/4 w-6 h-6 bg-accent/30 rounded-full animate-pulse" />
                    <div className="absolute top-2/3 right-1/4 w-4 h-4 bg-accent/20 rounded-full animate-pulse delay-700" />
                </div>

                {/* Right Panel - Form */}
                <div className="flex-1 flex items-center justify-center p-8 lg:p-16">
                    <motion.div
                        initial={{ x: 30, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="w-full max-w-md"
                    >
                        <div className="lg:hidden flex items-center gap-2 mb-8">
                            <div className="w-8 h-8 bg-primary rounded-jem flex items-center justify-center">
                                <span className="font-display font-bold text-white text-sm">J</span>
                            </div>
                            <span className="font-display font-bold text-lg text-slate-900">JEM 2026</span>
                        </div>

                        <h2 className="text-3xl font-display font-bold text-slate-900 mb-2">Acesse o Sistema</h2>
                        <p className="text-slate-500 text-sm mb-8">
                            Entre com o Código INEP da sua escola e a senha fornecida pela Secretaria de Esportes.
                        </p>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mb-6 flex items-center gap-3 bg-red-50 border border-red-200 rounded-jem p-4"
                            >
                                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                                <p className="text-sm text-red-700 font-medium">{error}</p>
                            </motion.div>
                        )}

                        <form className="space-y-5" onSubmit={handleLogin}>
                            <div>
                                <label htmlFor="inep-code" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Código INEP
                                </label>
                                <div className="relative group">
                                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        id="inep-code"
                                        type="text"
                                        inputMode="numeric"
                                        value={inepCode}
                                        onChange={(e) => handleInepChange(e.target.value)}
                                        placeholder="12345678"
                                        maxLength={8}
                                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm font-mono tracking-widest"
                                    />
                                </div>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    O código INEP possui 8 dígitos numéricos
                                </p>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Senha
                                </label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        id="password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="checkbox" className="w-4 h-4 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer" />
                                    <span className="text-xs text-slate-500 font-medium">Lembrar de mim</span>
                                </label>
                                <a href="#" className="text-xs font-bold text-primary hover:text-emerald-700 transition-colors">
                                    Esqueceu a senha?
                                </a>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || inepCode.length !== 8 || !password}
                                className="w-full bg-primary text-white font-bold py-3 px-6 rounded-jem hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 group shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        AUTENTICANDO...
                                    </>
                                ) : (
                                    <>
                                        ENTRAR NO SISTEMA
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-sm text-slate-500">
                                Sua escola ainda não tem acesso?
                            </p>
                            <a
                                href="/solicitar-acesso"
                                className="inline-block mt-2 text-sm font-bold text-primary hover:text-emerald-700 transition-colors"
                            >
                                Solicitar Credenciais →
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-slate-200 py-4 px-6 text-center bg-white">
                <p className="text-xs text-slate-400">
                    © 2026 JEM - Jogos Esportivos Municipais • Secretaria de Esportes e Recreação de Caraguatatuba
                </p>
            </footer>
        </div>
    );
}
