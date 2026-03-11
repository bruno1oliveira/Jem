"use client";

import React, { useState } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { TermAcceptanceModal } from "@/components/TermAcceptanceModal";
import { motion } from "framer-motion";
import {
    GraduationCap,
    Users,
    AlertTriangle,
    Search,
    Filter,
    Download,
    ChevronDown,
    Eye,
    CheckCircle,
    Clock,
    XCircle,
    MoreHorizontal,
} from "lucide-react";

const inscricoes = [
    { id: 1, escola: "E.M. Ayrton Senna", responsavel: "Prof. Carlos Mendes", modalidades: 5, status: "Aprovada", statusColor: "bg-emerald-100 text-emerald-700" },
    { id: 2, escola: "Colégio Santa Maria", responsavel: "Profa. Maria Souza", modalidades: 3, status: "Pendente", statusColor: "bg-amber-100 text-amber-700" },
    { id: 3, escola: "Instituto Federal (IFMA)", responsavel: "Prof. João Alves", modalidades: 8, status: "Aprovada", statusColor: "bg-emerald-100 text-emerald-700" },
    { id: 4, escola: "Escola Gonçalves Dias", responsavel: "Profa. Ana Costa", modalidades: 4, status: "Rejeitada", statusColor: "bg-red-100 text-red-700" },
    { id: 5, escola: "E.E. Maria Peregrina", responsavel: "Profa. Ana Cláudia Silveira", modalidades: 6, status: "Aprovada", statusColor: "bg-emerald-100 text-emerald-700" },
    { id: 6, escola: "Colégio Dom Pedro II", responsavel: "Prof. Roberto Lima", modalidades: 2, status: "Pendente", statusColor: "bg-amber-100 text-amber-700" },
];

const statusIcon = {
    Aprovada: <CheckCircle className="w-3.5 h-3.5" />,
    Pendente: <Clock className="w-3.5 h-3.5" />,
    Rejeitada: <XCircle className="w-3.5 h-3.5" />,
};

export default function InscricoesPage() {
    const [showTermModal, setShowTermModal] = useState(false);

    return (
        <AdminLayout title="Gerenciamento de Inscrições" subtitle="Acompanhe, valide e exporte as inscrições dos Jogos Escolares Municipais.">
            {/* Mini Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {[
                    { icon: GraduationCap, label: "Total Escolas", value: "42", color: "text-primary bg-emerald-100" },
                    { icon: Users, label: "Total Atletas", value: "1.840", color: "text-teal-700 bg-teal-100" },
                    { icon: AlertTriangle, label: "Pendências", value: "18", color: "text-amber-700 bg-amber-100" },
                ].map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ y: 15, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white rounded-jem border border-slate-200 p-4 flex items-center gap-4 shadow-sm"
                    >
                        <div className={`p-2.5 rounded-jem ${stat.color}`}>
                            <stat.icon className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase">{stat.label}</p>
                            <p className="text-2xl font-display font-bold text-slate-900">{stat.value}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Table Card */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-jem border border-slate-200 shadow-jem overflow-hidden"
            >
                {/* Table Header */}
                <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="font-display font-bold text-lg text-slate-900">Lista de Inscrições</h3>
                        <p className="text-xs text-slate-400 font-medium">Mostrando 1 - {inscricoes.length} de 124 inscrições</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Filtrar escola..."
                                className="pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-jem text-xs focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all w-48"
                            />
                        </div>
                        <button className="p-2 bg-slate-50 border border-slate-200 rounded-jem text-slate-500 hover:text-primary hover:border-primary transition-all cursor-pointer">
                            <Filter className="w-4 h-4" />
                        </button>
                        <button className="p-2 bg-slate-50 border border-slate-200 rounded-jem text-slate-500 hover:text-primary hover:border-primary transition-all cursor-pointer">
                            <Download className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Escola</th>
                                <th className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Responsável</th>
                                <th className="text-center px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Modalidades</th>
                                <th className="text-center px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</th>
                                <th className="text-center px-5 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {inscricoes.map((row, i) => (
                                <tr
                                    key={row.id}
                                    className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors group"
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-emerald-100 text-primary rounded-full flex items-center justify-center font-bold text-xs shrink-0">
                                                {row.escola.charAt(0)}
                                            </div>
                                            <span className="text-sm font-bold text-slate-900">{row.escola}</span>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-sm text-slate-600">{row.responsavel}</td>
                                    <td className="px-5 py-4 text-center">
                                        <span className="text-sm font-bold text-slate-900">{row.modalidades}</span>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${row.statusColor}`}>
                                            {statusIcon[row.status as keyof typeof statusIcon]}
                                            {row.status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <div className="flex items-center justify-center gap-1">
                                            <button className="p-1.5 hover:bg-slate-100 rounded-jem transition-colors cursor-pointer" title="Ver detalhes">
                                                <Eye className="w-4 h-4 text-slate-400 hover:text-primary" />
                                            </button>
                                            <button className="p-1.5 hover:bg-slate-100 rounded-jem transition-colors cursor-pointer" title="Mais opções">
                                                <MoreHorizontal className="w-4 h-4 text-slate-400 hover:text-primary" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer */}
                <div className="p-4 border-t border-slate-100 flex items-center justify-between">
                    <p className="text-xs text-slate-400 font-medium">Página 1 de 21</p>
                    <div className="flex items-center gap-1">
                        <button className="px-3 py-1.5 text-xs font-bold bg-primary text-white rounded-jem cursor-pointer">1</button>
                        <button className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-jem transition-colors cursor-pointer">2</button>
                        <button className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-jem transition-colors cursor-pointer">3</button>
                        <span className="text-xs text-slate-400 px-1">...</span>
                        <button className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-100 rounded-jem transition-colors cursor-pointer">21</button>
                    </div>
                </div>
            </motion.div>

            {/* Footer */}
            <footer className="mt-10 text-center">
                <p className="text-xs text-slate-400">
                    © 2026 JEM - Jogos Escolares Municipais de Caraguatatuba. Todos os direitos reservados.
                </p>
            </footer>

            <TermAcceptanceModal
                isOpen={showTermModal}
                onAccept={() => setShowTermModal(false)}
            />
        </AdminLayout>
    );
}
