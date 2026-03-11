"use client";

import React, { useState } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { TermAcceptanceModal } from "@/components/TermAcceptanceModal";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChevronDown,
    ChevronRight,
    CheckCircle,
    Circle,
    LayoutDashboard,
    FileText,
    CalendarDays,
    UserPlus,
    AlertCircle,
} from "lucide-react";

interface Modalidade {
    name: string;
    selected: boolean;
}

interface Categoria {
    name: string;
    expanded: boolean;
    modalidades: Modalidade[];
}

const initialCategorias: Categoria[] = [
    {
        name: "Ensino Fundamental I",
        expanded: true,
        modalidades: [
            { name: "Atletismo", selected: true },
            { name: "Futsal", selected: true },
            { name: "Voleibol", selected: false },
            { name: "Basquete", selected: false },
            { name: "Handebol", selected: true },
            { name: "Xadrez", selected: false },
        ],
    },
    {
        name: "Categoria Pré-Mirim",
        expanded: false,
        modalidades: [
            { name: "Atletismo", selected: false },
            { name: "Futsal", selected: false },
            { name: "Voleibol", selected: false },
            { name: "Natação", selected: false },
        ],
    },
    {
        name: "Categoria Mirim",
        expanded: false,
        modalidades: [
            { name: "Atletismo", selected: false },
            { name: "Futsal", selected: false },
            { name: "Basquete", selected: false },
            { name: "Handebol", selected: false },
        ],
    },
];

const navTabs = [
    { icon: LayoutDashboard, label: "Dashboard", active: false },
    { icon: UserPlus, label: "Inscrições", active: true },
    { icon: FileText, label: "Regulamento", active: false },
    { icon: CalendarDays, label: "Cronograma", active: false },
];

export default function RegistroModalidadesPage() {
    const [categorias, setCategorias] = useState(initialCategorias);
    const [showTermModal, setShowTermModal] = useState(false);

    const toggleCategoria = (index: number) => {
        setCategorias((prev) =>
            prev.map((cat, i) =>
                i === index ? { ...cat, expanded: !cat.expanded } : cat
            )
        );
    };

    const toggleModalidade = (catIndex: number, modIndex: number) => {
        setCategorias((prev) =>
            prev.map((cat, ci) =>
                ci === catIndex
                    ? {
                        ...cat,
                        modalidades: cat.modalidades.map((mod, mi) =>
                            mi === modIndex ? { ...mod, selected: !mod.selected } : mod
                        ),
                    }
                    : cat
            )
        );
    };

    const totalSelected = categorias.reduce(
        (sum, cat) => sum + cat.modalidades.filter((m) => m.selected).length,
        0
    );
    const totalModalidades = categorias.reduce(
        (sum, cat) => sum + cat.modalidades.length,
        0
    );
    const categoriasIncompletas = categorias.filter(
        (cat) => cat.modalidades.some((m) => !m.selected)
    ).length;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* School Navbar */}
            <nav className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
                <div className="max-w-5xl mx-auto px-6 flex items-center justify-between h-14">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-primary rounded-jem flex items-center justify-center">
                            <span className="font-display font-bold text-white text-xs">J</span>
                        </div>
                        <span className="font-display font-bold text-sm text-slate-900">JEM 2026</span>
                        <span className="text-[10px] font-bold text-slate-400 ml-1 uppercase">Caraguatatuba</span>
                    </div>

                    <div className="flex items-center gap-1">
                        {navTabs.map((tab) => (
                            <button
                                key={tab.label}
                                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-jem transition-all cursor-pointer ${tab.active
                                    ? "bg-primary text-white shadow-sm"
                                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                    }`}
                            >
                                <tab.icon className="w-3.5 h-3.5" />
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>
            </nav>

            {/* Content */}
            <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
                {/* Header */}
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-display font-bold text-slate-900 mb-1">Registro de Modalidades</h1>
                        <p className="text-sm text-slate-500 font-medium">E.M. Prof. Adaly Coelho de Passos</p>
                    </div>
                    {categoriasIncompletas > 0 && (
                        <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-4 py-2 rounded-jem">
                            <AlertCircle className="w-4 h-4 text-amber-600" />
                            <span className="text-xs font-bold text-amber-700">
                                Faltam {categoriasIncompletas} categorias para conclusão
                            </span>
                        </div>
                    )}
                </div>

                {/* Progress bar */}
                <div className="bg-white rounded-jem border border-slate-200 p-4 mb-8 shadow-sm">
                    <div className="flex items-center justify-between text-xs font-bold mb-2">
                        <span className="text-slate-500">Progresso de Inscrição</span>
                        <span className="text-primary">{totalSelected} / {totalModalidades} modalidades selecionadas</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div
                            className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${(totalSelected / totalModalidades) * 100}%` }}
                            transition={{ duration: 0.8 }}
                        />
                    </div>
                </div>

                {/* Categorias */}
                <div className="space-y-4">
                    {categorias.map((cat, catIndex) => (
                        <motion.div
                            key={cat.name}
                            initial={{ y: 15, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: catIndex * 0.1 }}
                            className="bg-white rounded-jem border border-slate-200 shadow-sm overflow-hidden"
                        >
                            <button
                                onClick={() => toggleCategoria(catIndex)}
                                className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors cursor-pointer"
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`w-3 h-3 rounded-full ${cat.modalidades.every((m) => m.selected) ? "bg-primary" : "bg-amber-400"
                                        }`} />
                                    <h3 className="font-display font-bold text-lg text-slate-900">{cat.name}</h3>
                                    <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                                        {cat.modalidades.filter((m) => m.selected).length}/{cat.modalidades.length}
                                    </span>
                                </div>
                                {cat.expanded ? (
                                    <ChevronDown className="w-5 h-5 text-slate-400" />
                                ) : (
                                    <ChevronRight className="w-5 h-5 text-slate-400" />
                                )}
                            </button>

                            <AnimatePresence>
                                {cat.expanded && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: "auto", opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.3 }}
                                        className="overflow-hidden"
                                    >
                                        <div className="px-5 pb-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                            {cat.modalidades.map((mod, modIndex) => (
                                                <button
                                                    key={mod.name}
                                                    onClick={() => toggleModalidade(catIndex, modIndex)}
                                                    className={`flex items-center gap-3 p-3 rounded-jem border-2 transition-all cursor-pointer ${mod.selected
                                                        ? "border-primary bg-emerald-50 shadow-sm"
                                                        : "border-slate-200 bg-white hover:border-slate-300"
                                                        }`}
                                                >
                                                    {mod.selected ? (
                                                        <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                                                    ) : (
                                                        <Circle className="w-5 h-5 text-slate-300 shrink-0" />
                                                    )}
                                                    <span className={`text-sm font-bold ${mod.selected ? "text-primary" : "text-slate-600"
                                                        }`}>
                                                        {mod.name}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="mt-8 flex items-center justify-end gap-3">
                    <button className="px-6 py-3 text-sm font-bold text-slate-600 border border-slate-200 rounded-jem hover:bg-white transition-all cursor-pointer">
                        Salvar Rascunho
                    </button>
                    <button
                        onClick={() => setShowTermModal(true)}
                        className="px-6 py-3 text-sm font-bold text-white bg-primary rounded-jem hover:bg-emerald-700 transition-all shadow-md cursor-pointer"
                    >
                        Finalizar Inscrição
                    </button>
                </div>
            </main>

            <TermAcceptanceModal
                isOpen={showTermModal}
                onAccept={() => {
                    setShowTermModal(false);
                    window.location.href = "/inscricao/sucesso";
                }}
            />
        </div>
    );
}
