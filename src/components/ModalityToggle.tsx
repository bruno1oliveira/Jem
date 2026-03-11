"use client";

import React from "react";
import { motion } from "framer-motion";

interface ModalityToggleProps {
    modalityName: string;
    modalityId: string;
    hasPcd: boolean;
    selectedGenders: Set<string>;
    onToggle: (modalityId: string, gender: "male" | "female" | "pcd", selected: boolean) => void;
    disabled?: boolean;
}

const genderLabels = {
    male: "Masculino",
    female: "Feminino",
    pcd: "PCD",
};

const genderColors = {
    male: {
        active: "bg-blue-500 border-blue-500 text-white",
        inactive: "bg-white border-slate-200 text-slate-500 hover:border-blue-300 hover:text-blue-600",
    },
    female: {
        active: "bg-rose-500 border-rose-500 text-white",
        inactive: "bg-white border-slate-200 text-slate-500 hover:border-rose-300 hover:text-rose-600",
    },
    pcd: {
        active: "bg-violet-500 border-violet-500 text-white",
        inactive: "bg-white border-slate-200 text-slate-500 hover:border-violet-300 hover:text-violet-600",
    },
};

export function ModalityToggle({
    modalityName,
    modalityId,
    hasPcd,
    selectedGenders,
    onToggle,
    disabled,
}: ModalityToggleProps) {
    const genders: ("male" | "female" | "pcd")[] = hasPcd
        ? ["male", "female", "pcd"]
        : ["male", "female"];

    return (
        <div className="flex items-center justify-between border border-slate-100 rounded-jem p-4 hover:border-slate-200 transition-colors bg-white">
            <span className="font-bold text-sm text-slate-800">{modalityName}</span>

            <div className="flex items-center gap-2">
                {genders.map((gender) => {
                    const isActive = selectedGenders.has(`${modalityId}-${gender}`);
                    const colors = genderColors[gender];

                    return (
                        <motion.button
                            key={gender}
                            type="button"
                            disabled={disabled}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => onToggle(modalityId, gender, !isActive)}
                            className={`px-3 py-1.5 text-xs font-bold rounded-full border transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${isActive ? colors.active : colors.inactive
                                }`}
                        >
                            {genderLabels[gender]}
                        </motion.button>
                    );
                })}
            </div>
        </div>
    );
}
