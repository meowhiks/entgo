// layout.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/contexts/theme-context";
import { useAuth } from "@/contexts/auth-context";
import {
  LayoutGrid,
  BookOpen,
  Trophy,
  BarChart3,
  FolderOpen,
  MessageCircle,
  Settings,
  Search,
  Sun,
  Moon,
  Bell,
  ChevronLeft,
  ChevronRight,
  Wallet,
} from "lucide-react";

const menuItems = [
  { href: "/me/dashboard", label: "Обзор", icon: LayoutGrid },
  { href: "/me/tests", label: "Тесты", icon: BookOpen },
  { href: "/me/leaderboard", label: "Рейтинг", icon: Trophy },
  { href: "/me/analytics", label: "Аналитика", icon: BarChart3 },
  { href: "/me/courses", label: "Варианты", icon: FolderOpen },
  { href: "/me/messages", label: "Сообщения", icon: MessageCircle, badge: 2 },
  { href: "/me/settings", label: "Настройки", icon: Settings },
];

export default function MeLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, toggleTheme, mounted } = useTheme();
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const userInitials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "У";

  return (
    <div className="min-h-screen bg-white dark:bg-[#111] text-black dark:text-white font-sans">
      <aside
        className={`fixed left-0 top-0 h-full bg-white dark:bg-[#111] z-40 flex flex-col ${
          isSidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="absolute right-0 top-0 bottom-0 w-px bg-stone-200 dark:bg-stone-700" aria-hidden />
        <div className={`h-16 flex items-center flex-shrink-0 ${isSidebarOpen ? "px-5" : "px-0 justify-center"}`}>
          <Link href="/me/dashboard" className={`flex items-center gap-3 ${isSidebarOpen ? "" : "w-full justify-center"}`}>
            <div className="w-9 h-9 rounded-lg bg-stone-100 dark:bg-stone-800 flex items-center justify-center font-bold text-lg text-black dark:text-white shrink-0">
              E
            </div>
            {isSidebarOpen && (
              <span className="font-semibold text-lg tracking-tight text-black dark:text-white">ENTgo</span>
            )}
          </Link>
        </div>

        <nav className="p-2 space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${
                  isSidebarOpen ? "justify-start" : "justify-center"
                } ${
                  isActive
                    ? "bg-stone-200 dark:bg-stone-700 text-black dark:text-white font-medium"
                    : "text-stone-600 dark:text-stone-400"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {isSidebarOpen && (
                  <>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span className="ml-auto text-[10px] font-medium text-stone-500 dark:text-stone-400 bg-stone-200 dark:bg-stone-700 px-2 py-0.5 rounded">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
                {!isSidebarOpen && item.badge && (
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-stone-400 dark:bg-stone-500 rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className={`${isSidebarOpen ? "ml-64" : "ml-20"}`}>
        <header className="h-14 bg-white dark:bg-[#111] sticky top-0 z-30 px-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 rounded-lg text-stone-600 dark:text-stone-400"
            >
              {isSidebarOpen ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
            </button>
            <h1 className="text-base font-medium text-black dark:text-white">
              {menuItems.find((item) => item.href === pathname)?.label || "Обзор"}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-2 rounded-lg px-3 py-2 w-56 bg-stone-100 dark:bg-stone-800/50">
              <Search className="w-4 h-4 text-stone-400 dark:text-stone-500 shrink-0" />
              <input
                type="text"
                placeholder="Поиск..."
                className="bg-transparent border-none outline-none text-sm w-full placeholder:text-stone-400 dark:placeholder:text-stone-500 text-black dark:text-white"
              />
            </div>

            <button onClick={toggleTheme} className="p-2 rounded-lg text-stone-600 dark:text-stone-400">
              {mounted && resolvedTheme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <button className="p-2 rounded-lg relative text-stone-600 dark:text-stone-400">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-stone-400 dark:bg-stone-500 rounded-full" />
            </button>

            <Link
              href="/me/settings"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800"
              title="Баланс"
            >
              <Wallet className="w-5 h-5" />
              <span className="text-sm font-medium text-black dark:text-white">
                {(user?.balance ?? 0).toLocaleString()} ₸
              </span>
            </Link>

            <div className="flex items-center gap-3 pl-3">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-medium text-black dark:text-white">{user?.name || "Ученик"}</div>
                <div className="text-xs text-stone-500 dark:text-stone-400">{user?.isVip ? "Premium" : "Бесплатно"}</div>
              </div>
              <button
                onClick={async () => {
                  await logout();
                  router.push("/login");
                }}
                className="w-9 h-9 rounded-lg bg-stone-100 dark:bg-stone-800 flex items-center justify-center font-medium text-sm text-black dark:text-white"
              >
                {userInitials}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-6 min-h-[calc(100vh-3.5rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
