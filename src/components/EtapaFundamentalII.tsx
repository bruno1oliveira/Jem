"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Calendar } from "lucide-react";
import { ModalityToggle } from "./ModalityToggle";

// Fundamental II modalities (Pré-mirim and Mirim share the same list)
const FUND_II_MODALITIES = [
    "Atletismo", "Basquete", "Damas", "Futsal", "Handebol",
    "Natação", "Tênis de Mesa", "Vôlei", "Xadrez",
];

interface EtapaFundamentalIIProps {
    modalities: { id: string; name: string; has_pcd: boolean | null }[];
    selectedGenders: Set<string>;
    onToggle: (modalityId: string, gender: "male" | "female" | "pcd", selected: boolean, category: "pre_mirim" | "mirim") => void;
    disabled?: boolean;
}

export function EtapaFundamentalII({ modalities, selectedGenders, onToggle, disabled }: EtapaFundamentalIIProps) {
    const [activeCategory, setActiveCategory] = useState<"pre_mirim" | "mirim">("pre_mirim");

    const filteredModalities = modalities.filter((m) => FUND_II_MODALITIES.includes(m.name));

    const categories = [
        {
            id: "pre_mirim" as const,
            label: "Pré-Mirim",
            years: "Nascidos em 2013, 2014 e 2015",
            ageRange: "11–13 anos",
        },
        {
            id: "mirim" as const,
            label: "Mirim",
            years: "Nascidos em 2011 e 2012",
            ageRange: "14–15 anos",
        },
    ];

    function handleToggle(modalityId: string, gender: "male" | "female" | "pcd", selected: boolean) {
        onToggle(modalityId, gender, selected, activeCategory);
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
        >
            {/* Age Rules Alert */}
            <div className="bg-amber-50 border border-amber-200 rounded-jem p-4 space-y-3">
                <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                    <h3 className="font-display font-bold text-amber-800 text-sm">
                        Regras de Idade — Atenção!
                    </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {categories.map((cat) => (
                        <div
                            key={cat.id}
                            className="bg-white rounded-jem p-3 border border-amber-100"
                        >
                            <div className="flex items-center gap-2 mb-1">
                                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                                <span className="font-bold text-sm text-slate-800">{cat.label}</span>
                            </div>
                            <p className="text-xs text-amber-700 font-medium">{cat.years}</p>
                            <p className="text-[10px] text-slate-400">{cat.ageRange}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Category Tabs */}
            <div className="flex gap-2 bg-slate-100 p-1 rounded-jem">
                {categories.map((cat) => (
                    <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`flex-1 py-2.5 px-4 rounded-jem text-sm font-bold transition-all cursor-pointer ${activeCategory === cat.id
                                ? "bg-white text-primary shadow-sm"
                                : "text-slate-500 hover:text-slate-700"
                            }`}
                    >
                        {cat.label}
                        <span className="block text-[10px] font-medium opacity-60 mt-0.5">
                            {cat.years}
                        </span>
                    </button>
                ))}
            </div>

            {/* Modalities Grid */}
            <div className="space-y-2">
                {filteredModalities.map((modality, i) => (
                    <motion.div
                        key={`${activeCategory}-${modality.id}`}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                    >
                        <ModalityToggle
                            modalityName={modality.name}
                            modalityId={modality.id}
                            hasPcd={modality.has_pcd ?? false}
                            selectedGenders={selectedGenders}
                            onToggle={handleToggle}
                            disabled={disabled}
                        />
                    </motion.div>
                ))}
            </div>

            {filteredModalities.length === 0 && (
                <div className="text-center py-8 text-slate-400">
                    <p className="text-sm">Carregando modalidades...</p>
                </div>
            )}
        </motion.div>
    );
}
