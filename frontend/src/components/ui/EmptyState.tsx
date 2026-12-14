import type { ReactNode } from "react";
import { Card } from "./Card";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <Card
      padding="lg"
      className={`text-center flex flex-col items-center justify-center ${className}`}
    >
      {icon && (
        <div className="relative mb-4">
          <span
            className="absolute -inset-2 rounded-full bg-accent-100/70"
            aria-hidden="true"
          />
          <div className="relative w-14 h-14 rounded-2xl bg-brand-50 text-brand-600 ring-1 ring-brand-100 flex items-center justify-center">
            {icon}
          </div>
        </div>
      )}
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 mt-1.5 max-w-md">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}
