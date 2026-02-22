"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileQuestion,
  BarChart3,
  CreditCard,
  Settings,
  Shield,
  LogOut,
  Layers,
} from "lucide-react";

const menuItems = [
  { href: "/admin", label: "Обзор", icon: LayoutDashboard },
  { href: "/admin/variants", label: "Варианты", icon: Layers },
  { href: "/admin/questions", label: "Вопросы", icon: FileQuestion },
  { href: "/admin/users", label: "Пользователи", icon: Users },
  { href: "/admin/analytics", label: "Аналитика", icon: BarChart3 },
  { href: "/admin/payments", label: "Платежи", icon: CreditCard },
  { href: "/admin/settings", label: "Настройки и 2FA", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/stats", { credentials: "include" })
      .then((res) => {
        if (cancelled) return;
        setAllowed(res.ok);
      })
      .catch(() => {
        if (!cancelled) setAllowed(false);
      });
    return () => { cancelled = true; };
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    setLoginLoading(false);
    if (data.success) {
      setAllowed(true);
      setPassword("");
    } else {
      setLoginError(data.error || "Неверный пароль");
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST", credentials: "include" });
    setAllowed(false);
    setPassword("");
  };

  if (allowed === null) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Shield className="w-10 h-10 text-amber-500 animate-pulse" />
          <p className="text-gray-600">Проверка доступа...</p>
        </div>
      </div>
    );
  }

  if (!allowed) {
    return (
      <div className="min-h-screen bg-gray-50 text-gray-900 flex items-center justify-center">
        <div className="w-full max-w-sm p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Shield className="w-8 h-8 text-amber-500" />
            <h1 className="text-xl font-semibold text-gray-900">ENTgo Admin</h1>
          </div>
          <p className="text-gray-600 text-sm mb-4">Введите пароль админки</p>
          <form onSubmit={handleAdminLogin} className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Пароль"
              required
              autoFocus
              className="w-full px-4 py-3 rounded-lg bg-gray-50 border border-gray-200 text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500"
            />
            {loginError && (
              <p className="text-sm text-red-500">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white font-medium rounded-lg"
            >
              {loginLoading ? "Вход..." : "Войти"}
            </button>
          </form>
          <p className="text-gray-500 text-xs mt-4">
            Dev: 4321. Prod: ADMIN из .env. npm run create-admin — задать ADMIN.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 flex">
      <aside className="w-72 flex-shrink-0 border-r border-gray-200 bg-gray-50 flex flex-col">
        <div className="h-14 flex items-center px-4 border-b border-gray-200">
          <Link href="/admin" className="flex items-center gap-2 font-semibold text-gray-900">
            <Shield className="w-6 h-6 text-amber-500" />
            ENTgo Admin
          </Link>
        </div>
        <nav className="p-2 flex-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                  isActive ? "bg-amber-500/20 text-amber-600" : "text-gray-600 hover:bg-white/80 hover:text-gray-900"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-2 border-t border-gray-200">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-white/80 hover:text-gray-900 w-full"
          >
            <LogOut className="w-5 h-5" />
            Выйти
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-auto p-6 bg-gray-50">{children}</main>
    </div>
  );
}
