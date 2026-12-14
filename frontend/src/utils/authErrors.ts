import axios from "axios";

/**
 * Traduz erros de autenticação em mensagens úteis.
 * Sem resposta HTTP normalmente significa servidor offline ou "acordando"
 * (planos gratuitos de hospedagem hibernam após inatividade).
 */
export function describeAuthError(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Não conseguimos falar com o servidor agora. Se ele estava em repouso, pode levar até 1 minuto para acordar. Tente novamente em instantes.";
    }
    const detail = error.response.data?.detail;
    if (typeof detail === "string" && error.response.status !== 401) {
      return detail;
    }
    if (error.response.status >= 500) {
      return "O servidor teve um problema temporário. Tente novamente em instantes.";
    }
  }
  return fallback;
}
