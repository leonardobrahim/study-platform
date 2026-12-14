import type { ReactNode } from "react";
import { Calculator, RotateCw, Timer } from "lucide-react";
import { BrandLogo } from "../ui/BrandLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

const highlights = [
  {
    icon: Timer,
    title: "Foco que te acompanha",
    text: "O cronômetro continua rodando em qualquer tela do app.",
  },
  {
    icon: RotateCw,
    title: "Revisões no tempo certo",
    text: "Intervalos de 1, 3, 7, 15 e 30 dias agendados por você.",
  },
  {
    icon: Calculator,
    title: "Rumo à aprovação",
    text: "Veja quanto precisa tirar nas próximas provas para passar.",
  },
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: AuthShellProps) {
  return (
    <div className="min-h-screen flex flex-col lg:grid lg:grid-cols-[1.05fr_1fr] bg-gray-50">
      <aside className="relative overflow-hidden bg-brand-900 bg-[radial-gradient(110%_70%_at_0%_0%,rgba(20,168,154,0.35),transparent_60%)] text-white px-6 pt-6 pb-11 sm:px-10 sm:pt-8 sm:pb-12 lg:px-14 lg:py-12 flex flex-col justify-between gap-6 lg:gap-12">
        <svg
          className="pointer-events-none absolute -right-8 bottom-0 w-[520px] opacity-40 hidden lg:block"
          viewBox="0 0 520 420"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M20 400C120 330 90 220 200 200S330 250 360 150 450 60 500 40"
            stroke="#5eead4"
            strokeWidth="3"
            strokeDasharray="2 12"
            strokeLinecap="round"
          />
          <circle cx="20" cy="400" r="6" fill="#fff" />
          <circle cx="500" cy="40" r="11" fill="#fbbf24" />
        </svg>

        <BrandLogo tone="light" size={44} className="relative" />

        <div className="relative max-w-lg space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-[1.08] tracking-tight">
            Sua trilha até a aprovação,{" "}
            <span className="text-accent-300">um passo por dia.</span>
          </h2>
          <p className="hidden sm:block text-brand-100/80 text-base lg:text-lg max-w-md">
            Disciplinas, foco, revisões e notas em um só lugar, como um
            copiloto para o seu semestre.
          </p>

          <ul className="hidden lg:block space-y-4 pt-2">
            {highlights.map((item) => (
              <li key={item.title} className="flex items-start gap-3.5">
                <span className="mt-0.5 w-10 h-10 shrink-0 rounded-xl bg-white/10 ring-1 ring-white/15 flex items-center justify-center text-accent-300">
                  <item.icon size={20} />
                </span>
                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="text-sm text-brand-100/70">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative hidden lg:block text-xs text-brand-200/60">
          UniTrilha · feito para quem estuda de verdade.
        </p>
      </aside>

      <main className="relative z-10 flex-1 flex items-start lg:items-center justify-center -mt-5 lg:mt-0 rounded-t-3xl lg:rounded-none bg-gray-50 px-5 pt-7 pb-10 sm:px-8 sm:pt-9 lg:p-8">
        <div className="w-full max-w-md animate-rise">
          <div className="mb-7">
            <h1 className="text-3xl font-extrabold text-gray-900">{title}</h1>
            <p className="text-gray-500 mt-1.5">{subtitle}</p>
          </div>

          {children}

          {footer && <div className="mt-8 text-center text-sm">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
