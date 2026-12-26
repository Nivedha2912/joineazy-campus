import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const chartColors = {
  submitted: "#34d399",
  pending: "#fbbf24",
  group: "#a78bfa",
  individual: "#22d3ee",
};

function animationsEnabled() {
  return (
    typeof window === "undefined" ||
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches !== true
  );
}

function ChartEmptyState({ message }) {
  return (
    <p className="rounded-xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-400">
      {message}
    </p>
  );
}

export function SubmissionProgressChart({
  data,
  emptyMessage = "No submission data is available to chart.",
  height = 260,
}) {
  if (!data?.length) return <ChartEmptyState message={emptyMessage} />;

  const animate = animationsEnabled();
  return (
    <div role="img" aria-label="Submitted and pending work by category">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 18, bottom: 8, left: 8 }}
          barCategoryGap="22%"
        >
          <CartesianGrid stroke="#ffffff12" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            axisLine={{ stroke: "#334155" }}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={128}
            tick={{ fill: "#cbd5e1", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: "#ffffff08" }}
            contentStyle={{
              background: "#10182b",
              border: "1px solid #334155",
              borderRadius: 10,
              color: "#e2e8f0",
            }}
            formatter={(value, name) => [value, name]}
          />
          <Legend wrapperStyle={{ color: "#cbd5e1", fontSize: 12 }} />
          <Bar
            dataKey="submitted"
            stackId="submissions"
            fill={chartColors.submitted}
            isAnimationActive={animate}
            name="Submitted"
          />
          <Bar
            dataKey="pending"
            stackId="submissions"
            fill={chartColors.pending}
            isAnimationActive={animate}
            name="Pending"
            radius={[0, 5, 5, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SubmissionTypeDonut({
  data,
  emptyMessage = "No submission records are available to chart.",
}) {
  const visibleData = data?.filter((entry) => Number(entry.value) > 0) || [];
  if (!visibleData.length) return <ChartEmptyState message={emptyMessage} />;

  const colors = [chartColors.group, chartColors.individual];
  const animate = animationsEnabled();
  return (
    <div
      role="img"
      aria-label="Recorded submissions by assignment type"
      className="grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
    >
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={visibleData}
            dataKey="value"
            nameKey="name"
            innerRadius="58%"
            outerRadius="82%"
            paddingAngle={3}
            isAnimationActive={animate}
          >
            {visibleData.map((entry, index) => (
              <Cell
                key={entry.name}
                fill={colors[index % colors.length]}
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
        {visibleData.map((entry, index) => (
          <li key={entry.name} className="flex items-center gap-2 text-slate-300">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: colors[index % colors.length] }}
            />
            <span>{entry.name}</span>
            <span className="font-semibold text-white">{entry.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
