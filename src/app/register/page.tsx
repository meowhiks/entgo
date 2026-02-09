"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthPanel from "@/components/auth-panel";
import SocialAuthIcons from "@/components/social-auth-icons";
import { useAuth } from "@/contexts/auth-context";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    if (password.length < 8) {
      setError("Пароль должен содержать минимум 8 символов");
      return;
    }

    setIsLoading(true);

    const result = await register(name, email, password);

    if (result.success) {
      router.push("/me/dashboard");
    } else {
      setError(result.error || "Ошибка регистрации");
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-white dark:bg-[#1a1a1a] transition-colors">
      {/* Left — Form */}
      <div className="flex-1 flex flex-col justify-center items-center px-8 md:px-12 lg:px-16 xl:px-20 py-16 lg:py-0">
        <div className="w-full max-w-[400px] mx-auto">
          {/* Logo */}
          <Link href="/" className="inline-flex items-center gap-2 mb-10">
            <div className="w-10 h-10 rounded-xl bg-[#9E6752] flex items-center justify-center">
              <span className="text-white font-bold text-lg">E</span>
            </div>
            <span className="text-2xl font-bold">
              <span className="text-[#2D4354] dark:text-[#e5e5e5]">ENT</span>
              <span className="text-[#9E6752]">go</span>
            </span>
          </Link>

          <h1 className="text-3xl font-bold text-[#2D4354] dark:text-[#e5e5e5] mb-2">Регистрация в ENTgo</h1>
          <p className="text-[#73766A] dark:text-[#a0a0a0] mb-8">Создайте аккаунт и начните подготовку к ЕНТ</p>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Имя *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#73766A] dark:text-[#a0a0a0]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Введите имя"
                  required
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#73766A]/25 dark:border-[#404040] bg-white dark:bg-[#252525] focus:outline-none focus:border-[#9E6752] transition-colors text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Email *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#73766A] dark:text-[#a0a0a0]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Введите email"
                  required
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#73766A]/25 dark:border-[#404040] bg-white dark:bg-[#252525] focus:outline-none focus:border-[#9E6752] transition-colors text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Пароль *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#73766A] dark:text-[#a0a0a0]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Минимум 8 символов"
                  required
                  className="w-full pl-12 pr-12 py-3.5 rounded-xl border border-[#73766A]/25 dark:border-[#404040] bg-white dark:bg-[#252525] focus:outline-none focus:border-[#9E6752] transition-colors text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#73766A] dark:text-[#a0a0a0] hover:text-[#2D4354] dark:hover:text-[#e5e5e5]"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {showPassword ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                    ) : (
                      <>
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#2D4354] dark:text-[#e5e5e5] mb-2">Подтвердите пароль *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#73766A] dark:text-[#a0a0a0]">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Повторите пароль"
                  required
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-[#73766A]/25 dark:border-[#404040] bg-white dark:bg-[#252525] focus:outline-none focus:border-[#9E6752] transition-colors text-[#2D4354] dark:text-[#e5e5e5] placeholder-[#73766A] dark:placeholder-[#a0a0a0]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-[#9E6752] text-white font-semibold rounded-xl hover:bg-[#534145] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Регистрация..." : "Зарегистрироваться"}
            </button>
          </form>

          {/* Social */}
          <p className="text-center text-[#73766A] dark:text-[#a0a0a0] text-sm my-5">Или зарегистрироваться через</p>
          <SocialAuthIcons />

          <p className="text-center text-[#73766A] dark:text-[#a0a0a0] mt-8">
            Уже есть аккаунт?{" "}
            <Link href="/login" className="text-[#9E6752] font-medium hover:underline">
              Войти
            </Link>
          </p>

          {/* Footer */}
          <div className="mt-12 pt-8 border-t border-[#73766A]/10 dark:border-[#404040] flex flex-wrap items-center justify-between gap-4 text-sm text-[#73766A] dark:text-[#a0a0a0]">
            <span>© ENTgo, 2025</span>
            <div className="flex gap-6">
              <Link href="/terms" className="hover:text-[#2D4354] dark:hover:text-[#e5e5e5]">Условия</Link>
              <Link href="/privacy" className="hover:text-[#2D4354] dark:hover:text-[#e5e5e5]">Конфиденциальность</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Right — Panel */}
      <AuthPanel />
    </div>
  );
}
