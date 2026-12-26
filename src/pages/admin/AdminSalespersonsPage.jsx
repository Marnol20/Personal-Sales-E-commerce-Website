import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  adminDeleteSalesperson,
  adminListSalespersons,
  adminSaveSalesperson,
  uploadMediaImage,
} from '../../services/adminService';
import { useDialog } from '../../context/DialogContext';

const EMPTY_FORM = {
  full_name: '',
  position: 'Sales & Service Inquiries',
  phone: '',
  email: '',
  facebook_url: '',
  messenger_url: '',
  profile_image: '',
};

export default function AdminSalespersonsPage() {
  const { confirm, showSuccess, showError } = useDialog();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await adminListSalespersons();
    if (res.error) setError(res.error);
    setList(res.data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (rep) => {
    setEditingId(rep.id);
    setForm({
      full_name: rep.full_name || '',
      position: rep.position || '',
      phone: rep.phone || '',
      email: rep.email || '',
      facebook_url: rep.facebook_url || '',
      messenger_url: rep.messenger_url || '',
      profile_image: rep.profile_image || '',
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    const { url, error: upErr } = await uploadMediaImage(file, 'salespersons');
    setUploading(false);
    if (upErr) {
      setError(upErr);
      return;
    }
    if (url) setForm((prev) => ({ ...prev, profile_image: url }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || !form.full_name.trim()) return;
    setSaving(true);
    setError('');
    setSuccess('');

    const res = await adminSaveSalesperson(editingId, form);
    setSaving(false);
    if (res.error) {
      setError(res.error);
      return;
    }

    setModalOpen(false);
    setSuccess('Salesperson contact details updated and synced with the public website.');
    await load();
  };

  const handleDelete = async (rep) => {
    await confirm({
      variant: 'delete',
      title: 'Delete Salesperson?',
      message: `Are you sure you want to remove "${rep.full_name}" from salesperson records? This action cannot be undone.`,
      onConfirm: async () => {
        const res = await adminDeleteSalesperson(rep.id);
        if (!res.success) {
          const msg = res.error || 'Failed to delete salesperson.';
          setError(msg);
          showError(msg);
          return { error: msg };
        }
        setList((prev) => prev.filter((item) => item.id !== rep.id));
        showSuccess(`Removed "${rep.full_name}".`);
        return true;
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            Salesperson Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Updates made here automatically appear on the public contact section.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Salesperson
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-navy-800" />
          Loading salesperson profiles...
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
          <Users className="mx-auto h-8 w-8 text-slate-300" />
          <p className="mt-2 text-sm font-semibold text-navy-900">
            No salesperson records found
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {list.map((rep) => (
            <div
              key={rep.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  {rep.profile_image ? (
                    <img
                      src={rep.profile_image}
                      alt={rep.full_name}
                      className="h-14 w-14 rounded-xl object-cover ring-1 ring-slate-200"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-navy-900 text-base font-bold text-sky-300">
                      {(rep.full_name || 'S')[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="text-base font-bold text-navy-900">
                      {rep.full_name}
                    </h3>
                    <p className="text-xs font-medium text-sky-700">
                      {rep.position}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(rep)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(rep)}
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <dl className="mt-5 grid gap-2.5 text-xs text-slate-600">
                <div>
                  <span className="font-semibold text-slate-500">Phone:</span>{' '}
                  {rep.phone || '—'}
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Email:</span>{' '}
                  {rep.email || '—'}
                </div>
                <div className="truncate">
                  <span className="font-semibold text-slate-500">Facebook:</span>{' '}
                  {rep.facebook_url || '—'}
                </div>
                <div className="truncate">
                  <span className="font-semibold text-slate-500">Messenger:</span>{' '}
                  {rep.messenger_url || '—'}
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <h2 className="text-lg font-bold text-navy-900">
              {editingId ? 'Edit Salesperson' : 'Add Salesperson'}
            </h2>

            <form onSubmit={handleSave} className="mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.full_name}
                  onChange={(e) =>
                    setForm({ ...form, full_name: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Position
                </label>
                <input
                  type="text"
                  value={form.position}
                  onChange={(e) =>
                    setForm({ ...form, position: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Facebook URL
                </label>
                <input
                  type="url"
                  value={form.facebook_url}
                  onChange={(e) =>
                    setForm({ ...form, facebook_url: e.target.value })
                  }
                  placeholder="https://facebook.com/..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Messenger URL
                </label>
                <input
                  type="url"
                  value={form.messenger_url}
                  onChange={(e) =>
                    setForm({ ...form, messenger_url: e.target.value })
                  }
                  placeholder="https://m.me/..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Profile Image (Upload or URL)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="url"
                    value={form.profile_image}
                    onChange={(e) =>
                      setForm({ ...form, profile_image: e.target.value })
                    }
                    placeholder="https://..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-100 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? '...' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUpload}
                      className="hidden"
                    />
                  </label>
                </div>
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
                  Save Salesperson
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
