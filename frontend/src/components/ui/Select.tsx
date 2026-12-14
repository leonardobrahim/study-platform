import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, X } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  dotColor?: string;
  disabled?: boolean;
}

interface SelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  sheetTitle?: string;
  disabled?: boolean;
  variant?: "light" | "sidebar";
  className?: string;
  "aria-label"?: string;
}

interface FloatingCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  isMobile: boolean;
}

export function Select({
  id,
  value,
  onChange,
  options,
  placeholder = "Selecione...",
  sheetTitle,
  disabled = false,
  variant = "light",
  className = "",
  "aria-label": ariaLabel,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<FloatingCoords>({
    top: 0,
    left: 0,
    width: 240,
    maxHeight: 240,
    isMobile: false,
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const computeCoords = useCallback((): FloatingCoords => {
    const isMobile = window.innerWidth < 640;
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect || isMobile) {
      return { top: 0, left: 0, width: 0, maxHeight: 320, isMobile };
    }

    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const openUpward = spaceBelow < 200 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(
      140,
      Math.min(260, openUpward ? spaceAbove : spaceBelow),
    );
    const estimatedHeight = Math.min(maxHeight, options.length * 42 + 12);
    const top = openUpward
      ? Math.max(12, rect.top - estimatedHeight - 6)
      : rect.bottom + 6;
    const left = Math.min(
      Math.max(12, rect.left),
      window.innerWidth - rect.width - 12,
    );

    return {
      top,
      left,
      width: rect.width,
      maxHeight,
      isMobile: false,
    };
  }, [options.length]);

  function handleToggle() {
    if (disabled) return;
    if (!isOpen) {
      setCoords(computeCoords());
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleResize = () => {
      setCoords(computeCoords());
    };

    window.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [isOpen, computeCoords]);

  const triggerClasses =
    variant === "sidebar"
      ? "w-full px-3 py-2 text-sm font-semibold bg-white/10 border border-white/15 rounded-xl text-white hover:bg-white/15 focus:ring-2 focus:ring-accent-300 outline-none flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed text-left"
      : "w-full px-3.5 py-2.5 text-sm bg-white border border-gray-300 rounded-xl text-gray-900 hover:border-gray-400 focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 outline-none flex items-center justify-between gap-2 transition-colors cursor-pointer disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed text-left";

  const optionList = (
    <div className="py-1.5 space-y-0.5">
      {options.length === 0 ? (
        <div className="px-4 py-3 text-sm text-gray-400 text-center">
          Nenhuma opção disponível
        </div>
      ) : (
        options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              disabled={option.disabled}
              role="option"
              aria-selected={isSelected}
              onClick={() => {
                if (option.disabled) return;
                onChange(option.value);
                setIsOpen(false);
              }}
              className={`w-full px-3.5 py-3 sm:py-2.5 text-left text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                isSelected
                  ? "bg-brand-50 text-brand-700 font-semibold"
                  : "text-gray-700 hover:bg-gray-50 font-medium"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0 flex-1">
                {option.dotColor && (
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: option.dotColor }}
                  />
                )}
                <span className="min-w-0">
                  <span className="block truncate">{option.label}</span>
                  {option.sublabel && (
                    <span className="block text-xs text-gray-400 truncate">
                      {option.sublabel}
                    </span>
                  )}
                </span>
              </span>
              {isSelected && (
                <Check size={16} className="text-brand-600 shrink-0" />
              )}
            </button>
          );
        })
      )}
    </div>
  );

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        className={`${triggerClasses} ${className}`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1">
          {selectedOption?.dotColor && (
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: selectedOption.dotColor }}
            />
          )}
          <span
            className={`truncate ${
              selectedOption
                ? ""
                : variant === "sidebar"
                  ? "text-white/70"
                  : "text-gray-400"
            }`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          } ${variant === "sidebar" ? "text-white/75" : "text-gray-400"}`}
        />
      </button>

      {isOpen &&
        createPortal(
          coords.isMobile ? (
            <div
              className="fixed inset-0 z-[80] bg-gray-900/50 backdrop-blur-[2px] flex items-end justify-center"
              onClick={() => setIsOpen(false)}
            >
              <div
                ref={menuRef}
                role="listbox"
                onClick={(e) => e.stopPropagation()}
                className="w-full bg-white rounded-t-3xl shadow-pop max-h-[75vh] flex flex-col animate-rise"
              >
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                  <span className="font-bold text-gray-900 text-base">
                    {sheetTitle || placeholder}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer"
                    aria-label="Fechar opções"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="overflow-y-auto px-2 pb-6">{optionList}</div>
              </div>
            </div>
          ) : (
            <div
              ref={menuRef}
              role="listbox"
              style={{
                position: "fixed",
                top: coords.top,
                left: coords.left,
                width: coords.width,
                maxHeight: coords.maxHeight,
              }}
              className="z-[80] bg-white rounded-2xl shadow-pop ring-1 ring-gray-900/10 overflow-y-auto px-1"
            >
              {optionList}
            </div>
          ),
          document.body,
        )}
    </>
  );
}
