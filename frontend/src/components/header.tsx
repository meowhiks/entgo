"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "@/contexts/theme-context";

const navLinks = [
  { href: "/", label: "Главная" },
  { href: "/services", label: "Услуги" },
  { href: "/about", label: "О нас" },
  { href: "/contact", label: "Контакты" },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="fixed top-4 left-4 right-4 z-50 mx-auto max-w-7xl">
      {/* Floating glassmorphism bar */}
      <nav className="relative bg-white/70 dark:bg-[#252525]/70 backdrop-blur-xl rounded-[20px] border border-[#73766A]/10 dark:border-[#404040] shadow-lg shadow-[#2D4354]/10 dark:shadow-black/20 px-6 lg:px-8 transition-colors">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-[#9E6752] flex items-center justify-center shadow-md">
                <span className="text-white font-bold text-lg">E</span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-[#73766A] border-2 border-white" />
            </div>
            <span className="text-2xl font-bold">
              <span className="text-[#2D4354] dark:text-[#e5e5e5]">ENT</span>
              <span className="text-[#9E6752]">go</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-[#2D4354]/70 dark:text-[#e5e5e5]/70 hover:text-[#2D4354] dark:hover:text-[#e5e5e5] font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors"
              aria-label="Toggle theme"
              suppressHydrationWarning
            >
              {!mounted ? (
                <svg className="w-5 h-5 text-[#2D4354]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : resolvedTheme === "dark" ? (
                <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-[#2D4354] dark:text-[#e5e5e5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
            <Link
              href="/login"
              className="px-5 py-2.5 text-[#2D4354] dark:text-[#e5e5e5] font-medium hover:text-[#9E6752] transition-colors"
            >
              Войти
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-xl font-semibold text-white bg-[#9E6752] hover:bg-[#534145] shadow-md transition-colors"
            >
              Зарегистрироваться
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden relative w-10 h-10 flex items-center justify-center rounded-xl bg-[#FED7A5]/30 dark:bg-[#404040]/50 border border-[#9E6752]/20 dark:border-[#505050] hover:bg-[#FED7A5]/50 dark:hover:bg-[#505050] transition-colors"
            aria-label="Toggle menu"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span
                className={`block h-0.5 bg-[#2D4354] dark:bg-[#e5e5e5] rounded-full transform transition-transform duration-300 ${
                  isMenuOpen ? "rotate-45 translate-y-1.5" : ""
                }`}
              />
              <span
                className={`block h-0.5 bg-[#2D4354] dark:bg-[#e5e5e5] rounded-full transition-opacity duration-300 ${
                  isMenuOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-0.5 bg-[#2D4354] dark:bg-[#e5e5e5] rounded-full transform transition-transform duration-300 ${
                  isMenuOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </div>
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden absolute top-[calc(100%+8px)] left-0 right-0 bg-white/95 dark:bg-[#252525]/95 backdrop-blur-xl rounded-[20px] border border-[#73766A]/10 dark:border-[#404040] shadow-lg shadow-[#2D4354]/10 dark:shadow-black/20 overflow-hidden transition-all duration-300 ${
            isMenuOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
          }`}
        >
          <div className="px-6 py-6 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="block px-4 py-3 rounded-xl text-[#2D4354]/80 dark:text-[#e5e5e5]/80 hover:text-[#2D4354] dark:hover:text-[#e5e5e5] hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] font-medium transition-colors"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 space-y-3">
              <button
                onClick={() => {
                  toggleTheme();
                  setIsMenuOpen(false);
                }}
                className="w-full py-3 text-center rounded-xl font-medium text-[#2D4354] dark:text-[#e5e5e5] border border-[#73766A]/20 dark:border-[#404040] hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors flex items-center justify-center gap-2"
                suppressHydrationWarning
              >
                {!mounted ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                    Тёмная тема
                  </>
                ) : resolvedTheme === "dark" ? (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    Светлая тема
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                    Тёмная тема
                  </>
                )}
              </button>
              <Link
                href="/login"
                onClick={() => setIsMenuOpen(false)}
                className="block w-full py-3 text-center rounded-xl font-medium text-[#2D4354] dark:text-[#e5e5e5] border border-[#73766A]/20 dark:border-[#404040] hover:bg-[#FED7A5]/20 dark:hover:bg-[#404040] transition-colors"
              >
                Войти
              </Link>
              <Link
                href="/register"
                onClick={() => setIsMenuOpen(false)}
                className="block w-full py-3 text-center rounded-xl font-semibold text-white bg-[#9E6752] hover:bg-[#534145] shadow-md transition-colors"
              >
                Зарегистрироваться
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
