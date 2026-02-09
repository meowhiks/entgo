"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/contexts/theme-context";
import { useAuth } from "@/contexts/auth-context";

const menuItems = [
  { href: "/me/dashboard", label: "Обзор", icon: "grid" },
  { href: "/me/tests", label: "Тесты", icon: "book" },
  { href: "/me/leaderboard", label: "Рейтинг", icon: "trophy" },
  { href: "/me/analytics", label: "Аналитика", icon: "chart" },
  { href: "/me/courses", label: "Варианты", icon: "folder" },
  { href: "/me/messages", label: "Сообщения", icon: "message", badge: 0 },
  { href: "/me/settings", label: "Настройки", icon: "settings" },
];

const iconMap = {
  grid: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  ),
  book: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  ),
  trophy: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
    </svg>
  ),
  chart: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  ),
  folder: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
  ),
  message: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
  settings: (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  ),
};

export default function MeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, toggleTheme, mounted } = useTheme();
  const { user, logout, isLoading } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const userInitials = user?.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "U";

  const currentStreak = user?.streak?.currentStreak || 0;
  const maxStreak = user?.streak?.maxStreak || 0;

  return (
    <div className="min-h-screen bg-[#FFFAF5] dark:bg-[#1a1a1a] flex transition-colors">
      {/* Left Sidebar */}
      <aside
        className={`${
          isSidebarOpen ? "w-64" : "w-20"
        } bg-white dark:bg-[#252525] border-r border-[#73766A]/10 dark:border-[#404040] transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-[#73766A]/10 dark:border-[#404040]">
          <Link href="/me/dashboard" className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-xl bg-[#9E6752] flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[#73766A] dark:bg-[#73766A] border-2 border-white dark:border-[#252525]" />
            </div>
            {isSidebarOpen && (
              <span className="text-xl font-bold">
                <span className="text-[#2D4354] dark:text-[#e5e5e5]">ENT</span>
                <span className="text-[#9E6752]">go</span>
              </span>
            )}
          </Link>
        </div>

        {/* Menu */}
        <div className="flex-1 p-4">
          <div className="text-xs font-semibold text-[#73766A] dark:text-[#a0a0a0] uppercase tracking-wider mb-4 px-3">
            {isSidebarOpen && "Меню"}
          </div>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                    isActive
                      ? "bg-[#9E6752] text-white"
                      : "text-[#2D4354]/70 dark:text-[#e5e5e5]/70 hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] hover:text-[#2D4354] dark:hover:text-[#e5e5e5]"
                  }`}
                >
                  <span className="shrink-0">{iconMap[item.icon as keyof typeof iconMap]}</span>
                  {isSidebarOpen && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      {item.badge !== undefined && item.badge > 0 && (
                        <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Premium Card */}
        {isSidebarOpen && (
          <div className="p-4 border-t border-[#73766A]/10 dark:border-[#404040]">
            <div className="bg-gradient-to-br from-[#9E6752] to-[#534145] rounded-xl p-4 text-white">
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M3 3h18v2H3V3zm0 4h18v2H3V7zm0 4h18v2H3v-2zm0 4h18v2H3v-2zm0 4h18v2H3v-2z" />
                </svg>
                <span className="font-semibold">Получите Premium!</span>
              </div>
              <p className="text-sm text-white/90 mb-3">
                Откройте все возможности платформы
              </p>
              <button className="w-full bg-white text-[#9E6752] font-semibold py-2 rounded-lg hover:bg-white/90 transition-colors">
                Обновить ↑
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="bg-white dark:bg-[#252525] border-b border-[#73766A]/10 dark:border-[#404040] px-6 py-4 transition-colors">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors"
              >
                <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <h1 className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">
                {menuItems.find((item) => item.href === pathname)?.label || "Дашборд"}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="hidden md:flex items-center gap-2 bg-[#FED7A5]/20 dark:bg-[#404040] rounded-lg px-4 py-2 min-w-[200px]">
                <svg className="w-4 h-4 text-[#73766A] dark:text-[#a0a0a0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Поиск..."
                  className="bg-transparent border-none outline-none text-sm text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0] flex-1"
                />
              </div>

              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors"
                aria-label="Toggle theme"
              >
                {mounted ? (
                  resolvedTheme === "dark" ? (
                    <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  )
                ) : (
                  <div className="w-5 h-5" />
                )}
              </button>

              {/* Icons */}
              <button className="p-2 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors relative">
                <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </button>
              <button className="p-2 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors relative">
                <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <button
                onClick={handleLogout}
                className="p-2 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors"
                title="Выйти"
              >
                <div className="w-8 h-8 rounded-full bg-[#9E6752] flex items-center justify-center text-white font-semibold text-sm">
                  {userInitials}
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden relative">
          <main className="flex-1 overflow-y-auto p-6">{children}</main>

          {/* Button to open right panel if closed */}
          {!isRightPanelOpen && (
            <button
              onClick={() => setIsRightPanelOpen(true)}
              className="absolute right-4 top-4 p-2 rounded-lg bg-[#9E6752] text-white hover:bg-[#534145] transition-colors shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {/* Right Panel */}
          {isRightPanelOpen && (
            <aside className="w-80 bg-white dark:bg-[#252525] border-l border-[#73766A]/10 dark:border-[#404040] p-6 overflow-y-auto transition-colors">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-[#2D4354] dark:text-[#e5e5e5]">Детали</h2>
                <button
                  onClick={() => setIsRightPanelOpen(false)}
                  className="p-1 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors"
                >
                  <svg className="w-5 h-5 text-[#9E6752] dark:text-[#9E6752]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* User Profile */}
              <div className="bg-white dark:bg-[#1f1f1f] border border-[#73766A]/10 dark:border-[#404040] rounded-xl p-4 mb-6 transition-colors">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full bg-[#73766A]/10 dark:bg-[#404040] border border-[#73766A]/20 dark:border-[#505050] flex items-center justify-center text-[#2D4354] dark:text-[#e5e5e5] font-semibold text-lg">
                    {userInitials}
                  </div>
                  <div>
                    <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{user?.name || "Пользователь"}</div>
                    <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">{user?.isVip ? "VIP" : "Студент"}</div>
                  </div>
                </div>
                <div className="text-sm font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{maxStreak} Лучший рекорд</div>
              </div>

              {/* Stats */}
              <div className="space-y-3 mb-6">
                <div className="bg-white dark:bg-[#1f1f1f] border border-[#73766A]/10 dark:border-[#404040] rounded-xl p-4 flex items-center gap-3 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-[#73766A]/5 dark:bg-[#404040] border border-[#73766A]/10 dark:border-[#505050] flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#73766A] dark:text-[#a0a0a0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Серия</div>
                    <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">{currentStreak} дней</div>
                  </div>
                </div>

                <div className="bg-white dark:bg-[#1f1f1f] border border-[#73766A]/10 dark:border-[#404040] rounded-xl p-4 flex items-center gap-3 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-[#73766A]/5 dark:bg-[#404040] border border-[#73766A]/10 dark:border-[#505050] flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#73766A] dark:text-[#a0a0a0]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm text-[#73766A] dark:text-[#a0a0a0]">Цели в месяце</div>
                    <div className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">0</div>
                  </div>
                </div>
              </div>

              {/* Weekly Streak */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-[#2D4354] dark:text-[#e5e5e5]">Еженедельная серия</h3>
                  <button className="text-[#73766A] dark:text-[#a0a0a0] hover:text-[#2D4354] dark:hover:text-[#e5e5e5]">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </button>
                </div>
                <div className="bg-white dark:bg-[#1f1f1f] border border-[#73766A]/10 dark:border-[#404040] rounded-xl p-4 transition-colors">
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-2">Январь 2026</div>
                  <div className="flex gap-2">
                    {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map((day, i) => (
                      <div
                        key={day}
                        className={`flex-1 text-center py-2 rounded-lg text-sm border transition-colors ${
                          i < 3
                            ? "bg-[#9E6752] text-white border-[#9E6752]"
                            : "bg-white dark:bg-[#2a2a2a] text-[#73766A] dark:text-[#a0a0a0] border-[#73766A]/20 dark:border-[#505050]"
                        }`}
                      >
                        {day}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Course Progress */}
              <div className="space-y-3 mb-6">
                <div className="bg-white dark:bg-[#1f1f1f] border border-[#73766A]/10 dark:border-[#404040] rounded-xl p-4 transition-colors">
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-1">В процессе</div>
                  <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">0</div>
                  <div className="text-xs text-[#73766A] dark:text-[#a0a0a0]">курсов</div>
                </div>
                <div className="bg-white dark:bg-[#1f1f1f] border border-[#73766A]/10 dark:border-[#404040] rounded-xl p-4 transition-colors">
                  <div className="text-sm text-[#73766A] dark:text-[#a0a0a0] mb-1">Завершено</div>
                  <div className="text-2xl font-bold text-[#2D4354] dark:text-[#e5e5e5]">0</div>
                  <div className="text-xs text-[#73766A] dark:text-[#a0a0a0]">курсов</div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
