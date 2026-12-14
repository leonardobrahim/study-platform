import { useEffect, useRef, useState } from "react";
import {
  Award,
  BookOpen,
  Calendar as CalendarIcon,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  RotateCw,
} from "lucide-react";
import { calendarService } from "../services/calendarService";
import type { CalendarEvent } from "../types/calendar";
import { useToast } from "../hooks/useToast";
import {
  downloadCalendarCsv,
  exportCalendarPdf,
} from "../utils/calendarExport";

const MONTH_NAMES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

const WEEK_DAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const TYPE_LABELS: Record<CalendarEvent["type"], string> = {
  TASK: "Tarefa",
  SESSION: "Sessão",
  ASSESSMENT: "Avaliação",
  REVIEW: "Revisão",
};

export function CalendarView() {
  const toast = useToast();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(() =>
    new Date().getDate(),
  );
  const [mobileScope, setMobileScope] = useState<"day" | "month">("day");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [exportingIcs, setExportingIcs] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthLabel = `${MONTH_NAMES[month]} ${year}`;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  useEffect(() => {
    let active = true;
    async function fetchEvents() {
      try {
        const start = new Date(year, month, 1);
        const end = new Date(year, month + 1, 0, 23, 59, 59);
        const fetchedEvents = await calendarService.getEvents(
          start.toISOString(),
          end.toISOString(),
        );
        if (active) setEvents(fetchedEvents);
      } catch {
        if (active) toast.error("Erro ao carregar eventos do calendário.");
      }
    }
    void fetchEvents();
    const handleUpdated = () => {
      void fetchEvents();
    };
    window.addEventListener("studyapp:data-updated", handleUpdated);
    return () => {
      active = false;
      window.removeEventListener("studyapp:data-updated", handleUpdated);
    };
  }, [year, month, toast]);

  useEffect(() => {
    if (!showExportMenu) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (
        exportMenuRef.current &&
        !exportMenuRef.current.contains(event.target as Node)
      ) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showExportMenu]);

  async function handleExportIcs() {
    setShowExportMenu(false);
    setExportingIcs(true);
    try {
      await calendarService.downloadIcs();
      toast.success("Arquivo .ics exportado com sucesso!");
    } catch {
      toast.error("Não foi possível exportar o calendário.");
    } finally {
      setExportingIcs(false);
    }
  }

  function handleExportCsv() {
    setShowExportMenu(false);
    downloadCalendarCsv(events, monthLabel);
    toast.success("Planilha .csv exportada com sucesso!");
  }

  function handleExportPdf() {
    setShowExportMenu(false);
    const opened = exportCalendarPdf(events, monthLabel);
    if (!opened) {
      toast.warning(
        "Permita pop-ups no navegador para abrir a visualização de impressão/PDF.",
      );
    }
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(1);
  };
  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(1);
  };
  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDay(now.getDate());
  };

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanksArray = Array.from({ length: firstDayOfMonth }, (_, i) => i);

  const eventsByDay = (day: number) =>
    events.filter((e) => {
      const eDate = new Date(e.date);
      return (
        eDate.getDate() === day &&
        eDate.getMonth() === month &&
        eDate.getFullYear() === year
      );
    });

  const getEventIcon = (type: string) => {
    switch (type) {
      case "TASK":
        return <CheckSquare size={13} />;
      case "SESSION":
        return <Clock size={13} />;
      case "ASSESSMENT":
        return <Award size={13} />;
      case "REVIEW":
        return <RotateCw size={13} />;
      default:
        return <BookOpen size={13} />;
    }
  };

  const now = new Date();
  const clampedSelectedDay = Math.min(selectedDay, daysInMonth);
  const mobileEvents =
    mobileScope === "day"
      ? eventsByDay(clampedSelectedDay)
      : [...events].sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
        );

  return (
    <div className="max-w-7xl mx-auto space-y-5 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center bg-white p-4 md:p-6 rounded-2xl shadow-card ring-1 ring-gray-900/5 gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-brand-100 p-3 rounded-lg text-brand-600 shrink-0">
            <CalendarIcon size={24} />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Calendário
            </h1>
            <p className="text-sm text-gray-500">
              Acompanhe suas Tarefas, Provas, Revisões e Sessões.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full lg:w-auto justify-between lg:justify-end">
          <div className="flex items-center gap-2">
            <div className="relative" ref={exportMenuRef}>
              <button
                type="button"
                onClick={() => setShowExportMenu((prev) => !prev)}
                disabled={exportingIcs}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition cursor-pointer disabled:opacity-50"
              >
                <Download size={16} />
                {exportingIcs ? "Exportando..." : "Exportar"}
                <ChevronDown size={14} />
              </button>

              {showExportMenu && (
                <div className="absolute left-0 lg:left-auto lg:right-0 mt-2 w-56 bg-white rounded-2xl shadow-pop ring-1 ring-gray-900/5 py-1.5 z-30">
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="w-full px-3.5 py-2.5 text-left text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileSpreadsheet size={16} className="text-emerald-600" />
                    <div>
                      <p className="font-semibold">Planilha (.csv)</p>
                      <p className="text-[11px] text-gray-400">
                        Excel / Google Sheets
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={handleExportPdf}
                    className="w-full px-3.5 py-2.5 text-left text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2.5 cursor-pointer"
                  >
                    <FileText size={16} className="text-rose-600" />
                    <div>
                      <p className="font-semibold">Documento (.pdf)</p>
                      <p className="text-[11px] text-gray-400">
                        Imprimir ou salvar PDF
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleExportIcs()}
                    className="w-full px-3.5 py-2.5 text-left text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700 flex items-center gap-2.5 cursor-pointer"
                  >
                    <CalendarIcon size={16} className="text-brand-600" />
                    <div>
                      <p className="font-semibold">Agenda (.ics)</p>
                      <p className="text-[11px] text-gray-400">
                        Google Agenda / Outlook
                      </p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleToday}
              className="px-3.5 py-2 text-sm font-medium text-brand-600 bg-brand-50 rounded-lg hover:bg-brand-100 transition cursor-pointer"
            >
              Hoje
            </button>
          </div>

          <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 sm:p-2 hover:bg-white rounded-md transition text-gray-600 cursor-pointer"
              aria-label="Mês anterior"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="w-28 sm:w-32 text-center text-sm sm:text-base font-semibold text-gray-800">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 sm:p-2 hover:bg-white rounded-md transition text-gray-600 cursor-pointer"
              aria-label="Próximo mês"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Compact Month + Full Event List (no horizontal overflow) */}
      <div className="md:hidden space-y-4">
        <div className="bg-white rounded-2xl shadow-card ring-1 ring-gray-900/5 p-3">
          <div className="grid grid-cols-7 mb-2">
            {WEEK_DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-bold text-gray-400 uppercase"
              >
                {day.slice(0, 3)}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {blanksArray.map((blank) => (
              <div key={`m-blank-${blank}`} className="h-11" />
            ))}
            {daysArray.map((day) => {
              const dayEvents = eventsByDay(day);
              const isToday =
                day === now.getDate() &&
                month === now.getMonth() &&
                year === now.getFullYear();
              const isSelected = day === clampedSelectedDay;

              return (
                <button
                  key={`m-day-${day}`}
                  type="button"
                  onClick={() => {
                    setSelectedDay(day);
                    setMobileScope("day");
                  }}
                  className={`h-11 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-brand-600 text-white font-bold"
                      : isToday
                        ? "bg-brand-50 text-brand-700 font-bold"
                        : "hover:bg-gray-50 text-gray-700"
                  }`}
                >
                  <span className="text-xs leading-none">{day}</span>
                  <div className="flex items-center gap-0.5 h-1.5">
                    {dayEvents.slice(0, 3).map((ev) => (
                      <span
                        key={ev.id}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{
                          backgroundColor: isSelected
                            ? "#ffffff"
                            : ev.color || "#0f766e",
                        }}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-gray-800">
              {mobileScope === "day"
                ? `Dia ${clampedSelectedDay} de ${MONTH_NAMES[month]}`
                : `Eventos de ${MONTH_NAMES[month]}`}
            </h2>
            <div className="inline-flex bg-white p-0.5 rounded-lg border border-gray-200 text-xs">
              <button
                type="button"
                onClick={() => setMobileScope("day")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  mobileScope === "day"
                    ? "bg-brand-600 text-white"
                    : "text-gray-600"
                }`}
              >
                Dia
              </button>
              <button
                type="button"
                onClick={() => setMobileScope("month")}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer ${
                  mobileScope === "month"
                    ? "bg-brand-600 text-white"
                    : "text-gray-600"
                }`}
              >
                Mês ({events.length})
              </button>
            </div>
          </div>

          {mobileEvents.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-card ring-1 ring-gray-900/5 p-6 text-center text-sm text-gray-500">
              {mobileScope === "day"
                ? "Nenhum evento neste dia."
                : "Nenhum evento neste mês."}
            </div>
          ) : (
            <div className="space-y-2.5">
              {mobileEvents.map((event) => {
                const color = event.color || "#0f766e";
                const dt = new Date(event.date);
                return (
                  <div
                    key={event.id}
                    className="bg-white rounded-2xl ring-1 ring-gray-900/5 p-3.5 shadow-card flex items-start justify-between gap-3"
                    style={{ borderLeftWidth: "4px", borderLeftColor: color }}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded"
                          style={{
                            backgroundColor: `${color}15`,
                            color,
                          }}
                        >
                          {getEventIcon(event.type)}
                          {TYPE_LABELS[event.type] ?? event.type}
                        </span>
                        {event.subject_name && (
                          <span className="text-xs font-medium text-gray-500 truncate">
                            {event.subject_name}
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-sm text-gray-900 break-words">
                        {event.title}
                      </p>
                    </div>
                    <div className="text-right shrink-0 text-xs text-gray-500">
                      <p className="font-semibold">
                        {dt.toLocaleDateString("pt-BR", {
                          day: "2-digit",
                          month: "2-digit",
                        })}
                      </p>
                      <p>
                        {dt.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {event.type === "TASK" && event.status === "COMPLETED" && (
                        <span className="inline-block mt-1 bg-green-100 text-green-700 font-bold text-[10px] px-1.5 py-0.5 rounded">
                          Feito
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Desktop Calendar Grid */}
      <div className="hidden md:block bg-white rounded-2xl shadow-card ring-1 ring-gray-900/5 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="py-3 text-center text-sm font-semibold text-gray-600"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 min-h-[600px]">
          {blanksArray.map((blank) => (
            <div
              key={`blank-${blank}`}
              className="border-r border-b border-gray-100 bg-gray-50/50 p-2 min-h-[120px]"
            />
          ))}

          {daysArray.map((day) => {
            const dayEvents = eventsByDay(day);
            const isToday =
              day === now.getDate() &&
              month === now.getMonth() &&
              year === now.getFullYear();

            return (
              <div
                key={day}
                className="border-r border-b border-gray-100 p-2 min-h-[120px] transition-colors hover:bg-gray-50/50"
              >
                <div className="flex justify-between items-start mb-2">
                  <span
                    className={`w-7 h-7 flex items-center justify-center rounded-full text-sm font-medium ${
                      isToday
                        ? "bg-brand-600 text-white"
                        : "text-gray-700"
                    }`}
                  >
                    {day}
                  </span>
                </div>

                <div className="space-y-1.5 mt-1 overflow-y-auto max-h-[150px] pr-1">
                  {dayEvents.map((event) => (
                    <div
                      key={event.id}
                      className="text-xs p-1.5 rounded-md flex flex-col gap-1 shadow-sm border opacity-95 hover:opacity-100 transition"
                      style={{
                        backgroundColor: event.color
                          ? `${event.color}15`
                          : "#f3f4f6",
                        borderColor: event.color
                          ? `${event.color}40`
                          : "#e5e7eb",
                        color: event.color || "#374151",
                        borderLeftWidth: "3px",
                        borderLeftColor: event.color || "#9ca3af",
                      }}
                      title={event.title}
                    >
                      <div className="flex items-center gap-1 font-semibold truncate">
                        {getEventIcon(event.type)}
                        <span className="truncate">{event.title}</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] opacity-80">
                        <span>
                          {new Date(event.date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        {event.type === "TASK" &&
                          event.status === "COMPLETED" && (
                            <span className="bg-green-500 text-white px-1 rounded-sm">
                              Feito
                            </span>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
