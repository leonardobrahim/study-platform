import { useMemo, useState, type FormEvent } from "react";
import { ListPlus } from "lucide-react";
import { topicService } from "../../services/topicService";
import { useToast } from "../../hooks/useToast";
import { Button, Modal } from "../ui";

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
      icon={<ListPlus className="text-indigo-600" size={20} />}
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
            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-mono"
          />
          <p className="text-xs text-gray-500 mt-1">
            {lineCount} {lineCount === 1 ? "tópico detectado" : "tópicos detectados"} (numeração e marcadores iniciais são limpos automaticamente).
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Dificuldade padrão
          </label>
          <select
            value={difficulty}
            onChange={(e) =>
              setDifficulty(e.target.value as "EASY" | "MEDIUM" | "HARD")
            }
            className="w-full px-3.5 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-sm"
          >
            <option value="EASY">Fácil</option>
            <option value="MEDIUM">Médio</option>
            <option value="HARD">Difícil</option>
          </select>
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
