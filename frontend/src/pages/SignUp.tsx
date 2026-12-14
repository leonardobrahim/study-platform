import { useState } from "react";
import type { FormEvent } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useSlowFlag } from "../hooks/useSlowFlag";
import { AuthShell } from "../components/auth/AuthShell";
import { PasswordField } from "../components/auth/PasswordField";
import { Button } from "../components/ui";
import { describeAuthError } from "../utils/authErrors";
import { inputClass, labelClass } from "../utils/formStyles";

export function SignUp() {
  const { isAuthenticated, signUp } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isSlow = useSlowFlag(loading);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSignUp = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não coincidem.");
      return;
    }

    setLoading(true);

    try {
      await signUp(name, email, password);
      navigate("/dashboard");
    } catch (err: unknown) {
      setError(
        describeAuthError(
          err,
          "Não foi possível criar sua conta. Tente novamente.",
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Comece a sua trilha"
      subtitle="Crie sua conta em menos de um minuto."
      footer={
        <p className="text-gray-500">
          Já tem uma conta?{" "}
          <Link
            to="/login"
            className="text-brand-600 font-bold hover:underline"
          >
            Entrar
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
          1 minuto.
        </div>
      )}

      <form onSubmit={handleSignUp} className="space-y-4">
        <div>
          <label htmlFor="signup-name" className={labelClass}>
            Nome
          </label>
          <input
            id="signup-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
            placeholder="Como podemos te chamar?"
          />
        </div>

        <div>
          <label htmlFor="signup-email" className={labelClass}>
            E-mail
          </label>
          <input
            id="signup-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
            placeholder="voce@universidade.edu.br"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="signup-password" className={labelClass}>
              Senha
            </label>
            <PasswordField
              id="signup-password"
              required
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mín. 6 caracteres"
            />
          </div>
          <div>
            <label htmlFor="signup-confirm" className={labelClass}>
              Confirmar senha
            </label>
            <PasswordField
              id="signup-confirm"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a senha"
            />
          </div>
        </div>

        <Button type="submit" size="lg" isLoading={loading} className="w-full">
          {loading ? "Criando conta..." : "Criar minha conta"}
        </Button>
      </form>
    </AuthShell>
  );
}
