import { useState } from "react";
import { Plus, Building2, Users, Bug } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { InviteCompanyModal } from "@/components/admin/InviteCompanyModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CompanyByModuleChart } from "@/components/charts/CompanyByModuleChart";
import { CompanyByStateChart } from "@/components/charts/CompanyByStateChart";
import { UsersByProfileChart } from "@/components/charts/UsersByProfileChart";
import { BugsByStatusChart } from "@/components/charts/BugsByStatusChart";

export default function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false);

  const { data: totalEmpresas, isLoading: loadingEmpresas } = useQuery({
    queryKey: ["admin-metric-empresas"],
    queryFn: async () => {
      const { count, error } = await supabase.from("empresas").select("*", { count: "exact", head: true });
      if (error) throw error;
      return count || 0;
    },
  });

  const { data: totalUsuariosAtivos, isLoading: loadingUsuarios } = useQuery({
    queryKey: ["admin-metric-usuarios"],
    queryFn: async () => {
      const { count, error } = await supabase.from("users").select("*", { count: "exact", head: true }).eq("status", "Ativo");
      if (error) throw error;
      return count || 0;
    },
  });

  const { data: totalBugsAbertos, isLoading: loadingBugs } = useQuery({
    queryKey: ["admin-metric-bugs"],
    queryFn: async () => {
      const { count, error } = await supabase.from("bugs_reportados").select("*", { count: "exact", head: true }).eq("status", "aberto");
      if (error) throw error;
      return count || 0;
    },
  });

  const metrics = [
    { label: "Total de Empresas", value: totalEmpresas, loading: loadingEmpresas, icon: Building2, color: "text-[#193CB8]", bg: "bg-[#DBEAFE]" },
    { label: "Usuários Ativos", value: totalUsuariosAtivos, loading: loadingUsuarios, icon: Users, color: "text-[#016630]", bg: "bg-[#DBFCE7]" },
    { label: "Bugs Abertos", value: totalBugsAbertos, loading: loadingBugs, icon: Bug, color: "text-[#E7000B]", bg: "bg-[#FFE2E2]" },
  ];

  return (
    <>
      <AdminTopbar breadcrumb="Dashboard > Início" onInviteClick={() => setModalOpen(true)} />

      <div className="flex-1 p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Visão Geral</h1>
            <p className="text-muted-foreground text-sm">Acompanhe métricas gerais da plataforma</p>
          </div>
          <Button
            className="bg-[#0F3D26] hover:bg-[#0F3D26]/90 text-white transition-all duration-300 hover:scale-[1.02] self-start sm:self-auto"
            onClick={() => setModalOpen(true)}
          >
            <Plus className="w-4 h-4 mr-1" /> Convidar usuário empresa
          </Button>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {metrics.map((m) => (
            <Card key={m.label} className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
              <CardContent className="p-6 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${m.bg} flex items-center justify-center`}>
                  <m.icon className={`w-6 h-6 ${m.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{m.label}</p>
                  {m.loading ? <Skeleton className="h-8 w-16 mt-1" /> : <p className="text-2xl font-bold text-foreground">{m.value}</p>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
            <CardHeader><CardTitle className="text-base font-semibold">Empresas por módulo associado</CardTitle></CardHeader>
            <CardContent><CompanyByModuleChart /></CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
            <CardHeader><CardTitle className="text-base font-semibold">Empresas por estado</CardTitle></CardHeader>
            <CardContent><CompanyByStateChart /></CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
            <CardHeader><CardTitle className="text-base font-semibold">Bugs por Status</CardTitle></CardHeader>
            <CardContent><BugsByStatusChart /></CardContent>
          </Card>

          <Card className="transition-all duration-300 hover:scale-[1.02] hover:shadow-lg">
            <CardHeader><CardTitle className="text-base font-semibold">Usuários por tipo de perfil</CardTitle></CardHeader>
            <CardContent><UsersByProfileChart /></CardContent>
          </Card>
        </div>
      </div>

      <InviteCompanyModal open={modalOpen} onOpenChange={setModalOpen} />
    </>
  );
}
