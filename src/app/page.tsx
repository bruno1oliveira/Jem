"use client";

import { Sidebar } from "@/components/Sidebar";
import { StatCard } from "@/components/StatCard";
import {
  Users,
  GraduationCap,
  Medal,
  Clock,
  Search,
  Bell,
  Calendar,
  ArrowRight,
  Loader2
} from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession } from "@/lib/supabase";

export default function DashboardPage() {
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
        {/* Header */}
        <header className="flex items-center justify-between mb-10">
          <div>
            <h2 className="text-3xl font-display font-bold text-slate-900 leading-tight">Painel Administrativo</h2>
            <div className="flex items-center gap-2 text-slate-500 font-medium">
              <span>Gestão Municipal</span>
              <span className="w-1 h-1 rounded-full bg-slate-400" />
              <span className="text-primary-light font-bold">CARAGUATATUBA</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Buscar inscrições..."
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

        {/* Hero Section / Welcome */}
        <section className="mb-10">
          <div className="bg-primary rounded-jem p-8 text-white relative overflow-hidden shadow-xl border border-primary-light/20">
            <div className="relative z-10 flex items-center justify-between">
              <div className="max-w-md">
                <div className="flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full w-fit mb-4 backdrop-blur-sm border border-white/10">
                  <Calendar className="w-3 h-3 text-amber-400" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">JEM 2026 • Maranhão • Outubro</span>
                </div>
                <h1 className="text-4xl font-display font-bold mb-2">Bem-vindo, Gestor.</h1>
                <p className="text-emerald-50/80 mb-6 leading-relaxed">
                  Visão analítica das inscrições JEM 2026 em Caraguatatuba. Tudo pronto para os jogos começarem?
                </p>
                <button className="bg-accent text-primary font-bold py-3 px-8 rounded-jem hover:bg-amber-400 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group shadow-lg cursor-pointer">
                  VER RELATÓRIO COMPLETO
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="hidden lg:grid grid-cols-2 gap-4">
                <div className="bg-white/10 p-4 rounded-jem backdrop-blur-md border border-white/10 text-center">
                  <p className="text-xs font-bold text-emerald-300 uppercase mb-1">Status</p>
                  <p className="text-xl font-bold font-display">FASE: INSCRIÇÃO</p>
                </div>
                <div className="bg-white/10 p-4 rounded-jem backdrop-blur-md border border-white/10 text-center">
                  <p className="text-xs font-bold text-emerald-300 uppercase mb-1">Dias</p>
                  <p className="text-xl font-bold font-display">FALTAM 12</p>
                </div>
              </div>
            </div>

            {/* Background elements */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-emerald-500/20 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-1/2 w-64 h-64 bg-emerald-700/30 rounded-full blur-3xl animate-pulse delay-700" />
          </div>
        </section>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard
            label="Total de Escolas"
            value="42"
            icon={GraduationCap}
            trend="+3 novas esta semana"
            delay={0.1}
          />
          <StatCard
            label="Atletas Inscritos"
            value="1.280"
            icon={Users}
            trend="92% da meta atingida"
            color="secondary"
            delay={0.2}
          />
          <StatCard
            label="Modalidades Ativas"
            value="18"
            icon={Medal}
            trend="Todas confirmadas"
            delay={0.3}
          />
          <StatCard
            label="Inscrições Pendentes"
            value="156"
            icon={Clock}
            trend="-12% vs último ano"
            color="accent"
            delay={0.4}
          />
        </div>

        {/* Dynamic Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-jem border border-slate-200 p-6 shadow-jem overflow-hidden">
            <div className="flex items-center justify-between mb-8">
              <h3 className="font-display font-bold text-xl flex items-center gap-2 text-slate-900 border-l-4 border-primary pl-3">
                Insights de Participação
              </h3>
              <div className="flex gap-2 text-[10px] font-bold uppercase">
                <button className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full hover:bg-slate-200 transition-colors cursor-pointer">Volume Semanal</button>
                <button className="px-3 py-1 text-slate-400 hover:text-slate-600 rounded-full transition-colors cursor-pointer">Mensal</button>
              </div>
            </div>

            <div className="h-64 flex items-end justify-between gap-1 sm:gap-2 px-2">
              {[40, 65, 35, 80, 55, 95, 70, 45, 85, 60, 100, 75].map((val, i) => (
                <div key={i} className="flex-1 group flex flex-col items-center h-full">
                  <div className="w-full relative bg-slate-50 rounded-t-sm overflow-hidden h-full">
                    <div
                      className="w-full bg-primary absolute bottom-0 transition-all duration-1000 group-hover:bg-primary-light"
                      style={{ height: `${val}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-tighter">S{i + 1}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-jem border border-slate-200 p-6 shadow-jem">
            <h3 className="font-display font-bold text-xl mb-6 text-slate-900 border-l-4 border-amber-500 pl-3">
              Últimas Inscrições
            </h3>
            <div className="space-y-4">
              {[
                { name: "Carlos Eduardo Silva", school: "E.M. Ayrton Senna", time: "Há 2 mins", color: "bg-emerald-100 text-emerald-700" },
                { name: "Maria Fernanda Oliveira", school: "Colégio Santa Maria", time: "Há 15 mins", color: "bg-blue-100 text-blue-700" },
                { name: "João Pedro Santos", school: "Instituto Federal (IFMA)", time: "Há 45 mins", color: "bg-teal-100 text-teal-700" },
                { name: "Ana Beatriz Costa", school: "Escola Gonçalves Dias", time: "Há 1 h", color: "bg-amber-100 text-amber-900" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-jem transition-colors border border-transparent hover:border-slate-100 group cursor-pointer">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-transform group-hover:scale-110 ${item.color}`}>
                    {item.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{item.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 truncate uppercase mt-0.5">{item.school}</p>
                  </div>
                  <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">{item.time}</span>
                </div>
              ))}
            </div>
            <button className="w-full mt-6 py-2.5 text-xs font-bold text-primary hover:text-white border border-emerald-100 hover:border-primary rounded-jem transition-all bg-emerald-50/50 hover:bg-primary cursor-pointer">
              VER TODAS AS INSCRIÇÕES
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
