"use client";

import { useEffect, useState } from "react";
import { Search, Crown, UserCog, Shield } from "lucide-react";

interface UserRow {
  id: string;
  name: string;
  email: string | null;
  role: string;
  isVip: boolean;
  vipExpiresAt: string | null;
  balance?: number;
  isActive: boolean;
  createdAt: string;
  _count: { testAttempts: number; purchases: number };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [balanceEdit, setBalanceEdit] = useState<{ userId: string; delta: string } | null>(null);

  const load = (page = 1) => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "20" });
    if (search) params.set("search", search);
    if (roleFilter) params.set("role", roleFilter);
    fetch(`/api/admin/users?${params}`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data) {
          setUsers(data.data.users);
          setPagination(data.data.pagination);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(pagination.page);
  }, [search, roleFilter]);

  const updateRole = (userId: string, role: string) => {
    setUpdating(userId);
    fetch("/api/admin/users", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) load(pagination.page);
      })
      .finally(() => setUpdating(null));
  };

  const applyBalanceDelta = () => {
    if (!balanceEdit) return;
    const delta = parseInt(balanceEdit.delta, 10);
    if (isNaN(delta) || delta === 0) {
      setBalanceEdit(null);
      return;
    }
    setUpdating(balanceEdit.userId);
    fetch("/api/admin/users", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: balanceEdit.userId, balanceDelta: delta }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.success) load(pagination.page);
        setBalanceEdit(null);
      })
      .finally(() => setUpdating(null));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Пользователи</h1>

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
          <input
            type="text"
            placeholder="Поиск по имени, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load(1)}
            className="bg-white border border-gray-200 rounded-lg pl-10 pr-4 py-2 text-gray-900 placeholder-gray-500 w-64"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="bg-white border border-gray-200 rounded-lg px-4 py-2 text-gray-900"
        >
          <option value="">Все роли</option>
          <option value="user">user</option>
          <option value="moderator">moderator</option>
          <option value="admin">admin</option>
        </select>
        <button
          type="button"
          onClick={() => load(1)}
          className="bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 rounded-lg"
        >
          Найти
        </button>
      </div>

      {loading ? (
        <p className="text-gray-500">Загрузка...</p>
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 font-medium">Пользователь</th>
                <th className="px-4 py-3 font-medium">Роль</th>
                <th className="px-4 py-3 font-medium">VIP</th>
                <th className="px-4 py-3 font-medium">Баланс</th>
                <th className="px-4 py-3 font-medium">Тесты / Покупки</th>
                <th className="px-4 py-3 font-medium">Действия</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-gray-200">
                  <td className="px-4 py-3">
                    <p className="text-gray-900 font-medium">{u.name}</p>
                    <p className="text-gray-500 text-xs">{u.email || "—"}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1">
                      {u.role === "admin" && <Shield className="w-4 h-4 text-amber-500" />}
                      {u.role === "moderator" && <UserCog className="w-4 h-4 text-blue-500" />}
                      <span className="text-gray-700">{u.role}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {u.isVip ? (
                      <span className="inline-flex items-center gap-1 text-amber-600">
                        <Crown className="w-4 h-4" /> Да
                      </span>
                    ) : (
                      <span className="text-gray-500">Нет</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {balanceEdit?.userId === u.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={balanceEdit.delta}
                          onChange={(e) => setBalanceEdit({ ...balanceEdit, delta: e.target.value })}
                          placeholder="+/-"
                          className="w-20 px-2 py-1 text-xs border border-gray-200 rounded"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={applyBalanceDelta}
                          className="text-xs text-amber-600 hover:underline"
                        >
                          OK
                        </button>
                        <button
                          type="button"
                          onClick={() => setBalanceEdit(null)}
                          className="text-xs text-gray-500 hover:underline"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <span className="text-gray-600">
                        {(u.balance ?? 0).toLocaleString()} ₸
                        <button
                          type="button"
                          onClick={() => setBalanceEdit({ userId: u.id, delta: "" })}
                          className="ml-1 text-xs text-amber-600 hover:underline"
                        >
                          изменить
                        </button>
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {u._count.testAttempts} / {u._count.purchases}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      disabled={updating === u.id}
                      onChange={(e) => updateRole(u.id, e.target.value)}
                      className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-900 text-xs"
                    >
                      <option value="user">user</option>
                      <option value="moderator">moderator</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pagination.totalPages > 1 && (
            <div className="px-4 py-3 border-t border-gray-200 flex justify-between items-center text-gray-500 text-sm">
              <span>
                Страница {pagination.page} из {pagination.totalPages} ({pagination.total} всего)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={pagination.page <= 1}
                  onClick={() => load(pagination.page - 1)}
                  className="text-amber-600 disabled:opacity-50 hover:underline"
                >
                  Назад
                </button>
                <button
                  type="button"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => load(pagination.page + 1)}
                  className="text-amber-600 disabled:opacity-50 hover:underline"
                >
                  Вперёд
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
