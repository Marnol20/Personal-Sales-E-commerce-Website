import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Save,
  Stamp,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_WATERMARK_SETTINGS,
  applyWatermarkToImage,
  getWatermarkSettings,
  saveWatermarkSettings,
} from '../../lib/watermark';
import {
  adminBulkRemoveWatermarks,
  adminBulkWatermarkProducts,
  adminListProducts,
  uploadMediaImage,
} from '../../services/adminService';
import { useDialog } from '../../context/DialogContext';

const POSITIONS = [
  { id: 'top-left', label: 'Top Left' },
  { id: 'top-right', label: 'Top Right' },
  { id: 'center', label: 'Center' },
  { id: 'bottom-left', label: 'Bottom Left' },
  { id: 'bottom-right', label: 'Bottom Right' },
];

export default function AdminLogoGeneratorPage() {
  const { confirm, showSuccess, showError } = useDialog();
  const [settings, setSettings] = useState(getWatermarkSettings);
  const [products, setProducts] = useState([]);
  const [previewProductId, setPreviewProductId] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');

  const [applyingBulk, setApplyingBulk] = useState(false);
  const [removingBulk, setRemovingBulk] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0, name: '' });
  const [bulkReport, setBulkReport] = useState(null);

  useEffect(() => {
    adminListProducts().then(({ data }) => {
      const withImages = (data || []).filter((p) => p.image_url);
      setProducts(withImages);
      if (withImages.length > 0) {
        setPreviewProductId(withImages[0].id);
      }
    });
  }, []);

  // Re-render live preview whenever settings or selected product change
  useEffect(() => {
    let cancelled = false;
    let objectUrl = null;

    const selected = products.find((p) => p.id === previewProductId);
    const specs = Array.isArray(selected?.specifications)
      ? selected.specifications
      : [];
    const origEntry = specs.find((s) => s?.label === '_OriginalImage');
    const sourceImage =
      origEntry?.value || selected?.image_url || '/hero-water-station.jpg';

    setPreviewLoading(true);
    applyWatermarkToImage(sourceImage, settings)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setPreviewUrl(sourceImage);
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

  return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [settings, previewProductId, products]);

  const handleSaveSettings = () => {
    saveWatermarkSettings(settings);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleResetDefault = () => {
    const next = saveWatermarkSettings(DEFAULT_WATERMARK_SETTINGS);
    setSettings(next);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    setError('');
    const { url, error: upErr } = await uploadMediaImage(file, 'watermarks', {
      skipWatermark: true,
    });
    setUploadingLogo(false);
    if (upErr) {
      setError(upErr);
      return;
    }
    if (url) {
      const next = { ...settings, logoUrl: url };
      setSettings(next);
      saveWatermarkSettings(next);
    }
    e.target.value = '';
  };

  const handleApplyToAll = async () => {
    const ok = await confirm({
      variant: 'save',
      title: 'Apply Watermark to All Products?',
      message: `Apply this watermark logo to all ${products.length} product image(s) in Supabase? Original product details and prices will not be changed.`,
      confirmLabel: 'Yes, Apply to All',
    });
    if (!ok) return;

    saveWatermarkSettings(settings);
    setApplyingBulk(true);
    setError('');
    setBulkReport(null);
    setProgress({ current: 0, total: products.length, name: '' });

    const res = await adminBulkWatermarkProducts(
      settings,
      (current, total, name) => setProgress({ current, total, name })
    );

    setApplyingBulk(false);
    if (!res.success) {
      const msg = res.error || 'Failed to apply watermark to products.';
      setError(msg);
      showError(msg);
      return;
    }

    setBulkReport(res.report);
    showSuccess('Watermark applied to products successfully.');
    // Refresh product list so preview reflects updated URLs
    const refreshed = await adminListProducts();
    setProducts((refreshed.data || []).filter((p) => p.image_url));
  };

  const handleRemoveAllWatermarks = async () => {
    const ok = await confirm({
      variant: 'delete',
      title: 'Remove All Watermarks?',
      message:
        'Remove watermarks from all products and restore their original un-watermarked images?',
      confirmLabel: 'Yes, Remove Watermarks',
    });
    if (!ok) return;

    setRemovingBulk(true);
    setError('');
    setBulkReport(null);

    const res = await adminBulkRemoveWatermarks();
    setRemovingBulk(false);

    if (!res.success) {
      const msg = res.error || 'Failed to remove watermarks.';
      setError(msg);
      showError(msg);
      return;
    }

    setBulkReport({
      total: res.restored,
      updated: res.restored,
      skipped: 0,
      failed: 0,
      restoredMode: true,
    });
    showSuccess('Watermarks removed and original images restored.');
    const refreshed = await adminListProducts();
    setProducts((refreshed.data || []).filter((p) => p.image_url));
  };

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            Logo Generator &amp; Product Watermark
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Customize your Cebu Plumbing watermark logo and apply it automatically to new and existing product images.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveSettings}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
          >
            <Save className="h-4 w-4 text-sky-600" />
            Save Settings
          </button>
          <button
            type="button"
            disabled={removingBulk || applyingBulk}
            onClick={handleRemoveAllWatermarks}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60 cursor-pointer"
          >
            {removingBulk ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RotateCcw className="h-4 w-4" />
            )}
            {removingBulk ? 'Restoring...' : 'Remove All Watermarks'}
          </button>
          <button
            type="button"
            disabled={applyingBulk || products.length === 0}
            onClick={handleApplyToAll}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 disabled:opacity-60 cursor-pointer"
          >
            {applyingBulk ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Stamp className="h-4 w-4 text-sky-300" />
            )}
            {applyingBulk ? 'Applying...' : 'Apply to All Products'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Watermark settings saved! New product uploads will automatically use these settings.
        </div>
      )}

      {applyingBulk && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-navy-900">
            <span>
              Watermarking ({progress.current} of {progress.total}):{' '}
              <span className="text-sky-700">{progress.name}</span>
            </span>
            <span>
              {progress.total > 0
                ? Math.round((progress.current / progress.total) * 100)
                : 0}
              %
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-sky-200">
            <div
              className="h-full bg-navy-900 transition-all duration-200"
              style={{
                width: `${
                  progress.total > 0
                    ? Math.round((progress.current / progress.total) * 100)
                    : 0
                }%`,
              }}
            />
          </div>
        </div>
      )}

      {bulkReport && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5">
          <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            {bulkReport.restoredMode
              ? 'Original Images Restored'
              : 'Watermark Applied to Products'}
          </div>
          <p className="mt-1 text-xs text-emerald-800">
            {bulkReport.restoredMode ? (
              <>
                Restored <strong>{bulkReport.updated}</strong> product(s) back to
                their original un-watermarked images.
              </>
            ) : (
              <>
                Updated <strong>{bulkReport.updated}</strong> of{' '}
                <strong>{bulkReport.total}</strong> products
                {bulkReport.skipped > 0
                  ? ` (${bulkReport.skipped} skipped without image)`
                  : ''}
                {bulkReport.failed > 0 ? ` (${bulkReport.failed} failed)` : ''}.
                All updated images are now live on the public website.
              </>
            )}
          </p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-5">
          {/* Current Watermark Logo */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Watermark Logo
            </label>
            <div className="mt-2 flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1.5 ring-1 ring-slate-200">
                <img
                  src={settings.logoUrl}
                  alt="Watermark logo"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingLogo ? 'Uploading...' : 'Change Logo'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Default
                </button>
              </div>
            </div>
          </div>

          {/* Auto-Watermark Toggle */}
          <label className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 cursor-pointer">
            <div>
              <span className="block text-xs font-bold text-navy-900">
                Auto-Watermark New Uploads
              </span>
              <span className="block text-[11px] text-slate-500">
                Automatically stamp logo when uploading new product photos
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) =>
                setSettings({ ...settings, enabled: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300"
            />
          </label>

          {/* Position */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
              Logo Position
            </label>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {POSITIONS.map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => setSettings({ ...settings, position: pos.id })}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    settings.position === pos.id
                      ? 'bg-navy-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          {/* Size Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Logo Size</span>
              <span className="text-sky-700">{settings.sizePercent}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="55"
              step="1"
              value={settings.sizePercent}
              onChange={(e) =>
                setSettings({ ...settings, sizePercent: Number(e.target.value) })
              }
              className="mt-2 w-full accent-navy-900 cursor-pointer"
            />
          </div>

          {/* Opacity Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Opacity / Transparency</span>
              <span className="text-sky-700">
                {Math.round(settings.opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="2"
              value={Math.round(settings.opacity * 100)}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  opacity: Number(e.target.value) / 100,
                })
              }
              className="mt-2 w-full accent-navy-900 cursor-pointer"
            />
          </div>
        </div>

        {/* Live Preview Column */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
            <h2 className="text-base font-bold text-navy-900">
              Live Watermark Preview
            </h2>
            {products.length > 0 && (
              <select
                value={previewProductId}
                onChange={(e) => setPreviewProductId(e.target.value)}
                aria-label="Select product to preview"
                className="max-w-xs truncate rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-navy-900"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    Preview: {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="relative mt-5 flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-4">
            {previewLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-xs">
                <Loader2 className="h-6 w-6 animate-spin text-navy-900" />
              </div>
            )}
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Watermarked product preview"
                className="max-h-[420px] w-auto max-w-full rounded-xl object-contain shadow-sm"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
