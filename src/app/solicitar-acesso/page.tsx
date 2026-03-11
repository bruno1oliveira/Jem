"use client";

import React, { useState, useCallback } from "react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { motion, AnimatePresence } from "framer-motion";
import {
    Hash, User, Mail, Phone, FileText, Upload, CheckCircle2,
    AlertCircle, Loader2, ArrowRight, ArrowLeft, Search,
    ShieldCheck, Building2, X
} from "lucide-react";

type Step = 1 | 2 | 3 | 4;

interface SchoolInfo {
    school_name: string;
    inep_code: string;
}

export default function SolicitarAcessoPage() {
    // Step control
    const [step, setStep] = useState<Step>(1);

    // Step 1 - INEP
    const [inepCode, setInepCode] = useState("");
    const [schoolInfo, setSchoolInfo] = useState<SchoolInfo | null>(null);
    const [inepLoading, setInepLoading] = useState(false);
    const [inepError, setInepError] = useState("");

    // Step 2 - Manager data
    const [managerName, setManagerName] = useState("");
    const [managerEmail, setManagerEmail] = useState("");
    const [managerPhone, setManagerPhone] = useState("");

    // Step 3 - Documents
    const [documentFile, setDocumentFile] = useState<File | null>(null);
    const [termFile, setTermFile] = useState<File | null>(null);

    // Step 4 - Submission
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // ──── INEP VALIDATION ────
    async function handleSearchInep() {
        if (inepCode.length !== 8) {
            setInepError("O Código INEP deve conter 8 dígitos.");
            return;
        }

        setInepLoading(true);
        setInepError("");
        setSchoolInfo(null);

        try {
            const res = await fetch("/api/registration/validate-inep", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ inep_code: inepCode }),
            });

            const data = await res.json();

            if (!res.ok) {
                setInepError(data.error || "Erro ao validar INEP.");
                return;
            }

            if (!data.valid) {
                setInepError(data.message);
                return;
            }

            setSchoolInfo({
                school_name: data.school_name,
                inep_code: data.inep_code,
            });
        } catch {
            setInepError("Erro de conexão. Tente novamente.");
        } finally {
            setInepLoading(false);
        }
    }

    // ──── PHONE MASK ────
    function handlePhoneChange(value: string) {
        const digits = value.replace(/\D/g, "").slice(0, 11);
        let masked = digits;
        if (digits.length > 7) {
            masked = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
        } else if (digits.length > 2) {
            masked = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
        }
        setManagerPhone(masked);
    }

    // ──── FILE HANDLERS ────
    function handleFileSelect(
        e: React.ChangeEvent<HTMLInputElement>,
        setter: (f: File | null) => void
    ) {
        const file = e.target.files?.[0];
        if (!file) return;

        const maxSize = 5 * 1024 * 1024; // 5MB
        if (file.size > maxSize) {
            alert("Arquivo muito grande. O limite é de 5MB.");
            return;
        }

        const allowed = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
        if (!allowed.includes(file.type)) {
            alert("Formato não permitido. Envie PDF, JPG, PNG ou WebP.");
            return;
        }

        setter(file);
    }

    // ──── SUBMIT ────
    async function handleSubmit() {
        setSubmitting(true);
        setSubmitError("");

        try {
            const formData = new FormData();
            formData.append("inep_code", inepCode);
            formData.append("school_name", schoolInfo!.school_name);
            formData.append("manager_name", managerName);
            formData.append("manager_email", managerEmail);
            formData.append("manager_phone", managerPhone);
            formData.append("document_file", documentFile!);
            formData.append("term_file", termFile!);

            const res = await fetch("/api/registration/submit", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                setSubmitError(data.error || "Erro ao enviar solicitação.");
                return;
            }

            setSubmitted(true);
        } catch {
            setSubmitError("Erro de conexão. Tente novamente.");
        } finally {
            setSubmitting(false);
        }
    }

    // ──── STEP VALIDATION ────
    const canProceedStep2 = !!schoolInfo;
    const canProceedStep3 =
        managerName.trim().length >= 3 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(managerEmail);
    const canProceedStep4 = !!documentFile && !!termFile;

    // ──── STEP INDICATOR ────
    const steps = [
        { num: 1, label: "Escola" },
        { num: 2, label: "Gestor" },
        { num: 3, label: "Documentos" },
        { num: 4, label: "Confirmação" },
    ];

    // ──── SUCCESS VIEW ────
    if (submitted) {
        return (
            <div className="min-h-screen flex flex-col bg-slate-50">
                <PublicNavbar />
                <div className="flex-1 flex items-center justify-center p-8">
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="w-full max-w-lg text-center"
                    >
                        <div className="bg-white rounded-xl shadow-jem border border-slate-200 p-10">
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.2 }}
                                className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6"
                            >
                                <CheckCircle2 className="w-10 h-10 text-primary" />
                            </motion.div>
                            <h1 className="text-2xl font-display font-bold text-slate-900 mb-3">
                                Solicitação Enviada!
                            </h1>
                            <p className="text-slate-500 text-sm leading-relaxed mb-6">
                                Sua solicitação de cadastro foi enviada com sucesso e será analisada
                                pela Secretaria de Esportes de Caraguatatuba.
                                Você receberá um e-mail em <strong>{managerEmail}</strong> com
                                as instruções para acessar o sistema assim que sua conta for aprovada.
                            </p>
                            <div className="bg-amber-50 border border-amber-200 rounded-jem p-4 text-left">
                                <p className="text-xs text-amber-700 font-medium">
                                    ⏳ O prazo médio de análise é de 1 a 3 dias úteis.
                                    Caso não receba retorno, entre em contato com a Secretaria.
                                </p>
                            </div>
                            <a
                                href="/login"
                                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-emerald-700 transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4" />
                                Voltar para o Login
                            </a>
                        </div>
                    </motion.div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-50">
            <PublicNavbar />

            <div className="flex-1 flex items-center justify-center p-8">
                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="w-full max-w-2xl"
                >
                    <div className="bg-white rounded-xl shadow-jem border border-slate-200 overflow-hidden">
                        {/* Header */}
                        <div className="bg-primary p-6 text-white text-center">
                            <motion.div
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring" }}
                                className="w-14 h-14 bg-accent rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg"
                            >
                                <ShieldCheck className="w-7 h-7 text-primary" />
                            </motion.div>
                            <h1 className="text-2xl font-display font-bold">
                                Solicitar Acesso ao Sistema
                            </h1>
                            <p className="text-emerald-200 text-sm mt-1">
                                JEM 2026 — Jogos Esportivos Municipais
                            </p>
                        </div>

                        {/* Step Indicator */}
                        <div className="px-6 pt-6">
                            <div className="flex items-center justify-between mb-6">
                                {steps.map((s, i) => (
                                    <React.Fragment key={s.num}>
                                        <div className="flex flex-col items-center gap-1.5">
                                            <div
                                                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                                                    step >= s.num
                                                        ? "bg-primary text-white shadow-md"
                                                        : "bg-slate-100 text-slate-400"
                                                }`}
                                            >
                                                {step > s.num ? (
                                                    <CheckCircle2 className="w-5 h-5" />
                                                ) : (
                                                    s.num
                                                )}
                                            </div>
                                            <span
                                                className={`text-[10px] font-bold uppercase tracking-wider ${
                                                    step >= s.num ? "text-primary" : "text-slate-400"
                                                }`}
                                            >
                                                {s.label}
                                            </span>
                                        </div>
                                        {i < steps.length - 1 && (
                                            <div
                                                className={`flex-1 h-0.5 mx-2 rounded-full transition-all ${
                                                    step > s.num ? "bg-primary" : "bg-slate-200"
                                                }`}
                                            />
                                        )}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>

                        {/* Step Content */}
                        <div className="px-6 pb-6">
                            <AnimatePresence mode="wait">
                                {/* ──── STEP 1: INEP ──── */}
                                {step === 1 && (
                                    <motion.div
                                        key="step1"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                                Código INEP da Escola
                                            </label>
                                            <div className="flex gap-3">
                                                <div className="relative group flex-1">
                                                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                    <input
                                                        type="text"
                                                        inputMode="numeric"
                                                        value={inepCode}
                                                        onChange={(e) => {
                                                            setInepCode(e.target.value.replace(/\D/g, "").slice(0, 8));
                                                            setSchoolInfo(null);
                                                            setInepError("");
                                                        }}
                                                        placeholder="12345678"
                                                        maxLength={8}
                                                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm font-mono tracking-widest"
                                                    />
                                                </div>
                                                <button
                                                    onClick={handleSearchInep}
                                                    disabled={inepCode.length !== 8 || inepLoading}
                                                    className="btn-primary flex items-center gap-2 px-5 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {inepLoading ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Search className="w-4 h-4" />
                                                    )}
                                                    Buscar
                                                </button>
                                            </div>
                                            <p className="mt-1 text-[11px] text-slate-400">
                                                O código INEP possui 8 dígitos numéricos. Consulte o INEP no site do MEC se necessário.
                                            </p>
                                        </div>

                                        {inepError && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-jem p-4"
                                            >
                                                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                                                <p className="text-sm text-red-700 font-medium">{inepError}</p>
                                            </motion.div>
                                        )}

                                        {schoolInfo && (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="bg-emerald-50 border border-emerald-200 rounded-jem p-5"
                                            >
                                                <div className="flex items-center gap-3 mb-2">
                                                    <Building2 className="w-5 h-5 text-primary" />
                                                    <span className="text-xs font-bold uppercase tracking-wider text-primary">
                                                        Escola Identificada
                                                    </span>
                                                </div>
                                                <p className="text-lg font-bold text-slate-900">
                                                    {schoolInfo.school_name}
                                                </p>
                                                <p className="text-xs text-slate-500 mt-1">
                                                    INEP: {schoolInfo.inep_code}
                                                </p>
                                            </motion.div>
                                        )}

                                        <div className="flex justify-end pt-2">
                                            <button
                                                onClick={() => setStep(2)}
                                                disabled={!canProceedStep2}
                                                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Próximo
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ──── STEP 2: MANAGER DATA ──── */}
                                {step === 2 && (
                                    <motion.div
                                        key="step2"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="bg-slate-50 border border-slate-200 rounded-jem p-4">
                                            <p className="text-xs text-slate-500">
                                                <strong className="text-primary">
                                                    {schoolInfo!.school_name}
                                                </strong>{" "}
                                                — INEP: {schoolInfo!.inep_code}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                                Nome do Diretor / Gestor
                                            </label>
                                            <div className="relative group">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    type="text"
                                                    value={managerName}
                                                    onChange={(e) => setManagerName(e.target.value)}
                                                    placeholder="Nome completo do responsável"
                                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                                E-mail de Contato
                                            </label>
                                            <div className="relative group">
                                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    type="email"
                                                    value={managerEmail}
                                                    onChange={(e) => setManagerEmail(e.target.value)}
                                                    placeholder="email@exemplo.com"
                                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                                />
                                            </div>
                                            <p className="mt-1 text-[11px] text-slate-400">
                                                Será utilizado para envio do link de ativação da conta.
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                                WhatsApp (Opcional)
                                            </label>
                                            <div className="relative group">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                                                <input
                                                    type="tel"
                                                    value={managerPhone}
                                                    onChange={(e) => handlePhoneChange(e.target.value)}
                                                    placeholder="(12) 99999-9999"
                                                    className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-jem focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm text-sm"
                                                />
                                            </div>
                                        </div>

                                        <div className="flex justify-between pt-2">
                                            <button
                                                onClick={() => setStep(1)}
                                                className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors cursor-pointer"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Voltar
                                            </button>
                                            <button
                                                onClick={() => setStep(3)}
                                                disabled={!canProceedStep3}
                                                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Próximo
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ──── STEP 3: DOCUMENTS ──── */}
                                {step === 3 && (
                                    <motion.div
                                        key="step3"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="bg-amber-50 border border-amber-200 rounded-jem p-4">
                                            <p className="text-xs text-amber-700 font-medium leading-relaxed">
                                                📎 Envie os documentos abaixo para validação. Aceitamos arquivos PDF, JPG, PNG ou WebP com até 5MB cada.
                                            </p>
                                        </div>

                                        {/* Document Upload */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                                Documento Oficial (RG ou Ato de Nomeação)
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    id="doc-upload"
                                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                                    onChange={(e) => handleFileSelect(e, setDocumentFile)}
                                                    className="hidden"
                                                />
                                                <label
                                                    htmlFor="doc-upload"
                                                    className={`flex items-center gap-3 p-4 border-2 border-dashed rounded-jem cursor-pointer transition-all ${
                                                        documentFile
                                                            ? "border-emerald-300 bg-emerald-50"
                                                            : "border-slate-300 hover:border-primary hover:bg-slate-50"
                                                    }`}
                                                >
                                                    {documentFile ? (
                                                        <>
                                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-bold text-slate-900 truncate">
                                                                    {documentFile.name}
                                                                </p>
                                                                <p className="text-[11px] text-slate-400">
                                                                    {(documentFile.size / 1024 / 1024).toFixed(2)} MB
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    setDocumentFile(null);
                                                                }}
                                                                className="text-slate-400 hover:text-red-500 transition-colors"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Upload className="w-5 h-5 text-slate-400" />
                                                            <span className="text-sm font-medium text-slate-500">
                                                                Clique para selecionar o documento
                                                            </span>
                                                        </>
                                                    )}
                                                </label>
                                            </div>
                                        </div>

                                        {/* Term Upload */}
                                        <div>
                                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                                                Termo de Responsabilidade Assinado
                                            </label>
                                            <div className="bg-slate-50 border border-slate-200 rounded-jem p-3 mb-3">
                                                <p className="text-xs text-slate-500 leading-relaxed">
                                                    📄 Baixe o{" "}
                                                    <a
                                                        href="#"
                                                        className="text-primary font-bold hover:underline"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            alert("Funcionalidade de geração do PDF do Termo será implementada em breve.");
                                                        }}
                                                    >
                                                        Termo de Responsabilidade
                                                    </a>
                                                    , imprima, assine e digitalize para anexar abaixo.
                                                </p>
                                            </div>
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    id="term-upload"
                                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                                    onChange={(e) => handleFileSelect(e, setTermFile)}
                                                    className="hidden"
                                                />
                                                <label
                                                    htmlFor="term-upload"
                                                    className={`flex items-center gap-3 p-4 border-2 border-dashed rounded-jem cursor-pointer transition-all ${
                                                        termFile
                                                            ? "border-emerald-300 bg-emerald-50"
                                                            : "border-slate-300 hover:border-primary hover:bg-slate-50"
                                                    }`}
                                                >
                                                    {termFile ? (
                                                        <>
                                                            <CheckCircle2 className="w-5 h-5 text-primary shrink-0" />
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-bold text-slate-900 truncate">
                                                                    {termFile.name}
                                                                </p>
                                                                <p className="text-[11px] text-slate-400">
                                                                    {(termFile.size / 1024 / 1024).toFixed(2)} MB
                                                                </p>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    setTermFile(null);
                                                                }}
                                                                className="text-slate-400 hover:text-red-500 transition-colors"
                                                            >
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Upload className="w-5 h-5 text-slate-400" />
                                                            <span className="text-sm font-medium text-slate-500">
                                                                Clique para selecionar o termo assinado
                                                            </span>
                                                        </>
                                                    )}
                                                </label>
                                            </div>
                                        </div>

                                        <div className="flex justify-between pt-2">
                                            <button
                                                onClick={() => setStep(2)}
                                                className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors cursor-pointer"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Voltar
                                            </button>
                                            <button
                                                onClick={() => setStep(4)}
                                                disabled={!canProceedStep4}
                                                className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Revisar
                                                <ArrowRight className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {/* ──── STEP 4: CONFIRMATION ──── */}
                                {step === 4 && (
                                    <motion.div
                                        key="step4"
                                        initial={{ x: 20, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        exit={{ x: -20, opacity: 0 }}
                                        className="space-y-5"
                                    >
                                        <div className="bg-slate-50 border border-slate-200 rounded-jem divide-y divide-slate-200">
                                            <div className="p-4">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                                    Escola
                                                </p>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {schoolInfo!.school_name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    INEP: {schoolInfo!.inep_code}
                                                </p>
                                            </div>
                                            <div className="p-4">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                                    Gestor Responsável
                                                </p>
                                                <p className="text-sm font-bold text-slate-900">
                                                    {managerName}
                                                </p>
                                                <p className="text-xs text-slate-500">{managerEmail}</p>
                                                {managerPhone && (
                                                    <p className="text-xs text-slate-500">{managerPhone}</p>
                                                )}
                                            </div>
                                            <div className="p-4">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                                    Documentos Anexados
                                                </p>
                                                <div className="flex flex-col gap-1.5 mt-1">
                                                    <div className="flex items-center gap-2 text-xs text-slate-700">
                                                        <FileText className="w-3.5 h-3.5 text-primary" />
                                                        {documentFile!.name}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs text-slate-700">
                                                        <FileText className="w-3.5 h-3.5 text-primary" />
                                                        {termFile!.name}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {submitError && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                className="flex items-center gap-3 bg-red-50 border border-red-200 rounded-jem p-4"
                                            >
                                                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                                                <p className="text-sm text-red-700 font-medium">{submitError}</p>
                                            </motion.div>
                                        )}

                                        <div className="bg-amber-50 border border-amber-200 rounded-jem p-4">
                                            <p className="text-xs text-amber-700 font-medium leading-relaxed">
                                                Ao enviar, você declara que as informações prestadas são
                                                verdadeiras e que possui autorização para representar a escola
                                                indicada.
                                            </p>
                                        </div>

                                        <div className="flex justify-between pt-2">
                                            <button
                                                onClick={() => setStep(3)}
                                                disabled={submitting}
                                                className="flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
                                            >
                                                <ArrowLeft className="w-4 h-4" />
                                                Voltar
                                            </button>
                                            <button
                                                onClick={handleSubmit}
                                                disabled={submitting}
                                                className="bg-primary text-white font-bold py-3 px-8 rounded-jem hover:bg-emerald-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                {submitting ? (
                                                    <>
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        ENVIANDO...
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShieldCheck className="w-4 h-4" />
                                                        ENVIAR SOLICITAÇÃO
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </motion.div>
            </div>

            <footer className="border-t border-slate-200 py-4 px-6 text-center bg-white">
                <p className="text-xs text-slate-400">
                    © 2026 JEM - Jogos Esportivos Municipais • Secretaria de Esportes e Recreação de Caraguatatuba
                </p>
            </footer>
        </div>
    );
}
