"use client";

import React, { useState } from "react";
import Papa from "papaparse";
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { AdminLayout } from "@/components/AdminLayout";

export default function ImportEscolasPage() {
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [errorMsg, setErrorMsg] = useState("");

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setErrorMsg("");
        setResult(null);

        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                const schools = results.data;
                try {
                    const response = await fetch("/api/admin/import-schools", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ schools }),
                    });

                    const data = await response.json();
                    if (!response.ok) {
                        setErrorMsg(data.error || "Erro ao processar as escolas");
                    } else {
                        setResult(data);
                    }
                } catch (err: any) {
                    setErrorMsg("Erro na comunicação com o servidor");
                } finally {
                    setLoading(false);
                }
            },
            error: (err) => {
                setErrorMsg(`Erro ao ler CSV: ${err.message}`);
                setLoading(false);
            }
        });
    };

    return (
        <AdminLayout title="Painel Admin - Escolas" subtitle="Importação em Lote via CSV">
            <div className="bg-white rounded-jem border border-slate-200 shadow-jem p-8 max-w-2xl mx-auto mt-10">
                <div className="text-center mb-6">
                    <UploadCloud className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-primary mb-2">Importar Lista de Escolas</h2>
                    <p className="text-slate-500 text-sm">
                        Faça o upload do arquivo CSV `Análise - Tabela da lista das escolas - Detalhado.csv`.
                        O sistema criará o acesso para cada escola automaticamente.
                    </p>
                </div>

                <div className="border-2 border-dashed border-emerald-300 rounded-jem p-8 text-center bg-emerald-50 hover:bg-emerald-100 transition-colors">
                    <input
                        type="file"
                        accept=".csv"
                        id="csv-upload"
                        className="hidden"
                        onChange={handleFileUpload}
                        disabled={loading}
                    />
                    <label
                        htmlFor="csv-upload"
                        className={`cursor-pointer font-bold text-emerald-800 ${loading ? "opacity-50" : ""}`}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin" /> Processando Arquivo...
                            </span>
                        ) : (
                            "CLIQUE AQUI PARA SELECIONAR SEU ARQUIVO CSV"
                        )}
                    </label>
                </div>

                {errorMsg && (
                    <div className="mt-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-jem flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="font-bold text-sm">Erro ao importar</p>
                            <p className="text-xs mt-1">{errorMsg}</p>
                            <p className="text-xs mt-3 font-semibold">
                                Dica: Lembre-se de criar a chave SUPABASE_SERVICE_ROLE_KEY no arquivo .env.local
                            </p>
                        </div>
                    </div>
                )}

                {result && (
                    <div className="mt-6 p-5 bg-slate-50 border border-slate-200 rounded-jem">
                        <div className="flex items-center gap-2 text-emerald-600 font-bold mb-4">
                            <CheckCircle2 className="w-5 h-5" />
                            Importação Concluída
                        </div>
                        <ul className="space-y-2 text-sm text-slate-700">
                            <li><span className="font-semibold text-emerald-600">Sucessos:</span> {result.success} escolas cadastradas/atualizadas</li>
                            <li><span className="font-semibold text-red-600">Falhas:</span> {result.failed} escolas</li>
                        </ul>

                        {result.errors && result.errors.length > 0 && (
                            <div className="mt-4 max-h-40 overflow-y-auto border-t border-slate-200 pt-3">
                                <p className="text-xs font-bold text-slate-500 mb-2">Logs de Erro:</p>
                                {result.errors.map((e: any, i: number) => (
                                    <p key={i} className="text-xs text-red-600 mb-1">
                                        [{e.inep}] {e.name}: {e.error}
                                    </p>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
