import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  Compass,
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
import { BrandLogo } from "./ui/BrandLogo";
import { Select } from "./ui/Select";
import { QuickCaptureModal } from "./QuickCaptureModal";
import { MiniTimerPlayer } from "./timer/MiniTimerPlayer";

const PAGE_TITLES: { prefix: string; title: string }[] = [
  { prefix: "/dashboard", title: "Minha Trilha" },
  { prefix: "/focus", title: "Foco" },
  { prefix: "/subjects", title: "Disciplinas" },
  { prefix: "/tasks", title: "Atividades" },
  { prefix: "/assessments", title: "Atividades" },
  { prefix: "/reviews", title: "Revisões" },
  { prefix: "/calendar", title: "Calendário" },
  { prefix: "/semesters", title: "Semestres" },
];

function getInitials(name?: string | null): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const navItems = [
  { to: "/dashboard", icon: Compass, label: "Minha Trilha" },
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

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { semesters, activeSemesterId, setActiveSemesterId, openManageModal } =
    useSemester();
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

  useEffect(() => {
    const match = PAGE_TITLES.find((entry) =>
      location.pathname.startsWith(entry.prefix),
    );
    document.title = match
      ? `${match.title} · UniTrilha`
      : "UniTrilha | Seu copiloto de semestre";
  }, [location.pathname]);

  const handleLogout = () => {
    signOut();
    navigate("/login");
  };

  return (
    <div className="flex flex-col md:flex-row fixed inset-0 bg-gray-50 overflow-hidden">
      {/* Barra superior (mobile) */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white/90 backdrop-blur border-b border-gray-200/70 shrink-0">
        <Link
          to="/dashboard"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-label="UniTrilha, ir para Minha Trilha"
        >
          <BrandLogo size={34} />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsQuickCaptureOpen(true)}
            className="p-2 bg-accent-400 text-gray-900 rounded-xl hover:bg-accent-500 active:scale-95 transition-all cursor-pointer shadow-sm"
            aria-label="Nova Atividade"
            title="Nova Atividade (Ctrl + K)"
          >
            <Plus size={20} />
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"
            aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          isMobileMenuOpen ? "fixed inset-0 z-50 flex" : "hidden"
        } md:static md:z-auto md:flex flex-col w-full md:w-64 h-full shrink-0 text-white bg-brand-900 bg-[radial-gradient(120%_60%_at_0%_0%,rgba(20,168,154,0.28),transparent_60%)]`}
      >
        <div className="px-5 pt-5 pb-4 flex items-center justify-between">
          <Link
            to="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="UniTrilha, ir para Minha Trilha"
            className="rounded-lg"
          >
            <BrandLogo size={38} tone="light" />
          </Link>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden p-2 text-white/80 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            aria-label="Fechar menu"
          >
            <X size={24} />
          </button>
        </div>

        <div className="mx-4 mb-3 p-3 rounded-2xl bg-white/[0.07] ring-1 ring-white/10 space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="active-semester-select"
              className="text-[11px] font-bold uppercase tracking-wider text-brand-200/80"
            >
              Semestre ativo
            </label>
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                openManageModal();
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-accent-300 hover:text-accent-200 cursor-pointer"
              title="Gerenciar semestres"
            >
              <Settings2 size={13} />
              Gerenciar
            </button>
          </div>
          <Select
            id="active-semester-select"
            variant="sidebar"
            sheetTitle="Semestre ativo"
            value={activeSemesterId ?? "ALL"}
            onChange={(val) => setActiveSemesterId(val === "ALL" ? null : val)}
            options={[
              { value: "ALL", label: "Todos os semestres" },
              ...semesters.map((sem) => ({
                value: sem.id,
                label: `${sem.name} (${sem.year}.${sem.period}${
                  sem.status === "ARCHIVED" ? " • arq." : ""
                })`,
              })),
            ]}
          />
        </div>

        <nav
          className="flex-1 px-3 py-2 space-y-1 overflow-y-auto"
          aria-label="Navegação principal"
        >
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
                  `relative flex items-center gap-3 pl-4 pr-3 py-2.5 rounded-xl transition-colors font-semibold text-sm ${
                    isActive || isCustomActive
                      ? "bg-white/12 text-white"
                      : "text-brand-100/75 hover:bg-white/8 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => {
                  const active = isActive || isCustomActive;
                  return (
                    <>
                      {active && (
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r-full bg-accent-400"
                          aria-hidden="true"
                        />
                      )}
                      <item.icon
                        size={19}
                        className={active ? "text-accent-300" : ""}
                      />
                      {item.label}
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 space-y-2 border-t border-white/10">
          {user && (
            <div className="flex items-center gap-3 px-2 py-1.5">
              <span className="w-9 h-9 rounded-full bg-accent-400 text-gray-900 font-extrabold text-sm flex items-center justify-center shrink-0">
                {getInitials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate">
                  {user.name}
                </p>
                <p className="text-xs text-brand-100/60 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 text-brand-100/75 hover:bg-white/10 hover:text-white rounded-xl transition-colors w-full font-semibold text-sm cursor-pointer"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      <main
        className={`flex-1 overflow-y-auto p-4 md:p-8 relative ${
          isTimerActive ? "pb-24 md:pb-24" : ""
        }`}
      >
        <div key={location.pathname} className="animate-rise">
          <Outlet />
        </div>

        <button
          type="button"
          onClick={() => setIsQuickCaptureOpen(true)}
          className="hidden md:inline-flex fixed bottom-6 right-6 z-40 items-center gap-2 bg-accent-400 hover:bg-accent-500 text-gray-900 font-bold pl-4 pr-3 py-3 rounded-full shadow-pop hover:-translate-y-0.5 active:scale-95 transition-all cursor-pointer"
          title="Nova Atividade (Ctrl + K)"
        >
          <Plus size={20} />
          <span className="text-sm">Nova Atividade</span>
          <kbd className="text-[11px] font-semibold bg-gray-900/10 px-1.5 py-0.5 rounded-md">
            Ctrl K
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
