import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

export function CompanyByStateChart() {
  const { theme } = useTheme();
  const barColor = theme === "dark" ? "#3DA66E" : "#0F3D26";
  const gridColor = theme === "dark" ? "#333333" : "#e5e5e5";
  const textColor = theme === "dark" ? "#aaa" : "#777";

  const { data, isLoading } = useQuery({
    queryKey: ["chart-empresas-estado"],
    queryFn: async () => {
      const { data: empresas, error } = await supabase.from("empresas").select("estado");
      if (error) throw error;
      const counts: Record<string, number> = {};
      empresas.forEach((e) => {
        const s = e.estado || "N/A";
        counts[s] = (counts[s] || 0) + 1;
      });
      return Object.entries(counts)
        .map(([estado, empresas]) => ({ estado, empresas }))
        .sort((a, b) => b.empresas - a.empresas)
        .slice(0, 10);
    },
  });

  if (isLoading) return <Skeleton className="h-[260px] w-full" />;
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} layout="vertical" margin={{ left: 10, right: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
        <XAxis type="number" tick={{ fill: textColor, fontSize: 12 }} axisLine={{ stroke: gridColor }} />
        <YAxis type="category" dataKey="estado" tick={{ fill: textColor, fontSize: 12 }} axisLine={{ stroke: gridColor }} width={30} />
        <Tooltip contentStyle={{ backgroundColor: theme === "dark" ? "#1E2621" : "#fff", border: "none", borderRadius: "8px", color: theme === "dark" ? "#fff" : "#1A1A1A" }} />
        <Bar dataKey="empresas" fill={barColor} radius={[0, 4, 4, 0]} isAnimationActive animationDuration={800} />
      </BarChart>
    </ResponsiveContainer>
  );
}
