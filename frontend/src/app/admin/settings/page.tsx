"use client";

import { useState } from "react";
import { Shield, Key, Info } from "lucide-react";

export default function AdminSettingsPage() {
  const [show2FAHelp, setShow2FAHelp] = useState(false);

  return (
    <div className="space-y-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Настройки и 2FA</h1>

      <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-6 h-6 text-amber-500" />
          <h2 className="text-lg font-semibold text-gray-900">Двухфакторная аутентификация (2FA)</h2>
        </div>
        <p className="text-gray-600 text-sm mb-4">
          Для входа в админку можно включить TOTP (приложение типа Google Authenticator или Authy). На бэкенде нужно
          реализовать эндпоинты включения/отключения и проверки кода.
        </p>
        <button
          type="button"
          onClick={() => setShow2FAHelp((v) => !v)}
          className="flex items-center gap-2 text-amber-600 hover:text-amber-500 text-sm"
        >
          <Info className="w-4 h-4" />
          {show2FAHelp ? "Скрыть подсказку" : "Что нужно на бэкенде"}
        </button>
        {show2FAHelp && (
          <ul className="mt-3 text-gray-600 text-sm list-disc list-inside space-y-1">
            <li>POST /api/admin/2fa/setup — вернуть secret и QR-ссылку для приложения</li>
            <li>POST /api/admin/2fa/verify — принять код из приложения и включить 2FA для админа</li>
            <li>POST /api/admin/2fa/disable — отключить 2FA (с проверкой текущего кода или пароля)</li>
            <li>При логине: если у пользователя включён 2FA — после пароля запрашивать TOTP-код</li>
          </ul>
        )}
        <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-600 text-sm">
            Сейчас 2FA в админке не подключено. После реализации API здесь будет кнопка «Включить 2FA», сканирование QR и
            ввод кода для подтверждения.
          </p>
        </div>
      </section>

      <section className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-2">
          <Key className="w-5 h-5 text-gray-500" />
          <h2 className="text-lg font-semibold text-gray-900">Роли</h2>
        </div>
        <p className="text-gray-600 text-sm">
          Роли задаются в разделе «Пользователи»: у каждого пользователя одна роль (user, moderator, admin). Доступ к
          /admin имеют только admin и moderator.
        </p>
      </section>
    </div>
  );
}
