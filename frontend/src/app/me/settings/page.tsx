"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { User, Mail, Bell, Shield, Save, Wallet } from "lucide-react";

function BalanceTopUp({ refreshUser }: { refreshUser: () => Promise<void> }) {
  const [loading, setLoading] = useState(false);
  const amounts = [500, 1000, 2000, 5000];

  const handleTopUp = async (amount: number) => {
    setLoading(true);
    try {
      const res = await fetch("/api/payments/init", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "balance_topup", amount }),
      });
      const data = await res.json();
      if (data.success && data.data?.kaspiPayUrl) {
        window.location.href = data.data.kaspiPayUrl;
      } else if (data.success && data.data?.paidWithBalance) {
        await refreshUser();
      } else {
        alert(data.error || "Ошибка пополнения");
      }
    } catch {
      alert("Ошибка сети");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex gap-2">
      {amounts.map((amt) => (
        <button
          key={amt}
          type="button"
          disabled={loading}
          onClick={() => handleTopUp(amt)}
          className="rounded-lg px-3 py-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white text-sm font-medium"
        >
          +{amt} ₸
        </button>
      ))}
    </div>
  );
}

const NOTIFICATION_KEYS = {
  emailReminders: "entgo_notif_email",
  streakReminders: "entgo_notif_streak",
  testResults: "entgo_notif_test",
} as const;

