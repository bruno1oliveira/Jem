"use client";

import React from "react";
import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
    label: string;
    value: string | number;
    icon: LucideIcon;
    trend?: string;
    color?: "primary" | "accent" | "secondary";
    delay?: number;
}

export function StatCard({ label, value, icon: Icon, trend, color = "primary", delay = 0 }: StatCardProps) {
    const colorClasses = {
        primary: "text-primary bg-emerald-100",
        accent: "text-amber-600 bg-amber-100",
        secondary: "text-teal-600 bg-teal-100",
    };

    return (
        <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay, duration: 0.5, ease: "easeOut" }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white p-6 rounded-jem border border-slate-200 shadow-jem hover:shadow-jem-hover transition-all duration-300 relative overflow-hidden group"
        >
            <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full -mr-8 -mt-8 transition-transform duration-500 group-hover:scale-150 opacity-50" />

            <div className="flex items-start justify-between relative z-10">
                <div>
                    <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
                    <h3 className="text-3xl font-display font-bold text-slate-900 leading-none">{value}</h3>
                    {trend && (
                        <p className="text-xs font-semibold text-emerald-600 mt-2 flex items-center gap-1">
                            {trend}
                        </p>
                    )}
                </div>

                <div className={`p-3 rounded-jem ${colorClasses[color]} transition-transform duration-300 group-hover:rotate-6 shadow-sm`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>

            <div className="absolute bottom-0 left-0 h-1 bg-primary w-0 group-hover:w-full transition-all duration-500" />
        </motion.div>
    );
}
