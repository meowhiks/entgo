"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { MessageCircle } from "lucide-react";

export default function MessagesPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="rounded-full h-12 w-12 bg-stone-300 dark:bg-stone-600 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-black dark:text-white mb-1">Сообщения</h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm">Уведомления и переписка с поддержкой</p>
      </div>

      <div className="rounded-2xl p-12 bg-stone-50 dark:bg-stone-900/30 text-center">
        <div className="w-14 h-14 rounded-full bg-stone-200 dark:bg-stone-700 flex items-center justify-center mx-auto mb-4">
          <MessageCircle className="w-7 h-7 text-black dark:text-white" />
        </div>
        <h3 className="font-semibold text-black dark:text-white mb-2">Нет сообщений</h3>
        <p className="text-sm text-stone-600 dark:text-stone-400">Здесь появятся уведомления и ответы поддержки</p>
      </div>
    </div>
  );
}
