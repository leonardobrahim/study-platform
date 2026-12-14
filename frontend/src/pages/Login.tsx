import { useState } from "react";
import type { FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useSlowFlag } from "../hooks/useSlowFlag";
import { AuthShell } from "../components/auth/AuthShell";
import { PasswordField } from "../components/auth/PasswordField";
import { Button } from "../components/ui";
import { describeAuthError } from "../utils/authErrors";
import { inputClass, labelClass } from "../utils/formStyles";

const DEMO_EMAIL = import.meta.env.VITE_DEMO_EMAIL || "portfolio@teste.com";
const DEMO_PASSWORD = import.meta.env.VITE_DEMO_PASSWORD || "portfolio123";

export function Login() {
  const { isAuthenticated, signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingDemo, setLoadingDemo] = useState(false);
  const isSlow = useSlowFlag(loading || loadingDemo);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signIn(email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(describeAuthError(err, "E-mail ou senha incorretos."));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setLoadingDemo(true);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);

    try {
      await signIn(DEMO_EMAIL, DEMO_PASSWORD);
      navigate("/dashboard");
    } catch (err) {
      setError(
        describeAuthError(
          err,
          "Não foi possível acessar a conta demo agora. Tente novamente.",
        ),
      );
    } finally {
      setLoadingDemo(false);
    }
  };

  return (
    <AuthShell
      title="Bem-vindo de volta"
      subtitle="Entre para continuar a sua trilha."
      footer={
        <p className="text-gray-500">
          Ainda não tem conta?{" "}
          <Link
            to="/signup"
            className="text-brand-600 font-bold hover:underline"
          >
            Criar conta
          </Link>
        </p>
      }
    >
      {error && (
        <div
          role="alert"
          className="bg-red-50 text-red-700 ring-1 ring-red-100 p-3.5 rounded-xl text-sm mb-5"
        >
          {error}
        </div>
      )}

      {isSlow && !error && (
        <div
          role="status"
          className="bg-accent-50 text-accent-700 ring-1 ring-accent-200 p-3.5 rounded-xl text-sm mb-5"
        >
          Acordando o servidor... na primeira visita do dia isso pode levar até
          1 minuto. Já já você entra!
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label htmlFor="login-email" className={labelClass}>
            E-mail
          </label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="voce@universidade.edu.br"
          />
        </div>

        <div>
          <label htmlFor="login-password" className={labelClass}>
            Senha
          </label>
          <PasswordField
            id="login-password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha"
          />
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={loading}
          disabled={loadingDemo}
          className="w-full"
        >
          {loading ? "Entrando..." : "Entrar"}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider">
          <span className="bg-gray-50 px-3 text-gray-400">
            ou conheça sem compromisso
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={handleDemoLogin}
        disabled={loading || loadingDemo}
        className="w-full flex items-center justify-center gap-2 bg-accent-50 text-accent-700 ring-1 ring-accent-200 font-bold py-3 px-4 rounded-2xl hover:bg-accent-100 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      >
        <Sparkles size={18} />
        {loadingDemo ? "Acessando conta demo..." : "Explorar com a conta demo"}
      </button>
    </AuthShell>
  );
}
