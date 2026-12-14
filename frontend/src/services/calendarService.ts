import { api } from "./api";
import type { CalendarEvent } from "../types/calendar";

export const calendarService = {
  getEvents: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append("start_date", startDate);
    if (endDate) params.append("end_date", endDate);

    const response = await api.get<CalendarEvent[]>(
      `/calendar/?${params.toString()}`,
    );
    return response.data;
  },

  downloadIcs: async () => {
    const response = await api.get<Blob>("/calendar/export.ics", {
      responseType: "blob",
    });
    const url = window.URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "unitrilha-calendario.ics");
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
