import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

const LIGHT_COLORS = ["#0F3D26", "#2D8C4E", "#A8E6CF", "#6DD5A0"];
const DARK_COLORS = ["#3DA66E", "#6DD5A0", "#B8F0D8", "#E0FFF0"];

export function UsersByProfileChart() {
  const { theme } = useTheme();
  const colors = theme === "dark" ? DARK_COLORS : LIGHT_COLORS;

  const { data, isLoading } = useQuery({
    queryKey: ["chart-usuarios-perfil"],
    queryFn: async () => {
      const { data: users, error } = await supabase.from("users").select("role");
      if (error) throw error;
      const counts: Record<string, number> = {};
      users.forEach((u) => {
        const r = u.role || "Sem perfil";
        counts[r] = (counts[r] || 0) + 1;
      });
      return Object.entries(counts).map(([name, value]) => ({ name, value }));
    },
  });

  if (isLoading) return <Skeleton className="h-[260px] w-full" />;
  if (!data || data.length === 0) return <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" stroke="none" isAnimationActive animationDuration={800}>
          {data.map((_, index) => <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />)}
        </Pie>
        <Tooltip contentStyle={{ backgroundColor: theme === "dark" ? "#1E2621" : "#fff", border: "none", borderRadius: "8px", color: theme === "dark" ? "#fff" : "#1A1A1A" }} />
        <Legend formatter={(value) => <span style={{ color: theme === "dark" ? "#ccc" : "#777" }}>{value}</span>} />
      </PieChart>
    </ResponsiveContainer>
  );
}
