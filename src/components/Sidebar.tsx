"use client";

import React from "react";
import {
    LayoutDashboard,
    UserPlus,
    GraduationCap,
    FileText,
    Settings,
    HelpCircle,
    LogOut,
    ChevronRight,
    ClipboardList
} from "lucide-react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useRouter, usePathname } from "next/navigation";
import { signOut } from "@/lib/supabase";
import Link from "next/link";

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", href: "/" },
    { icon: ClipboardList, label: "Solicitações", href: "/admin/solicitacoes" },
    { icon: UserPlus, label: "Inscrições", href: "/painel/inscricoes" },
    { icon: GraduationCap, label: "Escolas", href: "/painel/escolas/1" },
    { icon: FileText, label: "Relatórios", href: "#" },
    { icon: Settings, label: "Configurações", href: "#" },
];

export function Sidebar() {
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = async () => {
        await signOut();
        router.push("/login");
    };

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-primary text-white flex flex-col shadow-xl z-50">
            <div className="p-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-accent rounded-jem flex items-center justify-center shadow-lg transform rotate-3">
                        <span className="font-display font-bold text-primary text-xl">J</span>
                    </div>
                    <div>
                        <h1 className="font-display font-bold text-2xl leading-none">JEM 2026</h1>
                        <p className="text-[10px] uppercase tracking-widest opacity-70">Maranhão</p>
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2">
                {menuItems.map((item, index) => {
                    const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-jem transition-all duration-200 group relative cursor-pointer",
                                isActive ? "bg-white/10 shadow-sm" : "hover:bg-white/5"
                            )}
                        >
                            <item.icon className={cn("w-5 h-5 transition-transform duration-200 group-hover:scale-110", isActive ? "text-accent" : "text-emerald-200")} />
                            <span className="font-medium">{item.label}</span>
                            {isActive && (
                                <motion.div
                                    layoutId="active-indicator"
                                    className="absolute left-0 w-1 h-6 bg-accent rounded-r-full"
                                />
                            )}
                            <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-50 transition-all duration-200" />
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 mt-auto">
                <div className="bg-emerald-900/50 rounded-jem p-4 mb-4 border border-white/5">
                    <p className="text-xs font-medium text-emerald-200 mb-1">Suporte</p>
                    <a href="#" className="flex items-center gap-2 text-sm hover:text-accent transition-colors">
                        <HelpCircle className="w-4 h-4" />
                        Central de Ajuda
                    </a>
                </div>

                <button
                    onClick={handleLogout}
                    className="flex items-center gap-3 px-4 py-3 w-full hover:bg-white/5 rounded-jem transition-colors border border-transparent hover:border-white/10 group cursor-pointer"
                >
                    <LogOut className="w-5 h-5 text-emerald-300 group-hover:text-amber-400 transition-colors" />
                    <span className="font-medium">Sair</span>
                </button>
            </div>
        </aside>
    );
}
