"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, AlertTriangle, XCircle } from "lucide-react";

interface DeadlineBarProps {
    enrollmentEnd: string;
    enrollmentStart: string;
}

export function DeadlineBar({ enrollmentEnd, enrollmentStart }: DeadlineBarProps) {
    const [timeLeft, setTimeLeft] = useState({
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        expired: false,
        notStarted: false,
    });

    useEffect(() => {
        function calculate() {
            const now = new Date();
            const end = new Date(enrollmentEnd);
            const start = new Date(enrollmentStart);

            if (now < start) {
                setTimeLeft({
                    days: Math.floor((start.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((start.getTime() - now.getTime()) / (1000 * 60 * 60)) % 24,
                    minutes: Math.floor((start.getTime() - now.getTime()) / (1000 * 60)) % 60,
                    seconds: Math.floor((start.getTime() - now.getTime()) / 1000) % 60,
                    expired: false,
                    notStarted: true,
                });
                return;
            }

            const diff = end.getTime() - now.getTime();

            if (diff <= 0) {
                setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true, notStarted: false });
                return;
            }

            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor(diff / (1000 * 60 * 60)) % 24,
                minutes: Math.floor(diff / (1000 * 60)) % 60,
                seconds: Math.floor(diff / 1000) % 60,
                expired: false,
                notStarted: false,
            });
        }

        calculate();
        const interval = setInterval(calculate, 1000);
        return () => clearInterval(interval);
    }, [enrollmentEnd, enrollmentStart]);

    // Color based on urgency
    const urgencyLevel =
        timeLeft.expired
            ? "expired"
            : timeLeft.notStarted
                ? "notStarted"
                : timeLeft.days <= 3
                    ? "critical"
                    : timeLeft.days <= 7
                        ? "warning"
                        : "safe";

    const styles = {
        safe: "bg-emerald-50 border-emerald-200 text-emerald-800",
        warning: "bg-amber-50 border-amber-200 text-amber-800",
        critical: "bg-red-50 border-red-200 text-red-800",
        expired: "bg-red-100 border-red-300 text-red-900",
        notStarted: "bg-slate-50 border-slate-200 text-slate-600",
    };

    const iconColor = {
        safe: "text-emerald-500",
        warning: "text-amber-500",
        critical: "text-red-500",
        expired: "text-red-600",
        notStarted: "text-slate-400",
    };

    if (timeLeft.expired) {
        return (
            <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`rounded-jem border p-4 flex items-center gap-3 ${styles.expired}`}
            >
                <XCircle className={`w-5 h-5 ${iconColor.expired}`} />
                <div>
                    <p className="font-bold text-sm">Prazo de Inscrição Encerrado</p>
                    <p className="text-xs opacity-80">Não é mais possível enviar ou editar inscrições.</p>
                </div>
            </motion.div>
        );
    }

    if (timeLeft.notStarted) {
        return (
            <motion.div
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className={`rounded-jem border p-4 flex items-center gap-3 ${styles.notStarted}`}
            >
                <Clock className={`w-5 h-5 ${iconColor.notStarted}`} />
                <div>
                    <p className="font-bold text-sm">Inscrições ainda não iniciaram</p>
                    <p className="text-xs opacity-80">
                        Abertura em {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m
                    </p>
                </div>
            </motion.div>
        );
    }

    return (
        <motion.div
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className={`rounded-jem border p-4 flex items-center justify-between gap-4 ${styles[urgencyLevel]}`}
        >
            <div className="flex items-center gap-3">
                {urgencyLevel === "critical" ? (
                    <AlertTriangle className={`w-5 h-5 ${iconColor[urgencyLevel]} animate-pulse`} />
                ) : (
                    <Clock className={`w-5 h-5 ${iconColor[urgencyLevel]}`} />
                )}
                <p className="font-bold text-sm">
                    {urgencyLevel === "critical" ? "Prazo encerrando!" : "Prazo de Inscrição"}
                </p>
            </div>

            <div className="flex items-center gap-2">
                {[
                    { value: timeLeft.days, label: "dias" },
                    { value: timeLeft.hours, label: "hrs" },
                    { value: timeLeft.minutes, label: "min" },
                    { value: timeLeft.seconds, label: "seg" },
                ].map((unit) => (
                    <div key={unit.label} className="text-center">
                        <span className="font-mono font-bold text-lg leading-none block">
                            {String(unit.value).padStart(2, "0")}
                        </span>
                        <span className="text-[10px] uppercase tracking-wider opacity-60">{unit.label}</span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
}
