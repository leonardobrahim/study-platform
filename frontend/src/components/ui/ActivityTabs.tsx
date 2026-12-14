import { NavLink } from "react-router-dom";
import { Award, CheckSquare } from "lucide-react";

export function ActivityTabs() {
  return (
    <div className="inline-flex bg-white p-1 rounded-xl border border-gray-200 shadow-sm">
      <NavLink
        to="/tasks"
        className={({ isActive }) =>
          `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            isActive
              ? "bg-indigo-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`
        }
      >
        <CheckSquare size={16} />
        Tarefas
      </NavLink>
      <NavLink
        to="/assessments"
        className={({ isActive }) =>
          `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            isActive
              ? "bg-indigo-600 text-white"
              : "text-gray-600 hover:bg-gray-50"
          }`
        }
      >
        <Award size={16} />
        Avaliações
      </NavLink>
    </div>
  );
}