export default function SettingsPage() {
  const { user, isLoading: authLoading, refreshUser } = useAuth();
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailReminders, setEmailReminders] = useState(true);
  const [streakReminders, setStreakReminders] = useState(true);
  const [testResults, setTestResults] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.name) {
      const parts = user.name.trim().split(/\s+/);
      setFirstName(parts[0] || "");
      setLastName(parts.slice(1).join(" ") || "");
    }
  }, [user?.name]);

  useEffect(() => {
    setEmailReminders(localStorage.getItem(NOTIFICATION_KEYS.emailReminders) !== "false");
    setStreakReminders(localStorage.getItem(NOTIFICATION_KEYS.streakReminders) !== "false");
    setTestResults(localStorage.getItem(NOTIFICATION_KEYS.testResults) !== "false");
  }, []);

  const showMessage = (type: "ok" | "err", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(" ");
    if (name.length < 2) {
      showMessage("err", "Укажите имя (минимум 2 символа)");
      return;
    }
    setSavingProfile(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ name }),
      });
      const data = await res.json();
      if (data.success) {
        await refreshUser();
        showMessage("ok", "Профиль сохранён");
      } else {
        showMessage("err", data.error || "Ошибка сохранения");
      }
    } catch {
      showMessage("err", "Ошибка сети");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleNotificationChange = (key: keyof typeof NOTIFICATION_KEYS, value: boolean) => {
    localStorage.setItem(NOTIFICATION_KEYS[key], value ? "true" : "false");
    if (key === "emailReminders") setEmailReminders(value);
    if (key === "streakReminders") setStreakReminders(value);
    if (key === "testResults") setTestResults(value);
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showMessage("err", "Заполните все поля пароля");
      return;
    }
    if (newPassword.length < 8) {
      showMessage("err", "Новый пароль — минимум 8 символов");
      return;
    }
    if (newPassword !== confirmPassword) {
      showMessage("err", "Пароли не совпадают");
      return;
    }
    setSavingPassword(true);
    setMessage(null);
    try {
      const res = await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        showMessage("ok", "Пароль изменён");
      } else {
        showMessage("err", data.error || "Ошибка смены пароля");
      }
    } catch {
      showMessage("err", "Ошибка сети");
    } finally {
      setSavingPassword(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="rounded-full h-12 w-12 bg-stone-300 dark:bg-stone-600 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-black dark:text-white mb-1">Настройки</h1>
        <p className="text-stone-600 dark:text-stone-400 text-sm">Управление профилем, уведомлениями и безопасностью</p>
      </div>

      {message && (
        <div
          className={`rounded-xl px-4 py-3 text-sm ${
            message.type === "ok"
              ? "bg-stone-200 dark:bg-stone-700 text-black dark:text-white"
              : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
          }`}
        >
          {message.text}
        </div>
      )}

      <section className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <User className="w-5 h-5 text-black dark:text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">Профиль</h2>
            <p className="text-sm text-stone-500 dark:text-stone-500">Имя и фамилия</p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">Имя</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Имя"
              className="w-full rounded-lg px-4 py-2.5 bg-white dark:bg-stone-800 text-black dark:text-white placeholder:text-stone-400 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">Фамилия</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Фамилия"
              className="w-full rounded-lg px-4 py-2.5 bg-white dark:bg-stone-800 text-black dark:text-white placeholder:text-stone-400 text-sm outline-none"
            />
          </div>
        </div>
        <button
          onClick={handleSaveProfile}
          disabled={savingProfile}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 bg-stone-300 dark:bg-stone-600 text-black dark:text-white text-sm font-medium disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {savingProfile ? "Сохранение..." : "Сохранить"}
        </button>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />

      <section className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-black dark:text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">Баланс</h2>
            <p className="text-sm text-stone-500 dark:text-stone-500">Для оплаты тестов и VIP</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-2xl font-bold text-black dark:text-white">
            {(user.balance ?? 0).toLocaleString()} ₸
          </span>
          <BalanceTopUp refreshUser={refreshUser} />
        </div>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />

      <section className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <Mail className="w-5 h-5 text-black dark:text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">Почта</h2>
            <p className="text-sm text-stone-500 dark:text-stone-500">Email для входа и уведомлений</p>
          </div>
        </div>
        <div className="rounded-lg px-4 py-3 bg-white dark:bg-stone-800 text-black dark:text-white text-sm">
          {user.email}
        </div>
        <p className="mt-2 text-xs text-stone-500 dark:text-stone-500">
          Смена email будет доступна после доработки бэкенда (подтверждение по письму).
        </p>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />

      <section className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <Bell className="w-5 h-5 text-black dark:text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">Уведомления</h2>
            <p className="text-sm text-stone-500 dark:text-stone-500">Напоминания и рассылки на почту</p>
          </div>
        </div>
        <div className="space-y-4">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm text-black dark:text-white">Напоминания о серии (streak)</span>
            <input
              type="checkbox"
              checked={streakReminders}
              onChange={(e) => handleNotificationChange("streakReminders", e.target.checked)}
              className="w-5 h-5 rounded bg-stone-200 dark:bg-stone-700 text-stone-600 focus:ring-0"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm text-black dark:text-white">Результаты тестов на почту</span>
            <input
              type="checkbox"
              checked={testResults}
              onChange={(e) => handleNotificationChange("testResults", e.target.checked)}
              className="w-5 h-5 rounded bg-stone-200 dark:bg-stone-700 text-stone-600 focus:ring-0"
            />
          </label>
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <span className="text-sm text-black dark:text-white">Прочие рассылки (VIP, акции)</span>
            <input
              type="checkbox"
              checked={emailReminders}
              onChange={(e) => handleNotificationChange("emailReminders", e.target.checked)}
              className="w-5 h-5 rounded bg-stone-200 dark:bg-stone-700 text-stone-600 focus:ring-0"
            />
          </label>
        </div>
        <p className="mt-3 text-xs text-stone-500 dark:text-stone-500">
          Настройки сохраняются локально. После появления API на бэкенде будут синхронизироваться с сервером.
        </p>
      </section>

      <div className="h-px bg-stone-200 dark:bg-stone-700" aria-hidden />

      <section className="rounded-2xl p-6 bg-stone-50 dark:bg-stone-900/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-lg bg-stone-200 dark:bg-stone-700 flex items-center justify-center">
            <Shield className="w-5 h-5 text-black dark:text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-black dark:text-white">Безопасность</h2>
            <p className="text-sm text-stone-500 dark:text-stone-500">Смена пароля</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">Текущий пароль</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg px-4 py-2.5 bg-white dark:bg-stone-800 text-black dark:text-white placeholder:text-stone-400 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">Новый пароль</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Минимум 8 символов"
              className="w-full rounded-lg px-4 py-2.5 bg-white dark:bg-stone-800 text-black dark:text-white placeholder:text-stone-400 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black dark:text-white mb-1.5">Подтвердите новый пароль</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg px-4 py-2.5 bg-white dark:bg-stone-800 text-black dark:text-white placeholder:text-stone-400 text-sm outline-none"
            />
          </div>
        </div>
        <button
          onClick={handleChangePassword}
          disabled={savingPassword}
          className="mt-4 inline-flex items-center gap-2 rounded-lg px-4 py-2.5 bg-stone-300 dark:bg-stone-600 text-black dark:text-white text-sm font-medium disabled:opacity-50"
        >
          <Shield className="w-4 h-4" />
          {savingPassword ? "Сохранение..." : "Изменить пароль"}
        </button>
      </section>
    </div>
  );
}
