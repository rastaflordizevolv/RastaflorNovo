import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from "recharts";
import { useTheme } from "next-themes";

const data = [
  { mes: "Dez/24", usuarios: 120 },
  { mes: "Jan/25", usuarios: 145 },
  { mes: "Fev/25", usuarios: 132 },
  { mes: "Mar/25", usuarios: 168 },
  { mes: "Abr/25", usuarios: 190 },
  { mes: "Mai/25", usuarios: 175 },
  { mes: "Jun/25", usuarios: 210 },
  { mes: "Jul/25", usuarios: 198 },
  { mes: "Ago/25", usuarios: 225 },
  { mes: "Set/25", usuarios: 240 },
  { mes: "Out/25", usuarios: 215 },
  { mes: "Nov/25", usuarios: 260 },
];

export function UsersByLoginChart() {
  const { theme } = useTheme();
  const lineColor = theme === "dark" ? "#3DA66E" : "#0F3D26";
  const gridColor = theme === "dark" ? "#333333" : "#e5e5e5";
  const textColor = theme === "dark" ? "#aaa" : "#777";

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ left: 0, right: 20, top: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
        <XAxis dataKey="mes" tick={{ fill: textColor, fontSize: 11 }} axisLine={{ stroke: gridColor }} />
        <YAxis tick={{ fill: textColor, fontSize: 12 }} axisLine={{ stroke: gridColor }} />
        <Tooltip
          contentStyle={{
            backgroundColor: theme === "dark" ? "#1E2621" : "#fff",
            border: "none",
            borderRadius: "8px",
            color: theme === "dark" ? "#fff" : "#1A1A1A",
          }}
        />
        <Line
          type="monotone"
          dataKey="usuarios"
          stroke={lineColor}
          strokeWidth={2}
          dot={{ fill: lineColor, r: 3 }}
          isAnimationActive
          animationDuration={800}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
