import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import {
  adminAddUser,
  adminListUsers,
  adminRemoveUser,
  adminUpdateUserRole,
} from '../../services/adminService';

export default function AdminUsersPage() {
  const { user, isOwner } = useAuth();
  const { confirm, showSuccess, showError, showWarning } = useDialog();
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('admin');
  const [saving, setSaving] = useState(false);

  const loadAdmins = async () => {
    setLoading(true);
    const res = await adminListUsers();
    if (res.error) setError(res.error);
    setAdmins(res.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAdmins();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!isOwner || saving || !email.trim()) return;
    setSaving(true);
    setError('');
    const res = await adminAddUser({ email, full_name: fullName, role });
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setModalOpen(false);
    setEmail('');
    setFullName('');
    setRole('admin');
    await loadAdmins();
  };

  const handleRoleChange = async (adminRecord, nextRole) => {
    if (!isOwner) return;
    setError('');
    const res = await adminUpdateUserRole(adminRecord.id, nextRole);
    if (!res.success) {
      setError(res.error || 'Unable to update role.');
      return;
    }
    setAdmins((prev) =>
      prev.map((a) => (a.id === adminRecord.id ? { ...a, role: nextRole } : a))
    );
  };

  const handleRemove = async (adminRecord) => {
    if (!isOwner) return;
    if (adminRecord.email.toLowerCase() === (user?.email || '').toLowerCase()) {
      const msg = 'You cannot remove your own active administrator account.';
      setError(msg);
      showWarning(msg);
      return;
    }
    await confirm({
      variant: 'delete',
      title: 'Revoke Admin Access?',
      message: `Are you sure you want to revoke admin access for ${adminRecord.email}? This action cannot be undone.`,
      confirmLabel: 'Yes, Revoke',
      onConfirm: async () => {
        const res = await adminRemoveUser(adminRecord.id);
        if (!res.success) {
          const msg = res.error || 'Unable to remove administrator.';
          setError(msg);
          showError(msg);
          return { error: msg };
        }
        setAdmins((prev) => prev.filter((a) => a.id !== adminRecord.id));
        showSuccess(`Admin access revoked for ${adminRecord.email}.`);
        return true;
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            Admin User Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isOwner
              ? 'Manage authorized administrators and roles. Only owners can grant or revoke access.'
              : 'View authorized administrators. Only an Owner can modify administrator roles.'}
          </p>
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Authorize Admin
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-navy-800" />
            Loading administrators...
          </div>
        ) : (
          <>
            {/* Mobile Admin Cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {admins.map((admin) => {
                const isSelf =
                  admin.email.toLowerCase() === (user?.email || '').toLowerCase();
                return (
                  <li key={admin.id} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="break-all text-sm font-semibold text-navy-900">
                          {admin.email}
                        </p>
                        {admin.full_name && (
                          <p className="text-xs text-slate-500">{admin.full_name}</p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-navy-800">
                        {admin.role || 'admin'}
                      </span>
                    </div>
                    {isOwner && !isSelf && (
                      <div className="flex items-center justify-between pt-1">
                        <select
                          value={admin.role || 'admin'}
                          onChange={(e) => handleRoleChange(admin, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900"
                        >
                          <option value="admin">Admin</option>
                          <option value="owner">Owner</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleRemove(admin)}
                          className="rounded-lg border border-red-200 p-1.5 text-red-600"
                          aria-label={`Remove ${admin.email}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Name</th>
                  <th className="px-4 py-3.5">Role</th>
                  {isOwner && <th className="px-4 py-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {admins.map((admin) => {
                  const isSelf =
                    admin.email.toLowerCase() === (user?.email || '').toLowerCase();
                  return (
                    <tr key={admin.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 font-semibold text-navy-900">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-sky-600" />
                          <span>{admin.email}</span>
                          {isSelf && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                              You
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        {admin.full_name || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        {isOwner && !isSelf ? (
                          <select
                            value={admin.role || 'admin'}
                            onChange={(e) =>
                              handleRoleChange(admin, e.target.value)
                            }
                            className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-navy-900 cursor-pointer"
                          >
                            <option value="admin">Admin</option>
                            <option value="owner">Owner</option>
                          </select>
                        ) : (
                          <span className="inline-block rounded-full bg-navy-50 px-2.5 py-0.5 text-xs font-semibold uppercase text-navy-800">
                            {admin.role || 'admin'}
                          </span>
                        )}
                      </td>
                      {isOwner && (
                        <td className="px-4 py-3.5 text-right">
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleRemove(admin)}
                              className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                              aria-label={`Remove ${admin.email}`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {modalOpen && isOwner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-bold text-navy-900">
              Authorize New Administrator
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Also create this user&apos;s login password in Supabase Authentication → Users.
            </p>

            <form onSubmit={handleAdd} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Role
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-navy-600 focus:outline-none"
                >
                  <option value="admin">Admin</option>
                  <option value="owner">Owner</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-navy-900 px-5 py-2 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Add Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
