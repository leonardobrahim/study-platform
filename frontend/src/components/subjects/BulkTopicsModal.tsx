import { useMemo, useState, type FormEvent } from "react";
import { ListPlus } from "lucide-react";
import { topicService } from "../../services/topicService";
import { useToast } from "../../hooks/useToast";
import { Button, Modal, Select } from "../ui";

interface BulkTopicsModalProps {
  isOpen: boolean;
  subjectId: string;
  onClose: () => void;
  onImported: () => Promise<void>;
}

export function BulkTopicsModal({
  isOpen,
  subjectId,
  onClose,
  onImported,
}: BulkTopicsModalProps) {
  const toast = useToast();
  const [rawText, setRawText] = useState("");
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">(
    "MEDIUM",
  );
  const [saving, setSaving] = useState(false);

  const lineCount = useMemo(
    () =>
      rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean).length,
    [rawText],
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (lineCount === 0) {
      toast.warning("Cole pelo menos uma linha de conteúdo.");
      return;
    }

    setSaving(true);
    try {
      const created = await topicService.createTopicsBulk({
        subject_id: subjectId,
        raw_text: rawText,
        difficulty,
      });
      toast.success(`${created.length} conteúdo(s) importado(s) com sucesso!`);
      setRawText("");
      await onImported();
      onClose();
    } catch {
      toast.error("Não foi possível importar os conteúdos em lote.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Importar tópicos em lote"
      subtitle="Cole a ementa ou lista de tópicos (um por linha)."
      icon={<ListPlus className="text-brand-600" size={20} />}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Conteúdos (1 por linha)
          </label>
          <textarea
            rows={7}
            required
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={
              "1. Limites e Continuidade\n2. Derivadas Parciais\n- Regra da Cadeia\n- Integrais Múltiplas"
            }
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm font-mono"
          />
          <p className="text-xs text-gray-500 mt-1">
            {lineCount} {lineCount === 1 ? "tópico detectado" : "tópicos detectados"} (numeração e marcadores iniciais são limpos automaticamente).
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Dificuldade padrão
          </label>
          <Select
            value={difficulty}
            onChange={(val) =>
              setDifficulty(val as "EASY" | "MEDIUM" | "HARD")
            }
            sheetTitle="Dificuldade padrão"
            options={[
              { value: "EASY", label: "Fácil", dotColor: "#16a34a" },
              { value: "MEDIUM", label: "Médio", dotColor: "#d97706" },
              { value: "HARD", label: "Difícil", dotColor: "#e11d48" },
            ]}
          />
        </div>

        <div className="flex gap-3 pt-1">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Cancelar
          </Button>
          <Button
            type="submit"
            isLoading={saving}
            disabled={lineCount === 0}
            className="flex-1"
          >
            {saving ? "Importando..." : `Importar (${lineCount})`}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
