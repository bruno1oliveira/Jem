"use client";

import React, { useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import { Search, Bell, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/supabase";

interface AdminLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
    const [loadingAuth, setLoadingAuth] = useState(true);
    const router = useRouter();

    useEffect(() => {
        async function checkAuth() {
            const { data: { session } } = await getSession();
            if (!session) {
                router.replace("/login");
            } else {
                setLoadingAuth(false);
            }
        }
        checkAuth();
    }, [router]);

    if (loadingAuth) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex min-h-screen bg-slate-50 overflow-x-hidden">
            <Sidebar />

            <main className="flex-1 ml-64 p-8">
                <header className="flex items-center justify-between mb-10">
                    <div>
                        <h2 className="text-3xl font-display font-bold text-slate-900 leading-tight">{title}</h2>
                        {subtitle && (
                            <p className="text-slate-500 font-medium mt-0.5">{subtitle}</p>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative group hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Buscar..."
                                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-jem w-64 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
                            />
                        </div>

                        <button className="p-2 bg-white border border-slate-200 rounded-jem text-slate-600 hover:text-primary hover:border-primary transition-all relative shadow-sm cursor-pointer">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-amber-500 rounded-full border-2 border-white" />
                        </button>

                        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-900 leading-none">Admin JEM</p>
                                <p className="text-[10px] uppercase tracking-tighter text-slate-400 font-bold">Gestor Municipal</p>
                            </div>
                            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-jem flex items-center justify-center text-white font-bold shadow-md">
                                AJ
                            </div>
                        </div>
                    </div>
                </header>

                {children}
            </main>
        </div>
    );
}
