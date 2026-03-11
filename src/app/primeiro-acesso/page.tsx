"use client";

import React, { useState } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, Eye, EyeOff, Check, X, ArrowRight, Loader2 } from "lucide-react";
import { updatePassword } from "@/lib/supabase";
import { useRouter } from "next/navigation";

function getPasswordStrength(pw: string) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    return score;
}

const strengthLabels = ["", "Muito fraca", "Fraca", "Razoável", "Forte", "Muito forte"];
const strengthColors = ["", "bg-red-500", "bg-orange-500", "bg-amber-500", "bg-emerald-500", "bg-primary"];

export default function PrimeiroAcessoPage() {
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    React.useEffect(() => {
        async function checkSession() {
            const { getSession } = await import("@/lib/supabase");
            const { data: { session } } = await getSession();
            if (!session) {
                router.replace("/login");
            }
        }
        checkSession();
    }, [router]);

    const strength = getPasswordStrength(newPassword);
    const passwordsMatch = newPassword === confirmPassword && confirmPassword.length > 0;

    const rules = [
        { label: "Mínimo 8 caracteres", valid: newPassword.length >= 8 },
        { label: "Letra maiúscula (A-Z)", valid: /[A-Z]/.test(newPassword) },
        { label: "Letra minúscula (a-z)", valid: /[a-z]/.test(newPassword) },
        { label: "Número (0-9)", valid: /[0-9]/.test(newPassword) },
        { label: "Caractere especial (!@#$...)", valid: /[^A-Za-z0-9]/.test(newPassword) },
    ];

    const isValid = strength >= 4 && passwordsMatch;

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!isValid) return;

        setLoading(true);
        setError("");

        const { error: updateError } = await updatePassword(newPassword);

        if (updateError) {
            setError("Erro ao atualizar a senha. Tente novamente.");
            setLoading(false);
            return;
        }

        // Mark password as changed
        const { supabase, getSession } = await import("@/lib/supabase");
        const { data: { session } } = await getSession();
        if (session) {
            await supabase
                .from("schools")
                .update({ password_changed: true })
                .eq("auth_user_id", session.user.id);
        }

        router.push("/painel/inscricao?showTerm=true");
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
                                className="w-14 h-14 bg-accent rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                            >
                                <ShieldCheck className="w-7 h-7 text-primary" />
                            </motion.div>
                            <h1 className="text-2xl font-display font-bold">Primeiro Acesso</h1>
                            <p className="text-emerald-200 text-sm mt-1">
                                Crie uma nova senha segura para sua escola
                            </p>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div className="bg-amber-50 border border-amber-200 rounded-jem p-4">
                                <p className="text-xs text-amber-700 font-medium leading-relaxed">
                                    Você está acessando o sistema pela primeira vez. Por segurança, é obrigatório
                                    criar uma nova senha antes de continuar.
                                </p>
                            </div>

                            {error && (
                                <div className="bg-red-50 border border-red-200 rounded-jem p-4">
                                    <p className="text-sm text-red-700 font-medium">{error}</p>
                                </div>
                            )}

                            {/* New Password */}
                            <div>
                                <label htmlFor="new-password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Nova Senha
                                </label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        id="new-password"
                                        type={showPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Crie uma senha forte"
                                        className="w-full pl-10 pr-12 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>

                                {/* Strength Bar */}
                                {newPassword.length > 0 && (
                                    <div className="mt-3">
                                        <div className="flex gap-1 mb-1.5">
                                            {[1, 2, 3, 4, 5].map((level) => (
                                                <div
                                                    key={level}
                                                    className={`h-1.5 flex-1 rounded-full transition-all ${level <= strength ? strengthColors[strength] : "bg-slate-200"
                                                        }`}
                                                />
                                            ))}
                                        </div>
                                        <p className={`text-xs font-medium ${strength >= 4 ? "text-emerald-600" : "text-slate-500"}`}>
                                            {strengthLabels[strength]}
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Password Rules */}
                            {newPassword.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                                >
                                    {rules.map((rule) => (
                                        <div key={rule.label} className="flex items-center gap-2">
                                            {rule.valid ? (
                                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                            ) : (
                                                <X className="w-3.5 h-3.5 text-slate-300" />
                                            )}
                                            <span className={`text-xs ${rule.valid ? "text-emerald-600 font-medium" : "text-slate-400"}`}>
                                                {rule.label}
                                            </span>
                                        </div>
                                    ))}
                                </motion.div>
                            )}

                            {/* Confirm Password */}
                            <div>
                                <label htmlFor="confirm-password" className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                    Confirmar Nova Senha
                                </label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    <input
                                        id="confirm-password"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Repita a nova senha"
                                        className="w-full pl-10 pr-10 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                    />
                                    {confirmPassword.length > 0 && (
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            {passwordsMatch ? (
                                                <Check className="w-4 h-4 text-emerald-500" />
                                            ) : (
                                                <X className="w-4 h-4 text-red-400" />
                                            )}
                                        </div>
                                    )}
                                </div>
                                {confirmPassword.length > 0 && !passwordsMatch && (
                                    <p className="text-xs text-red-500 mt-1">As senhas não coincidem</p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={!isValid || loading}
                                className="w-full bg-primary text-white font-bold py-3 px-6 rounded-jem hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 group shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        ATUALIZANDO...
                                    </>
                                ) : (
                                    <>
                                        DEFINIR NOVA SENHA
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
