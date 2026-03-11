"use client";

import React from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { motion } from "framer-motion";
import {
    ChevronRight,
    Mail,
    Phone,
    User,
    CheckCircle,
    Clock,
    Trophy,
    Users,
    BarChart3,
    Award,
} from "lucide-react";

const modalidades = [
    { name: "Futsal Masculino", atletas: 12, status: "Completa" },
    { name: "Voleibol Feminino", atletas: 10, status: "Completa" },
    { name: "Atletismo Misto", atletas: 8, status: "Pendente" },
    { name: "Natação Sub-14", atletas: 6, status: "Completa" },
    { name: "Basquetebol Masc.", atletas: 10, status: "Completa" },
];

const engajamento = [
    { label: "Professores", value: "08", icon: Users, color: "bg-blue-100 text-blue-700" },
    { label: "Equipes Totais", value: "14", icon: Trophy, color: "bg-emerald-100 text-primary" },
    { label: "Taxa de Cadastro", value: "92%", icon: BarChart3, color: "bg-amber-100 text-amber-700" },
    { label: "Pontuação JEM", value: "450 pts", icon: Award, color: "bg-teal-100 text-teal-700" },
];

export default function EscolaDetalhesPage() {
    return (
        <AdminLayout title="Detalhes da Escola" subtitle="Coordenação Central">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-8">
                <a href="/" className="hover:text-primary transition-colors cursor-pointer">Início</a>
                <ChevronRight className="w-3 h-3" />
                <a href="#" className="hover:text-primary transition-colors cursor-pointer">Escolas</a>
                <ChevronRight className="w-3 h-3" />
                <span className="text-slate-700">E.E. Maria Peregrina</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left Column: School Info */}
                <div className="lg:col-span-2 space-y-6">
                    {/* School Profile Card */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="bg-white rounded-jem border border-slate-200 p-6 shadow-jem"
                    >
                        <div className="flex items-start gap-4 mb-6">
                            <div className="w-14 h-14 bg-primary rounded-jem flex items-center justify-center text-white font-display font-bold text-2xl shadow-md shrink-0">
                                MP
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-2xl text-slate-900">E.E. Maria Peregrina</h3>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mt-0.5">Escola Estadual • Ensino Fundamental e Médio</p>
                            </div>
                        </div>

                        <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 border-b border-slate-100 pb-2">
                            Informações de Contato
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-jem">
                                <User className="w-4 h-4 text-primary shrink-0" />
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Diretor(a)</p>
                                    <p className="text-sm font-bold text-slate-900">Profa. Ana Cláudia Silveira</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-jem">
                                <Mail className="w-4 h-4 text-primary shrink-0" />
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">E-mail Institucional</p>
                                    <p className="text-sm font-bold text-slate-900">contato@mariaperegrina.edu.br</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-jem sm:col-span-2">
                                <Phone className="w-4 h-4 text-primary shrink-0" />
                                <div>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">Telefone</p>
                                    <p className="text-sm font-bold text-slate-900">(12) 3888-1234</p>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Modalidades */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-jem border border-slate-200 p-6 shadow-jem"
                    >
                        <h4 className="font-display font-bold text-lg text-slate-900 border-l-4 border-primary pl-3 mb-5">
                            Inscrições por Modalidade
                        </h4>

                        <div className="space-y-3">
                            {modalidades.map((mod, i) => (
                                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-jem hover:bg-slate-100 transition-colors group cursor-pointer">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 bg-primary rounded-full group-hover:scale-150 transition-transform" />
                                        <span className="text-sm font-bold text-slate-900">{mod.name}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-xs font-bold text-slate-400">{mod.atletas} atletas</span>
                                        <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${mod.status === "Completa"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-amber-100 text-amber-700"
                                            }`}>
                                            {mod.status === "Completa" ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                            {mod.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>

                {/* Right Column: Status & Engagement */}
                <div className="space-y-6">
                    {/* Documentation Status */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-jem border border-slate-200 p-6 shadow-jem"
                    >
                        <h4 className="font-display font-bold text-lg text-slate-900 border-l-4 border-amber-500 pl-3 mb-5">
                            Status da Documentação
                        </h4>

                        <div className="space-y-3">
                            {[
                                { label: "Ata de Fundação", done: true },
                                { label: "CNPJ Atualizado", done: true },
                                { label: "Exames Médicos", done: false },
                                { label: "Termo de Responsabilidade", done: true },
                                { label: "Lista de Atletas", done: false },
                            ].map((doc, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    {doc.done ? (
                                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                                    ) : (
                                        <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                                    )}
                                    <span className={`text-sm font-medium ${doc.done ? "text-slate-700" : "text-slate-500"}`}>
                                        {doc.label}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-100">
                            <div className="flex items-center justify-between text-xs font-bold mb-2">
                                <span className="text-slate-500">Progresso</span>
                                <span className="text-primary">60%</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                                <div className="h-full bg-primary rounded-full transition-all duration-1000" style={{ width: "60%" }} />
                            </div>
                        </div>
                    </motion.div>

                    {/* Engagement */}
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-jem border border-slate-200 p-6 shadow-jem"
                    >
                        <h4 className="font-display font-bold text-lg text-slate-900 border-l-4 border-teal-500 pl-3 mb-5">
                            Engajamento Escolar
                        </h4>

                        <div className="grid grid-cols-2 gap-3">
                            {engajamento.map((item, i) => (
                                <div key={i} className="bg-slate-50 p-3 rounded-jem text-center hover:bg-slate-100 transition-colors">
                                    <div className={`w-8 h-8 rounded-jem flex items-center justify-center mx-auto mb-2 ${item.color}`}>
                                        <item.icon className="w-4 h-4" />
                                    </div>
                                    <p className="text-lg font-display font-bold text-slate-900">{item.value}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">{item.label}</p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </div>
        </AdminLayout>
    );
}
