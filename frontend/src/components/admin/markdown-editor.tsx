"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import "@uiw/react-md-editor/markdown-editor.css";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

const UPLOAD_URL = "/api/admin/upload";
const UPLOAD_CATEGORY = "question_image";

function insertAtCursor(
  text: string,
  insert: string,
  selectionStart: number,
  selectionEnd: number
): string {
  return text.slice(0, selectionStart) + insert + text.slice(selectionEnd);
}

export interface AdminMarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  height?: number;
  placeholder?: string;
  "data-color-mode"?: "light" | "dark";
}

export function AdminMarkdownEditor({
  value,
  onChange,
  height = 200,
  placeholder = "Введите текст (Markdown). Ctrl+V — вставить изображение.",
  "data-color-mode": colorMode = "light",
}: AdminMarkdownEditorProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handlePaste = useCallback(
    async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const files = e.clipboardData?.files;
      if (!files?.length) return;

      const file = Array.from(files).find((f) => f.type.startsWith("image/"));
      if (!file) return;

      e.preventDefault();
      setUploadError(null);
      setUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("category", UPLOAD_CATEGORY);

        const res = await fetch(UPLOAD_URL, {
          method: "POST",
          credentials: "include",
          body: formData,
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          setUploadError(data.error || "Ошибка загрузки");
          return;
        }

        const fileUrl = data.data?.file?.fileUrl;
        if (!fileUrl) {
          setUploadError("Нет URL в ответе");
          return;
        }

        const textarea = e.target as HTMLTextAreaElement;
        const start = textarea.selectionStart ?? value.length;
        const end = textarea.selectionEnd ?? value.length;
        const markdown = `![image](${fileUrl})`;
        const newValue = insertAtCursor(value, markdown, start, end);
        onChange(newValue);
      } catch (err) {
        setUploadError(err instanceof Error ? err.message : "Ошибка загрузки");
      } finally {
        setUploading(false);
      }
    },
    [value, onChange]
  );

  return (
    <div className="admin-markdown-editor">
      <MDEditor
        value={value}
        onChange={(val) => onChange(val ?? "")}
        height={height}
        preview="live"
        hideToolbar={false}
        visibleDragbar={true}
        textareaProps={{
          placeholder,
          onPaste: handlePaste,
        }}
        data-color-mode={colorMode}
      />
      {uploading && (
        <p className="text-sm text-amber-600 mt-2">Загрузка изображения...</p>
      )}
      {uploadError && (
        <p className="text-sm text-red-500 mt-2">{uploadError}</p>
      )}
    </div>
  );
}
