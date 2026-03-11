"use client";

import React from "react";
import { motion } from "framer-motion";
import { ModalityToggle } from "./ModalityToggle";

// Fundamental I modalities with PCD support
const FUND_I_MODALITIES = [
    { name: "Atletismo", hasPcd: true },
    { name: "Damas", hasPcd: false },
    { name: "Futsal", hasPcd: false },
    { name: "Queimada", hasPcd: false },
    { name: "Natação", hasPcd: true },
];

interface EtapaFundamentalIProps {
    modalities: { id: string; name: string; has_pcd: boolean | null }[];
    selectedGenders: Set<string>;
    onToggle: (modalityId: string, gender: "male" | "female" | "pcd", selected: boolean) => void;
    disabled?: boolean;
}

export function EtapaFundamentalI({ modalities, selectedGenders, onToggle, disabled }: EtapaFundamentalIProps) {
    // Filter modalities that belong to Fundamental I
    const fundINames = FUND_I_MODALITIES.map((m) => m.name);
    const filteredModalities = modalities.filter((m) => fundINames.includes(m.name));

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
        >
            <div className="bg-emerald-50 border border-emerald-200 rounded-jem p-4">
                <h3 className="font-display font-bold text-emerald-800 text-sm mb-1">
                    Ensino Fundamental I
                </h3>
                <p className="text-xs text-emerald-600 leading-relaxed">
                    Inscreva os alunos regularmente matriculados no Ensino Fundamental I.
                    Selecione as modalidades e gêneros em que sua escola terá equipes.
                </p>
            </div>

            <div className="space-y-2">
                {filteredModalities.map((modality, i) => (
                    <motion.div
                        key={modality.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                    >
                        <ModalityToggle
                            modalityName={modality.name}
                            modalityId={modality.id}
                            hasPcd={modality.has_pcd ?? false}
                            selectedGenders={selectedGenders}
                            onToggle={onToggle}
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
