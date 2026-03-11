"use client";

import React from "react";
import Link from "next/link";

const navLinks = [
    { label: "Início", href: "/" },
    { label: "Sobre o JEM", href: "#sobre" },
    { label: "Regulamento", href: "#regulamento" },
    { label: "Contato", href: "#contato" },
];

export function PublicNavbar() {
    return (
        <nav className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-6 flex items-center justify-between h-16">
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 bg-primary rounded-jem flex items-center justify-center shadow-sm group-hover:rotate-3 transition-transform">
                        <span className="font-display font-bold text-white text-sm">J</span>
                    </div>
                    <span className="font-display font-bold text-lg text-slate-900">JEM 2026</span>
                </Link>

                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.label}
                            href={link.href}
                            className="text-sm font-semibold text-slate-600 hover:text-primary transition-colors relative after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-primary after:transition-all hover:after:w-full"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                <Link
                    href="/login"
                    className="bg-primary text-white font-bold text-xs uppercase tracking-wider py-2 px-5 rounded-jem hover:bg-emerald-700 transition-all shadow-sm cursor-pointer"
                >
                    Acessar Sistema
                </Link>
            </div>
        </nav>
    );
}
