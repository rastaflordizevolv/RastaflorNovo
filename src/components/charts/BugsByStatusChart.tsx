import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const LIGHT_COLORS = ["#E7000B", "#F59E0B", "#016630"];
const DARK_COLORS = ["#FF6B6B", "#FFD93D", "#4ADE80"];

const statusLabels: Record<string, string> = {
  aberto: "Aberto",
  solucionado: "Solucionado",
  Pendente: "Aberto",
  Solucionado: "Solucionado",
};

export function BugsByStatusChart() {
  const { theme } = useTheme();
  const colors = theme === "dark" ? DARK_COLORS : LIGHT_COLORS;

  const { data, isLoading } = useQuery({
    queryKey: ["chart-bugs-status"],
    queryFn: async () => {
      const { data: bugs, error } = await supabase.from("bugs_reportados").select("status");
      if (error) throw error;
      const counts: Record<string, number> = {};
      bugs.forEach((b) => {
        const label = statusLabels[b.status || "aberto"] || b.status || "Aberto";
        counts[label] = (counts[label] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },
  });

  if (isLoading) return <Skeleton className="h-[260px] w-full" />;
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground text-center py-8">Sem bugs reportados</p>;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" outerRadius={90} dataKey="value" stroke="none" isAnimationActive animationDuration={800}>
          {data.map((_, index) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />)}
        </Pie>
        <Tooltip contentStyle={{ backgroundColor: theme === "dark" ? "#1E2621" : "#fff", border: "none", borderRadius: "8px", color: theme === "dark" ? "#fff" : "#1A1A1A" }} />
        <Legend formatter={(value) => <span style={{ color: theme === "dark" ? "#ccc" : "#777" }}>{value}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
}
