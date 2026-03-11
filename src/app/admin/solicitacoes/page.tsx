"use client";

import React, { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/AdminLayout";
import { motion, AnimatePresence } from "framer-motion";
import {
    ClipboardList, Clock, CheckCircle2, XCircle, Eye,
    Loader2, AlertCircle, Search, FileText, User,
    Mail, Phone, Calendar, Globe, ChevronDown, ChevronUp,
    Copy, Check
} from "lucide-react";
import { supabase, getSession } from "@/lib/supabase";

interface RegistrationRequest {
    id: string;
    inep_code: string;
    school_name: string;
    manager_name: string;
    manager_email: string;
    manager_phone: string | null;
    document_path: string | null;
    term_path: string | null;
    status: string;
    rejection_reason: string | null;
    ip_address: string | null;
    requested_at: string;
    reviewed_at: string | null;
    created_at: string;
}

type FilterStatus = "all" | "pending" | "approved" | "rejected";

export default function SolicitacoesPage() {
    const [requests, setRequests] = useState<RegistrationRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<FilterStatus>("pending");
    const [expandedId, setExpandedId] = useState<string | null>(null);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [rejectingId, setRejectingId] = useState<string | null>(null);
    const [rejectReason, setRejectReason] = useState("");
    const [copiedLink, setCopiedLink] = useState<string | null>(null);
    const [approvalLinks, setApprovalLinks] = useState<Record<string, string>>({});

    const fetchRequests = useCallback(async () => {
        setLoading(true);
        let query = supabase
            .from("registration_requests")
            .select("*")
            .order("requested_at", { ascending: false });

        if (filter !== "all") {
            query = query.eq("status", filter);
        }

        const { data, error } = await query;

        if (!error && data) {
            setRequests(data as RegistrationRequest[]);
        }
        setLoading(false);
    }, [filter]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    // Get document signed URL
    async function getDocumentUrl(path: string): Promise<string | null> {
        const { data } = await supabase.storage
            .from("registration-documents")
            .createSignedUrl(path, 300); // 5 min
        return data?.signedUrl || null;
    }

    async function handleViewDocument(path: string | null) {
        if (!path) return;
        const url = await getDocumentUrl(path);
        if (url) window.open(url, "_blank");
    }

    // Approve
    async function handleApprove(requestId: string) {
        setActionLoading(requestId);
        try {
            const { data: { session } } = await getSession();
            const res = await fetch("/api/admin/approve-registration", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
                },
                body: JSON.stringify({ request_id: requestId }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(`Erro: ${data.error}`);
                return;
            }

            // Store the activation link
            setApprovalLinks((prev) => ({
                ...prev,
                [requestId]: data.activation_link,
            }));

            await fetchRequests();
        } catch {
            alert("Erro de conexão.");
        } finally {
            setActionLoading(null);
        }
    }

    // Reject
    async function handleReject(requestId: string) {
        setActionLoading(requestId);
        try {
            const { data: { session } } = await getSession();
            const res = await fetch("/api/admin/reject-registration", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
                },
                body: JSON.stringify({
                    request_id: requestId,
                    reason: rejectReason || undefined,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(`Erro: ${data.error}`);
                return;
            }

            setRejectingId(null);
            setRejectReason("");
            await fetchRequests();
        } catch {
            alert("Erro de conexão.");
        } finally {
            setActionLoading(null);
        }
    }

    function copyToClipboard(text: string, id: string) {
        navigator.clipboard.writeText(text);
        setCopiedLink(id);
        setTimeout(() => setCopiedLink(null), 2000);
    }

    const statusConfig = {
        pending: { label: "Pendente", color: "bg-amber-100 text-amber-700", icon: Clock },
        approved: { label: "Aprovada", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
        rejected: { label: "Rejeitada", color: "bg-red-100 text-red-700", icon: XCircle },
    };

    const counts = {
        pending: requests.length,
        all: requests.length,
    };

    return (
        <AdminLayout title="Solicitações de Cadastro" subtitle="Gerencie as solicitações de acesso ao sistema">
            {/* Filter Tabs */}
            <div className="flex gap-2 mb-6">
                {([
                    { key: "pending", label: "Pendentes" },
                    { key: "approved", label: "Aprovadas" },
                    { key: "rejected", label: "Rejeitadas" },
                    { key: "all", label: "Todas" },
                ] as { key: FilterStatus; label: string }[]).map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setFilter(tab.key)}
                        className={`px-4 py-2 rounded-jem text-sm font-bold transition-all cursor-pointer ${
                            filter === tab.key
                                ? "bg-primary text-white shadow-md"
                                : "bg-white text-slate-500 border border-slate-200 hover:border-primary hover:text-primary"
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center py-20">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
            )}

            {/* Empty State */}
            {!loading && requests.length === 0 && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-jem p-12 text-center">
                    <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">
                        Nenhuma solicitação {filter !== "all" ? statusConfig[filter as keyof typeof statusConfig]?.label?.toLowerCase() : ""} encontrada.
                    </p>
                </div>
            )}

            {/* Request Cards */}
            <div className="space-y-4">
                <AnimatePresence>
                    {requests.map((req) => {
                        const config = statusConfig[req.status as keyof typeof statusConfig] || statusConfig.pending;
                        const isExpanded = expandedId === req.id;

                        return (
                            <motion.div
                                key={req.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="bg-white rounded-xl border border-slate-200 shadow-jem overflow-hidden"
                            >
                                {/* Card Header */}
                                <div
                                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                                    onClick={() => setExpandedId(isExpanded ? null : req.id)}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`px-3 py-1.5 rounded-full text-xs font-bold ${config.color}`}>
                                            <config.icon className="w-3.5 h-3.5 inline mr-1" />
                                            {config.label}
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-slate-900">
                                                {req.school_name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                INEP: {req.inep_code} • {req.manager_name}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-slate-400">
                                            {new Date(req.requested_at).toLocaleDateString("pt-BR")}
                                        </span>
                                        {isExpanded ? (
                                            <ChevronUp className="w-4 h-4 text-slate-400" />
                                        ) : (
                                            <ChevronDown className="w-4 h-4 text-slate-400" />
                                        )}
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="px-5 pb-5 border-t border-slate-100">
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                    {/* Info */}
                                                    <div className="space-y-3">
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <User className="w-4 h-4 text-slate-400" />
                                                            <span className="text-slate-700">{req.manager_name}</span>
                                                        </div>
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <Mail className="w-4 h-4 text-slate-400" />
                                                            <span className="text-slate-700">{req.manager_email}</span>
                                                        </div>
                                                        {req.manager_phone && (
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <Phone className="w-4 h-4 text-slate-400" />
                                                                <span className="text-slate-700">{req.manager_phone}</span>
                                                            </div>
                                                        )}
                                                        <div className="flex items-center gap-2 text-sm">
                                                            <Calendar className="w-4 h-4 text-slate-400" />
                                                            <span className="text-slate-700">
                                                                {new Date(req.requested_at).toLocaleString("pt-BR")}
                                                            </span>
                                                        </div>
                                                        {req.ip_address && (
                                                            <div className="flex items-center gap-2 text-sm">
                                                                <Globe className="w-4 h-4 text-slate-400" />
                                                                <span className="text-slate-500 text-xs font-mono">
                                                                    {req.ip_address}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    {/* Documents */}
                                                    <div className="space-y-3">
                                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                                            Documentos
                                                        </p>
                                                        <button
                                                            onClick={() => handleViewDocument(req.document_path)}
                                                            disabled={!req.document_path}
                                                            className="flex items-center gap-2 text-sm text-primary hover:text-emerald-700 font-medium transition-colors cursor-pointer disabled:text-slate-300 disabled:cursor-not-allowed"
                                                        >
                                                            <FileText className="w-4 h-4" />
                                                            Documento de Identificação
                                                            <Eye className="w-3 h-3" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleViewDocument(req.term_path)}
                                                            disabled={!req.term_path}
                                                            className="flex items-center gap-2 text-sm text-primary hover:text-emerald-700 font-medium transition-colors cursor-pointer disabled:text-slate-300 disabled:cursor-not-allowed"
                                                        >
                                                            <FileText className="w-4 h-4" />
                                                            Termo de Responsabilidade
                                                            <Eye className="w-3 h-3" />
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Rejection Reason */}
                                                {req.status === "rejected" && req.rejection_reason && (
                                                    <div className="mt-4 bg-red-50 border border-red-200 rounded-jem p-3">
                                                        <p className="text-xs font-bold text-red-600 mb-1">
                                                            Motivo da Rejeição:
                                                        </p>
                                                        <p className="text-sm text-red-700">{req.rejection_reason}</p>
                                                    </div>
                                                )}

                                                {/* Approval Link */}
                                                {approvalLinks[req.id] && (
                                                    <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-jem p-4">
                                                        <p className="text-xs font-bold text-emerald-700 mb-2">
                                                            ✅ Conta aprovada! Link de ativação:
                                                        </p>
                                                        <div className="flex items-center gap-2">
                                                            <code className="flex-1 text-xs bg-white px-3 py-2 rounded border border-emerald-200 text-slate-700 truncate">
                                                                {approvalLinks[req.id]}
                                                            </code>
                                                            <button
                                                                onClick={() => copyToClipboard(approvalLinks[req.id], req.id)}
                                                                className="p-2 bg-primary text-white rounded-jem hover:bg-emerald-700 transition-colors cursor-pointer"
                                                            >
                                                                {copiedLink === req.id ? (
                                                                    <Check className="w-4 h-4" />
                                                                ) : (
                                                                    <Copy className="w-4 h-4" />
                                                                )}
                                                            </button>
                                                        </div>
                                                        <p className="text-[11px] text-emerald-600 mt-2">
                                                            Envie este link para {req.manager_email}. Válido por 24 horas.
                                                        </p>
                                                    </div>
                                                )}

                                                {/* Actions */}
                                                {req.status === "pending" && (
                                                    <div className="mt-5 pt-4 border-t border-slate-100">
                                                        {rejectingId === req.id ? (
                                                            <div className="space-y-3">
                                                                <textarea
                                                                    value={rejectReason}
                                                                    onChange={(e) => setRejectReason(e.target.value)}
                                                                    placeholder="Motivo da rejeição (opcional)"
                                                                    className="w-full p-3 border border-slate-200 rounded-jem text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-300 resize-none"
                                                                    rows={2}
                                                                />
                                                                <div className="flex gap-3">
                                                                    <button
                                                                        onClick={() => handleReject(req.id)}
                                                                        disabled={actionLoading === req.id}
                                                                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-sm font-bold rounded-jem hover:bg-red-700 transition-all cursor-pointer disabled:opacity-50"
                                                                    >
                                                                        {actionLoading === req.id ? (
                                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                                        ) : (
                                                                            <XCircle className="w-4 h-4" />
                                                                        )}
                                                                        Confirmar Rejeição
                                                                    </button>
                                                                    <button
                                                                        onClick={() => {
                                                                            setRejectingId(null);
                                                                            setRejectReason("");
                                                                        }}
                                                                        className="px-4 py-2 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                                                                    >
                                                                        Cancelar
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex gap-3">
                                                                <button
                                                                    onClick={() => handleApprove(req.id)}
                                                                    disabled={actionLoading === req.id}
                                                                    className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-bold rounded-jem hover:bg-emerald-700 transition-all shadow-md cursor-pointer disabled:opacity-50"
                                                                >
                                                                    {actionLoading === req.id ? (
                                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                                    ) : (
                                                                        <CheckCircle2 className="w-4 h-4" />
                                                                    )}
                                                                    Aprovar Cadastro
                                                                </button>
                                                                <button
                                                                    onClick={() => setRejectingId(req.id)}
                                                                    disabled={actionLoading === req.id}
                                                                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-red-600 text-sm font-bold rounded-jem border border-red-200 hover:bg-red-50 transition-all cursor-pointer disabled:opacity-50"
                                                                >
                                                                    <XCircle className="w-4 h-4" />
                                                                    Rejeitar
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>
        </AdminLayout>
    );
}
