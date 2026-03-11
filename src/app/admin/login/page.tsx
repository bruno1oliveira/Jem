"use client";

import React, { useState } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { motion } from "framer-motion";
import { ShieldCheck, Mail, Lock, ArrowRight, AlertCircle, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AdminLoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        if (!email || !password) {
            setError("Preencha todos os campos.");
            setLoading(false);
            return;
        }

        const { data, error: authError } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (authError || !data?.session) {
            setError(
                typeof authError === "object" && authError !== null && "message" in authError
                    ? (authError as { message: string }).message
                    : "Credenciais inválidas. Verifique seu e-mail e senha."
            );
            setLoading(false);
            return;
        }

        // Validate if it's really an admin
        const { data: school } = await supabase
            .from("schools")
            .select("is_admin")
            .eq("auth_user_id", data.session.user.id)
            .single();

        if (school && school.is_admin) {
            router.push("/admin/solicitacoes"); // O painel principal deles
        } else {
            // Se for escola normal que caiu aqui por engano
            setLoading(false);
            router.push("/painel/inscricao");
        }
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
                            <motion.div
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring" }}
                                className="w-14 h-14 bg-accent rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg transform rotate-3"
                            >
                                <ShieldCheck className="w-7 h-7 text-primary" />
                            </motion.div>
                            <h1 className="text-2xl font-display font-bold">Acesso Restrito</h1>
                            <p className="text-emerald-200 text-sm mt-1">
                                Login exclusivo para Gestores Públicos
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleLogin} className="p-8 space-y-6">
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="bg-red-50 border border-red-200 rounded-jem p-4 flex items-start gap-3"
                                >
                                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-700 font-medium leading-relaxed">{error}</p>
                                </motion.div>
                            )}

                            <div>
                                <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    E-mail Administrativo
                                </label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="gestor@educacaocaraguatatuba.com.br"
                                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all shadow-sm text-sm font-medium"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Senha Institucional
                                </label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        id="password"
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Sua senha secreta"
                                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary focus:bg-white transition-all shadow-sm text-sm font-medium"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-primary text-white font-bold py-3.5 px-6 rounded-jem hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 group shadow-lg hover:shadow-xl active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-4"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        AUTENTICANDO...
                                    </>
                                ) : (
                                    <>
                                        ENTRAR NO PAINEL
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </motion.div>
            </div>

            <footer className="py-6 px-6 text-center text-slate-400 text-xs mt-auto">
                <p>© 2026 JEM - Jogos Escolares Municipais • Acesso de Gestão</p>
                <p className="mt-1">Secretaria Municipal de Esportes e Recreação</p>
            </footer>
        </div>
    );
}
