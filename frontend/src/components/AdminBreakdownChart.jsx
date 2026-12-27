import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

const colors = ["#22d3ee", "#a78bfa", "#34d399", "#fbbf24", "#fb7185"];

function AdminBreakdownChart({
  data,
  label,
  emptyMessage = "No records are available for this chart.",
}) {
  const chartData = (data || []).filter((item) => Number(item.value) > 0);
  if (!chartData.length) {
    return (
      <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-400">
        {emptyMessage}
      </p>
    );
  }

  const animate =
    typeof window === "undefined" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches !== true;

  return (
    <div
      role="img"
      aria-label={label}
      className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={3}
            isAnimationActive={animate}
          >
            {chartData.map((item, index) => (
              <Cell
                key={item.name}
                fill={item.color || colors[index % colors.length]}
                stroke="#10182b"
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              background: "#10182b",
              border: "1px solid #334155",
              borderRadius: 10,
              color: "#e2e8f0",
            }}
            formatter={(value, name) => [value, name]}
          />
        </PieChart>
      </ResponsiveContainer>
      <ul className="space-y-2 text-sm">
        {chartData.map((item, index) => (
          <li
            key={item.name}
            className="flex items-center gap-2 text-slate-300"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: item.color || colors[index % colors.length],
              }}
            />
            <span>{item.name}</span>
            <span className="font-semibold text-white">{item.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AdminBreakdownChart;
