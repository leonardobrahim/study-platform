import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  RotateCw,
  Settings2,
  Timer,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useSemester } from "../hooks/useSemester";
import { useTimer } from "../hooks/useTimer";
import { QuickCaptureModal } from "./QuickCaptureModal";
import { MiniTimerPlayer } from "./timer/MiniTimerPlayer";

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const {
    semesters,
    activeSemesterId,
    setActiveSemesterId,
    openManageModal,
  } = useSemester();
  const { isActive: isTimerActive } = useTimer();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsQuickCaptureOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleLogout = () => {
    signOut();
    navigate("/login");
  };

  const navItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/focus", icon: Timer, label: "Foco" },
    { to: "/subjects", icon: BookOpen, label: "Disciplinas" },
    {
      to: "/tasks",
      icon: CheckSquare,
      label: "Atividades",
      matchPaths: ["/tasks", "/assessments"],
    },
    { to: "/reviews", icon: RotateCw, label: "Revisões" },
    { to: "/calendar", icon: CalendarDays, label: "Calendário" },
  ];

  return (
    <div className="flex flex-col md:flex-row fixed inset-0 bg-gray-50 overflow-hidden">
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200 shrink-0">
        <Link
          to="/dashboard"
          onClick={() => setIsMobileMenuOpen(false)}
          className="flex items-center gap-3 hover:opacity-90 transition-opacity"
        >
          <div className="bg-indigo-600 p-2 rounded-lg">
            <BookOpen className="text-white w-5 h-5" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">StudyApp</h2>
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsQuickCaptureOpen(true)}
            className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors cursor-pointer"
            aria-label="Nova Atividade"
            title="Nova Atividade (Ctrl + K)"
          >
            <Plus size={20} />
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Abrir menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      <aside
        className={`${
          isMobileMenuOpen ? "fixed inset-0 z-50 flex" : "hidden"
        } md:static md:z-auto md:flex flex-col w-full md:w-64 h-full bg-white border-r border-gray-200 transition-all shrink-0`}
      >
        <div className="p-4 md:p-5 flex items-center justify-between border-b border-gray-100">
          <Link
            to="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-3 hover:opacity-90 transition-opacity"
          >
            <div className="bg-indigo-600 p-2 rounded-lg">
              <BookOpen className="text-white w-5 h-5" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">StudyApp</h2>
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
            aria-label="Fechar menu"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-4 border-b border-gray-100 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="active-semester-select"
              className="text-[11px] font-bold uppercase tracking-wider text-gray-400"
            >
              Semestre Ativo
            </label>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openManageModal();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              title="Gerenciar semestres"
            >
              <Settings2 size={13} />
              Gerenciar
            </button>
          </div>
          <select
            id="active-semester-select"
            value={activeSemesterId ?? "ALL"}
            onChange={(e) =>
              setActiveSemesterId(
                e.target.value === "ALL" ? null : e.target.value,
              )
            }
            className="w-full px-3 py-2 text-sm font-medium bg-gray-50 border border-gray-200 rounded-lg text-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer"
          >
            <option value="ALL">Todos os semestres</option>
            {semesters.map((sem) => (
              <option key={sem.id} value={sem.id}>
                {sem.name} ({sem.year}.{sem.period}
                {sem.status === "ARCHIVED" ? " • arq." : ""})
              </option>
            ))}
          </select>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isCustomActive = item.matchPaths
              ? item.matchPaths.some((p) => location.pathname.startsWith(p))
              : false;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors font-medium ${
                    isActive || isCustomActive
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-gray-500 hover:bg-gray-50 hover:text-indigo-600"
                  }`
                }
              >
                <item.icon size={20} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-3">
          {user && (
            <div className="px-3 py-2 bg-gray-50 rounded-lg">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors w-full font-medium cursor-pointer"
          >
            <LogOut size={20} />
            Sair
          </button>
        </div>
      </aside>

      <main
        className={`flex-1 overflow-y-auto p-4 md:p-8 relative ${
          isTimerActive ? "pb-24 md:pb-24" : ""
        }`}
      >
        <Outlet />

        <button
          type="button"
          onClick={() => setIsQuickCaptureOpen(true)}
          className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all cursor-pointer"
          title="Nova Atividade (Ctrl + K)"
        >
          <Plus size={20} />
          <span className="text-sm">Nova Atividade</span>
          <kbd className="text-[11px] bg-indigo-500/80 px-1.5 py-0.5 rounded">
            Ctrl+K
          </kbd>
        </button>

        <MiniTimerPlayer />
      </main>

      <QuickCaptureModal
        isOpen={isQuickCaptureOpen}
        onClose={() => setIsQuickCaptureOpen(false)}
      />
    </div>
  );
}
