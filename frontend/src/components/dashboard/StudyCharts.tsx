import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { StudyTimeByDay, StudyTimeBySubject } from "../../types/dashboard";
import { formatTimeShort } from "../../utils/date";
import { Card } from "../ui";

interface StudyChartsProps {
  studyTimeBySubject: StudyTimeBySubject[];
  studyTimeLast7Days: StudyTimeByDay[];
}

export function StudyCharts({
  studyTimeBySubject,
  studyTimeLast7Days,
}: StudyChartsProps) {
  const pieData = studyTimeBySubject.map((item) => ({
    name: item.subject_name,
    value: Math.floor(item.time_seconds / 60),
    seconds: item.time_seconds,
    color: item.color || "#4f46e5",
  }));

  const barData = studyTimeLast7Days.map((item) => ({
    name: item.date,
    value: Math.floor(item.time_seconds / 60),
    seconds: item.time_seconds,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card className="flex flex-col justify-between">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-bold text-gray-900">
            Tempo por Disciplina
          </h3>
          <span className="text-xs text-gray-400 font-medium">
            {pieData.length}{" "}
            {pieData.length === 1 ? "disciplina" : "disciplinas"} com tempo
          </span>
        </div>

        {pieData.length === 0 ? (
          <div className="flex items-center justify-center h-64 text-gray-400">
            Nenhum tempo registrado ainda.
          </div>
        ) : (
          <>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    formatter={(value, name) => [
                      formatTimeShort(Number(value ?? 0) * 60),
                      String(name ?? ""),
                    ]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => (
                      <span className="text-xs text-gray-700 font-medium mr-2">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap gap-2">
              {pieData.map((entry) => (
                <div
                  key={entry.name}
                  className="flex items-center gap-1.5 text-xs bg-gray-50 hover:bg-gray-100 px-2.5 py-1 rounded-lg border border-gray-100 transition-colors"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: entry.color }}
                  />
                  <span className="font-semibold text-gray-800">
                    {entry.name}:
                  </span>
                  <span className="text-gray-500 font-medium">
                    {formatTimeShort(entry.seconds)}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </Card>

      <Card className="flex flex-col justify-between">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-bold text-gray-900">
            Ritmo de Estudos (Últimos 7 dias)
          </h3>
          <span className="text-xs text-gray-400 font-medium">
            tempo diário
          </span>
        </div>

        <div className="h-60">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={barData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f3f4f6"
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9ca3af", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9ca3af", fontSize: 12 }}
                tickFormatter={(value) => {
                  const numericValue = Number(value);
                  const hours = Math.floor(numericValue / 60);
                  const mins = numericValue % 60;
                  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
                  if (hours > 0) return `${hours}h`;
                  return `${mins}m`;
                }}
              />
              <RechartsTooltip
                cursor={{ fill: "#f3f4f6" }}
                formatter={(value) => [
                  formatTimeShort(Number(value ?? 0) * 60),
                  "Tempo Estudado",
                ]}
              />
              <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-400 text-center">
          Mantenha a frequência de estudos para não quebrar sua sequência!
        </div>
      </Card>
    </div>
  );
}
