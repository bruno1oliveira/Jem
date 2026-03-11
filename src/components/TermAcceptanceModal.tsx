"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Clock, CheckCircle, AlertTriangle } from "lucide-react";

interface TermAcceptanceModalProps {
    isOpen: boolean;
    onAccept: () => void;
}

export function TermAcceptanceModal({ isOpen, onAccept }: TermAcceptanceModalProps) {
    const [agreed, setAgreed] = useState(false);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center p-4"
                >
                    {/* Backdrop - no click to close (blocking modal) */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0, y: 20 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.9, opacity: 0, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-primary p-6 text-white">
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-accent rounded-xl">
                                    <Shield className="w-6 h-6 text-primary" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest text-emerald-300 mb-0.5">JEM 2026 • Caraguatatuba</p>
                                    <h2 className="text-xl font-display font-bold">Termo de Ciência Obrigatório</h2>
                                </div>
                            </div>
                        </div>

                        {/* Body */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-5">
                            <div className="flex items-start gap-4 bg-amber-50 p-4 rounded-jem border border-amber-200">
                                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                                <p className="text-sm text-amber-800 font-medium leading-relaxed">
                                    É obrigatório aceitar este termo para utilizar a plataforma de inscrições.
                                </p>
                            </div>

                            <div className="bg-slate-50 p-5 rounded-jem border border-slate-200 space-y-4">
                                <p className="text-sm text-slate-700 leading-relaxed">
                                    O usuário declara ciência de que o <strong>Edital oficial do JEM 2026</strong> será
                                    publicado em breve, bem como concorda em respeitar os prazos estabelecidos para
                                    as inscrições.
                                </p>

                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                    <p>
                                        Os prazos de inscrição serão comunicados através desta plataforma e dos
                                        canais oficiais da Secretaria de Esportes e Recreação.
                                    </p>
                                </div>

                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <Shield className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                    <p>
                                        Ao prosseguir, a unidade escolar e seus representantes comprometem-se a
                                        manter os dados cadastrais atualizados e seguir o regulamento geral.
                                    </p>
                                </div>
                            </div>

                            <label className="flex items-start gap-3 cursor-pointer group p-3 rounded-jem border-2 border-dashed border-slate-200 hover:border-primary/30 transition-colors">
                                <input
                                    type="checkbox"
                                    checked={agreed}
                                    onChange={(e) => setAgreed(e.target.checked)}
                                    className="w-5 h-5 rounded border-slate-300 text-primary focus:ring-primary cursor-pointer mt-0.5"
                                />
                                <span className="text-sm text-slate-700 font-medium group-hover:text-slate-900 transition-colors leading-relaxed">
                                    Li e aceito integralmente os termos acima. Declaro ciência de que o Edital
                                    oficial do JEM 2026 será publicado em breve e me comprometo a respeitar
                                    todos os prazos estabelecidos.
                                </span>
                            </label>
                        </div>

                        {/* Footer */}
                        <div className="p-6 border-t border-slate-100 bg-slate-50">
                            <button
                                onClick={onAccept}
                                disabled={!agreed}
                                className="w-full px-6 py-3 text-sm font-bold text-white bg-primary rounded-jem hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md hover:shadow-lg"
                            >
                                <CheckCircle className="w-4 h-4" />
                                CONFIRMAR E ACEITAR TERMO
                            </button>
                            <p className="text-[10px] text-slate-400 text-center mt-3">
                                Este aceite será registrado com data e hora no sistema.
                            </p>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
