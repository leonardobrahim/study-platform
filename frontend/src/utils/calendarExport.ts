import type { CalendarEvent } from "../types/calendar";

const TYPE_LABELS: Record<CalendarEvent["type"], string> = {
  TASK: "Tarefa",
  SESSION: "Sessão",
  ASSESSMENT: "Avaliação",
  REVIEW: "Revisão",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendente",
  COMPLETED: "Concluído",
};

function csvEscape(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

function htmlEscape(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function downloadCalendarCsv(
  events: CalendarEvent[],
  monthLabel: string,
): void {
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const header = ["Data", "Horário", "Tipo", "Título", "Disciplina", "Status"];
  const rows = sorted.map((event) => {
    const dt = new Date(event.date);
    const dateStr = dt.toLocaleDateString("pt-BR");
    const timeStr = dt.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const typeLabel = TYPE_LABELS[event.type] ?? event.type;
    const statusLabel = event.status
      ? (STATUS_LABELS[event.status] ?? event.status)
      : "—";

    return [
      dateStr,
      timeStr,
      typeLabel,
      event.title,
      event.subject_name || "Geral",
      statusLabel,
    ]
      .map(csvEscape)
      .join(";");
  });

  // UTF-8 BOM + semicolon separator so Excel in pt-BR opens columns and accents cleanly
  const csvContent = "\uFEFF" + [header.join(";"), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = monthLabel.toLowerCase().replace(/\s+/g, "-");
  link.href = url;
  link.setAttribute("download", `unitrilha-calendario-${slug}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export function exportCalendarPdf(
  events: CalendarEvent[],
  monthLabel: string,
): boolean {
  const sorted = [...events].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const printWindow = window.open("", "_blank", "width=900,height=700");
  if (!printWindow) {
    return false;
  }

  const rowsHtml =
    sorted.length === 0
      ? `<tr><td colspan="5" style="text-align:center;padding:24px;color:#6b7280;">Nenhum evento registrado neste mês.</td></tr>`
      : sorted
          .map((event) => {
            const dt = new Date(event.date);
            const dateStr = dt.toLocaleDateString("pt-BR");
            const timeStr = dt.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            });
            const typeLabel = TYPE_LABELS[event.type] ?? event.type;
            const statusLabel = event.status
              ? (STATUS_LABELS[event.status] ?? event.status)
              : "—";

            return `
              <tr>
                <td>${htmlEscape(dateStr)} <span style="color:#6b7280;">${htmlEscape(timeStr)}</span></td>
                <td>${htmlEscape(typeLabel)}</td>
                <td><strong>${htmlEscape(event.title)}</strong></td>
                <td>${htmlEscape(event.subject_name || "Geral")}</td>
                <td>${htmlEscape(statusLabel)}</td>
              </tr>
            `;
          })
          .join("");

  printWindow.document.write(`
    <!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>Calendário de Estudos - ${htmlEscape(monthLabel)}</title>
        <style>
          body { font-family: Arial, Helvetica, sans-serif; color: #111827; margin: 32px; }
          h1 { font-size: 20px; margin: 0 0 4px; }
          p { font-size: 13px; color: #6b7280; margin: 0 0 20px; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th, td { border: 1px solid #e5e7eb; padding: 8px 10px; text-align: left; }
          th { background: #f9fafb; font-weight: 700; color: #374151; }
          tr:nth-child(even) td { background: #fcfcfd; }
          @media print {
            body { margin: 16px; }
          }
        </style>
      </head>
      <body>
        <h1>Cronograma de Estudos — ${htmlEscape(monthLabel)}</h1>
        <p>Exportado pela UniTrilha (${sorted.length} evento(s))</p>
        <table>
          <thead>
            <tr>
              <th>Data / Hora</th>
              <th>Tipo</th>
              <th>Atividade</th>
              <th>Disciplina</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
  return true;
}
