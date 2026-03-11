"use client";

import React from "react";

interface EnrollmentStatusBadgeProps {
    status: "draft" | "submitted" | "expired";
}

const config = {
    draft: {
        label: "Em Rascunho",
        classes: "bg-amber-100 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
    },
    submitted: {
        label: "Enviado",
        classes: "bg-emerald-100 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
    },
    expired: {
        label: "Prazo Encerrado",
        classes: "bg-red-100 text-red-700 border-red-200",
        dot: "bg-red-500",
    },
};

export function EnrollmentStatusBadge({ status }: EnrollmentStatusBadgeProps) {
    const { label, classes, dot } = config[status];

    return (
        <span className={`inline-flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded-full border ${classes}`}>
            <span className={`w-2 h-2 rounded-full ${dot} ${status === "draft" ? "animate-pulse" : ""}`} />
            {label}
        </span>
    );
}
