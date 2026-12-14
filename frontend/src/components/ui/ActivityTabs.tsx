import { NavLink } from "react-router-dom";
import { Award, CheckSquare } from "lucide-react";

export function ActivityTabs() {
  return (
    <div className="inline-flex bg-white p-1 rounded-2xl shadow-card ring-1 ring-gray-900/5">
      <NavLink
        to="/tasks"
        className={({ isActive }) =>
          `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            isActive
              ? "bg-brand-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          }`
        }
      >
        <CheckSquare size={16} />
        Tarefas
      </NavLink>
      <NavLink
        to="/assessments"
        className={({ isActive }) =>
          `flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
            isActive
              ? "bg-brand-600 text-white shadow-sm"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          }`
        }
      >
        <Award size={16} />
        Avaliações
      </NavLink>
    </div>
  );
}
