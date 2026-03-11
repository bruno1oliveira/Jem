"use client";

import React from "react";
import dynamic from "next/dynamic";
import { Loader2, Download } from "lucide-react";
import type { Tables } from "@/lib/database.types";
import { ComprovanteInscricaoPDF } from "./ComprovanteInscricaoPDF";

interface PDFDownloadButtonProps {
    school: Tables<"schools">;
    enrollment: Tables<"enrollments">;
    selectedModalities: {
        category: string;
        modalityName: string;
        gender: string;
    }[];
}

const PDFDownloadLink = dynamic(
    () => import("@react-pdf/renderer").then((mod) => mod.PDFDownloadLink),
    {
        ssr: false,
        loading: () => (
            <button
                disabled
                className="w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white rounded-jem font-bold flex items-center justify-center gap-2 opacity-50 cursor-not-allowed text-sm"
            >
                <Loader2 className="w-4 h-4 animate-spin" />
                PREPARANDO COMPROVANTE...
            </button>
        ),
    }
);

export function PDFDownloadButton(props: PDFDownloadButtonProps) {
    const filename = `Comprovante_Inscricao_JEM_2026_${props.school.inep_code}.pdf`;

    return (
        <PDFDownloadLink
            document={<ComprovanteInscricaoPDF {...props} />}
            fileName={filename}
            className="w-full sm:w-auto"
        >
            {({ loading }) => (
                <button
                    disabled={loading}
                    className="w-full sm:w-auto px-6 py-3 bg-emerald-600 text-white rounded-jem font-bold flex items-center justify-center gap-2 text-sm shadow-md hover:bg-emerald-700 hover:shadow-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            GERANDO PDF...
                        </>
                    ) : (
                        <>
                            <Download className="w-4 h-4" />
                            BAIXAR COMPROVANTE OFICIAL
                        </>
                    )}
                </button>
            )}
        </PDFDownloadLink>
    );
}
