import { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import { supabase } from '../../lib/supabase';

export default function AdminSettingsPage() {
  const { user, adminRole } = useAuth();
  const { confirm, showSuccess, showError } = useDialog();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    await confirm({
      variant: 'save',
      title: 'Update Admin Password?',
      message: 'Are you sure you want to change your administrator account password?',
      confirmLabel: 'Yes, Update Password',
      onConfirm: async () => {
        setSaving(true);
        const { error: updateErr } = await supabase.auth.updateUser({
          password: newPassword,
        });
        setSaving(false);

        if (updateErr) {
          setError(updateErr.message);
          showError(updateErr.message);
          return { error: updateErr.message };
        }

        setNewPassword('');
        setConfirmPassword('');
        setSuccess('Your administrator password has been updated.');
        showSuccess('Your administrator password has been updated.');
        return true;
      },
    });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-navy-900">
          Portal Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your administrator account and security settings.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-bold text-navy-900">Account Overview</h2>
        <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Signed-in Email</dt>
            <dd className="font-semibold text-navy-900">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Assigned Role</dt>
            <dd className="font-semibold uppercase text-sky-700">{adminRole}</dd>
          </div>
        </dl>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-navy-800" />
          <h2 className="text-base font-bold text-navy-900">Update Password</h2>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handlePasswordUpdate} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}
