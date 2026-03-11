"use client";

import React from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { motion } from "framer-motion";
import { CheckCircle, Copy, MapPin, ArrowRight, Download, HelpCircle } from "lucide-react";

export default function SuccessPage() {
    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <PublicNavbar />

            <main className="flex-1 flex items-center justify-center p-8">
                <div className="max-w-lg w-full text-center">
                    {/* Animated Check */}
                    <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", damping: 15, stiffness: 200, delay: 0.2 }}
                        className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl"
                    >
                        <CheckCircle className="w-12 h-12 text-white" />
                    </motion.div>

                    <motion.h1
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-4xl font-display font-bold text-slate-900 mb-3"
                    >
                        Sucesso! Você está nos jogos.
                    </motion.h1>

                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-slate-500 text-sm leading-relaxed mb-8 max-w-md mx-auto"
                    >
                        Sua participação nos Jogos Esportivos Municipais 2026 em Caraguatatuba
                        foi confirmada com sucesso. Prepare-se para a competição!
                    </motion.p>

                    {/* Protocol Card */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="bg-white border-2 border-primary/20 rounded-xl p-6 mb-6 shadow-jem relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-primary-light to-accent" />
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-2">
                            Protocolo de Confirmação
                        </p>
                        <div className="flex items-center justify-center gap-3">
                            <span className="text-3xl font-display font-bold text-primary">#2026-JEM-8821</span>
                            <button className="p-2 hover:bg-slate-100 rounded-jem transition-colors cursor-pointer" title="Copiar">
                                <Copy className="w-4 h-4 text-slate-400" />
                            </button>
                        </div>
                        <p className="text-xs text-slate-500 mt-3">
                            Guarde este número. Ele será solicitado no credenciamento oficial no dia da abertura.
                        </p>
                    </motion.div>

                    {/* Actions */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="flex flex-col sm:flex-row gap-3 justify-center mb-8"
                    >
                        <button className="bg-primary text-white font-bold py-3 px-6 rounded-jem hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 group shadow-md cursor-pointer">
                            <Download className="w-4 h-4" />
                            Baixar Comprovante
                        </button>
                        <button className="border border-slate-200 text-slate-700 font-bold py-3 px-6 rounded-jem hover:bg-white hover:border-primary hover:text-primary transition-all flex items-center justify-center gap-2 group shadow-sm cursor-pointer">
                            Voltar ao Dashboard
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </motion.div>

                    {/* Support */}
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.9 }}
                        className="text-xs text-slate-400"
                    >
                        Dúvidas sobre sua inscrição?{" "}
                        <a href="#" className="text-primary font-bold hover:text-emerald-700 transition-colors inline-flex items-center gap-1">
                            <HelpCircle className="w-3 h-3" />
                            Entre em contato com o suporte
                        </a>
                    </motion.p>

                    {/* Location */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1 }}
                        className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400"
                    >
                        <MapPin className="w-3 h-3" />
                        Centro Esportivo Municipal, Caraguatatuba - SP
                    </motion.div>
                </div>
            </main>

            <footer className="border-t border-slate-200 py-4 px-6 text-center bg-white">
                <p className="text-xs text-slate-400">
                    © 2026 Secretaria de Esportes e Lazer de Caraguatatuba. Todos os direitos reservados.
                </p>
            </footer>
        </div>
    );
}
