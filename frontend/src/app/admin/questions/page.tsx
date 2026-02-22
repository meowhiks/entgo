"use client";

import { useEffect, useState } from "react";
import { AdminMarkdownEditor } from "@/components/admin/markdown-editor";
import { Plus, ChevronDown, ChevronUp } from "lucide-react";

interface Question {
  id: string;
  text: string;
  type: string;
  subject: { name: string; code: string };
  topic: { name: string } | null;
  difficulty: number;
  points: number;
}

const QUESTION_TYPES = [
  { value: "single", label: "Один ответ" },
  { value: "multiple", label: "Несколько ответов" },
  { value: "matching", label: "Соответствие" },
  { value: "context_image", label: "Контекст (изображение)" },
  { value: "context_document", label: "Контекст (документ)" },
  { value: "reading", label: "Чтение" },
];

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [subjects, setSubjects] = useState<{ id: string; name: string; code: string }[]>([]);
  const [topics, setTopics] = useState<{ id: string; name: string; subjectId: string }[]>([]);
  const [createText, setCreateText] = useState("");
  const [createExplanation, setCreateExplanation] = useState("");
  const [createSubjectId, setCreateSubjectId] = useState("");
  const [createTopicId, setCreateTopicId] = useState("");
  const [createType, setCreateType] = useState("single");
  const [createSaving, setCreateSaving] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const loadQuestions = () => {
    setLoading(true);
    fetch(`/api/admin/questions?page=1&limit=20`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          setQuestions(data.data.questions);
          setPagination(data.data.pagination);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    fetch("/api/admin/topics", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data?.topics) setTopics(data.data.topics);
      })
      .catch(() => {});
    fetch("/api/subjects", { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.data?.subjects) setSubjects(data.data.subjects);
      })
      .catch(() => {});
  }, []);

  const filteredTopics = createSubjectId
    ? topics.filter((t) => t.subjectId === createSubjectId)
    : topics;

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createSubjectId || !createText.trim()) return;
    setCreateError(null);
    setCreateSaving(true);
    try {
      const res = await fetch("/api/admin/questions", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectId: createSubjectId,
          topicId: createTopicId || undefined,
          text: createText.trim(),
          explanation: createExplanation.trim() || undefined,
          type: createType,
          options: [{ label: "A", text: "", isCorrect: false, order: 0 }],
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCreateText("");
        setCreateExplanation("");
        setShowCreate(false);
        loadQuestions();
      } else {
        setCreateError(data.error || "Ошибка сохранения");
      }
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Ошибка");
    } finally {
      setCreateSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Вопросы</h1>
      <p className="text-gray-600 text-sm">
        Список вопросов. Текст и объяснение — Markdown. Ctrl+V в редакторе вставляет изображение (загрузка на /api/admin/upload).
      </p>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setShowCreate(!showCreate)}
          className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-900 hover:bg-gray-50"
        >
          <span className="flex items-center gap-2">
            <Plus className="w-4 h-4" /> Добавить вопрос
          </span>
          {showCreate ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showCreate && (
          <form onSubmit={handleCreateQuestion} className="border-t border-gray-200 p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Предмет</label>
              <select
                value={createSubjectId}
                onChange={(e) => {
                  setCreateSubjectId(e.target.value);
                  setCreateTopicId("");
                }}
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-900 bg-white"
                required
              >
                <option value="">Выберите предмет</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Тема (необязательно)</label>
              <select
                value={createTopicId}
                onChange={(e) => setCreateTopicId(e.target.value)}
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-900 bg-white"
              >
                <option value="">—</option>
                {filteredTopics.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Тип</label>
              <select
                value={createType}
                onChange={(e) => setCreateType(e.target.value)}
                className="w-full max-w-xs px-3 py-2 rounded-lg border border-gray-200 text-gray-900 bg-white"
              >
                {QUESTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Текст вопроса (Markdown, Ctrl+V — вставить картинку)</label>
              <AdminMarkdownEditor
                value={createText}
                onChange={setCreateText}
                height={180}
                placeholder="Текст вопроса..."
                data-color-mode="light"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Объяснение (необязательно, Markdown)</label>
              <AdminMarkdownEditor
                value={createExplanation}
                onChange={setCreateExplanation}
                height={120}
                placeholder="Объяснение ответа..."
                data-color-mode="light"
              />
            </div>
            {createError && <p className="text-sm text-red-500">{createError}</p>}
            <button
              type="submit"
              disabled={createSaving}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-sm font-medium"
            >
              {createSaving ? "Сохранение..." : "Сохранить вопрос"}
            </button>
          </form>
        )}
      </div>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Вопрос</th>
                <th className="px-4 py-3 font-medium">Тип</th>
                <th className="px-4 py-3 font-medium">Предмет / Тема</th>
                <th className="px-4 py-3 font-medium">Сложность</th>
              </tr>
            </thead>
            <tbody>
              {questions.map((q) => (
                <tr key={q.id} className="border-t border-gray-200">
                  <td className="px-4 py-3 max-w-md">
                    <p className="text-gray-900 line-clamp-2">{q.text}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{q.type}</td>
                  <td className="px-4 py-3 text-gray-600">
                    {q.subject?.name} {q.topic ? ` / ${q.topic.name}` : ""}
                  </td>
                  <td className="px-4 py-3 text-gray-600">{q.difficulty}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="px-4 py-3 border-t border-gray-200 text-gray-500 text-sm">
            Страница {pagination.page} из {pagination.totalPages} ({pagination.total} вопросов)
          </div>
        </div>
      )}
    </div>
  );
}
