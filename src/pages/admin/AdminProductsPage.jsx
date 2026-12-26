import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Loader2,
  Package,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  MARKUP_PERCENT,
  adminBulkApplyMarkupToExistingProducts,
  adminCreateProduct,
  adminDeleteProduct,
  adminListCategories,
  adminListProducts,
  adminUpdateProduct,
  calculateSellingPrice,
  uploadMediaImage,
} from '../../services/adminService';
import { formatPrice } from '../../components/ProductCard';
import RichTextEditor from '../../components/admin/RichTextEditor';
import { useDialog } from '../../context/DialogContext';

const EMPTY_FORM = {
  name: '',
  category_id: '',
  original_price: '',
  availability: 'Available',
  description: '',
  image_url: '',
  featured: false,
  models: [],
  sizes: [],
  microns: [],
  colors: [],
  capacities: [],
  types: [],
  mountings: [],
  gallery: [],
};

export default function AdminProductsPage() {
  const { confirm, showSuccess, showError } = useDialog();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [modelInput, setModelInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [micronInput, setMicronInput] = useState('');
  const [colorInput, setColorInput] = useState('');
  const [capacityInput, setCapacityInput] = useState('');
  const [typeInput, setTypeInput] = useState('');
  const [mountingInput, setMountingInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [bulkApplying, setBulkApplying] = useState(false);
  const [bulkReport, setBulkReport] = useState(null);
  const [lightboxImage, setLightboxImage] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    const [prodsRes, catsRes] = await Promise.all([
      adminListProducts(),
      adminListCategories(),
    ]);
    if (prodsRes.error) setError(prodsRes.error);
    setProducts(prodsRes.data);
    setCategories(catsRes.data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Support deep-linking from Category Details page (?add=1&category=... or ?edit=...)
  useEffect(() => {
    if (loading) return;
    const addParam = searchParams.get('add');
    const categoryParam = searchParams.get('category');
    const editParam = searchParams.get('edit');

    if (addParam === '1') {
      setEditingId(null);
      setModelInput('');
      setForm({
        ...EMPTY_FORM,
        category_id: categoryParam || categories[0]?.id || '',
      });
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    } else if (editParam) {
      const target = products.find((p) => p.id === editParam);
      if (target) {
        openEditModal(target);
      }
      setSearchParams({}, { replace: true });
    }
  }, [loading, searchParams, categories, products, setSearchParams]);

  const openAddModal = () => {
    setEditingId(null);
    setModelInput('');
    setSizeInput('');
    setMicronInput('');
    setColorInput('');
    setCapacityInput('');
    setTypeInput('');
    setMountingInput('');
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id || '',
    });
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setModelInput('');
    setSizeInput('');
    setMicronInput('');
    const specs = Array.isArray(product.specifications) ? product.specifications : [];
    const existingModels = specs
      .filter((s) => s?.label === 'Model' && s?.value)
      .map((s) => s.value);
    const existingSizes = specs
      .filter((s) => s?.label === 'Size' && s?.value)
      .map((s) => s.value);
    const existingMicrons = specs
      .filter((s) => s?.label === 'Micron' && s?.value)
      .map((s) => s.value);
    const existingColors = specs
      .filter((s) => s?.label === 'Color' && s?.value)
      .map((s) => s.value);
    const existingCapacities = specs
      .filter((s) => s?.label === 'Capacity' && s?.value)
      .map((s) => s.value);
    const existingTypes = specs
      .filter((s) => s?.label === 'Type' && s?.value)
      .map((s) => s.value);
    const existingMountings = specs
      .filter((s) => s?.label === 'Mounting' && s?.value)
      .map((s) => s.value);
    const existingGallery = Array.from(
      new Set([
        ...(product.image_url ? [product.image_url] : []),
        ...specs
          .filter((s) => s?.label === 'GalleryImage' && s?.value)
          .map((s) => s.value),
      ])
    );
    // Use original_price if stored; if not yet migrated, use current price only when markup_applied is false
    const baseOriginal =
      product.original_price !== null && product.original_price !== undefined
        ? product.original_price
        : !product.markup_applied && product.price !== null && product.price !== undefined
        ? product.price
        : '';

    setForm({
      name: product.name || '',
      category_id: product.category_id || '',
      original_price: baseOriginal,
      availability: product.availability || 'Inquire for availability',
      description: product.description || '',
      image_url: product.image_url || existingGallery[0] || '',
      featured: Boolean(product.featured),
      models: existingModels,
      sizes: existingSizes,
      microns: existingMicrons,
      colors: existingColors,
      capacities: existingCapacities,
      types: existingTypes,
      mountings: existingMountings,
      gallery: existingGallery,
    });
    setModalOpen(true);
  };

  const handleAddOption = (field, value, setter) => {
    let trimmed = value.trim();
    if (!trimmed) return;
    if (field === 'microns' && !/[µμ]/i.test(trimmed)) {
      trimmed = `${trimmed} µ`;
    }
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(trimmed)
        ? prev[field]
        : [...prev[field], trimmed],
    }));
    setter('');
  };

  const handleRemoveOption = (field, itemToRemove) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((item) => item !== itemToRemove),
    }));
  };

  const uploadImageFiles = async (files) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError('');
    const uploadedUrls = [];
    for (const file of files) {
      const { url, error: upErr } = await uploadMediaImage(file, 'products');
      if (upErr) {
        setError(upErr);
        break;
      }
      if (url) uploadedUrls.push(url);
    }
    setUploading(false);
    if (uploadedUrls.length > 0) {
      setForm((prev) => {
        const nextGallery = Array.from(new Set([...prev.gallery, ...uploadedUrls]));
        return {
          ...prev,
          image_url: prev.image_url || nextGallery[0] || '',
          gallery: nextGallery,
        };
      });
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    await uploadImageFiles(files);
    e.target.value = '';
  };

  const handleImagePaste = async (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.kind === 'file' && item.type.startsWith('image/'))
      .map((item) => item.getAsFile())
      .filter(Boolean);

    if (imageFiles.length > 0) {
      e.preventDefault();
      await uploadImageFiles(imageFiles);
    }
  };

  const handleImageDrop = async (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer?.files || []).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length > 0) {
      await uploadImageFiles(files);
    }
  };

  const handleRemoveGalleryImage = (urlToRemove) => {
    setForm((prev) => {
      const nextGallery = prev.gallery.filter((u) => u !== urlToRemove);
      return {
        ...prev,
        gallery: nextGallery,
        image_url:
          prev.image_url === urlToRemove ? nextGallery[0] || '' : prev.image_url,
      };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving || !form.name.trim()) return;

    await confirm({
      variant: 'save',
      title: editingId ? 'Save Product Changes?' : 'Add New Product?',
      message: editingId
        ? `Are you sure you want to save changes to "${form.name.trim()}"?`
        : `Are you sure you want to add "${form.name.trim()}" to the catalog?`,
      onConfirm: async () => {
        setSaving(true);
        setError('');
        const res = editingId
          ? await adminUpdateProduct(editingId, form)
          : await adminCreateProduct(form);
        setSaving(false);

        if (res.error) {
          setError(res.error);
          showError(res.error);
          return { error: res.error };
        }

        setModalOpen(false);
        await loadData();
        showSuccess(
          editingId
            ? 'Product updated successfully.'
            : 'Product added to the catalog.'
        );
        return true;
      },
    });
  };

  const handleBulkApplyMarkup = async () => {
    await confirm({
      variant: 'save',
      title: 'Apply 80% Markup to Existing Products?',
      message:
        'Original prices will be preserved separately, already marked-up products will be skipped automatically, and unpriced products will be flagged for review.',
      confirmLabel: 'Yes, Apply Markup',
      onConfirm: async () => {
        setBulkApplying(true);
        setError('');
        const res = await adminBulkApplyMarkupToExistingProducts();
        setBulkApplying(false);

        if (!res.success) {
          const msg = res.error || 'Failed to apply bulk markup.';
          setError(msg);
          showError(msg);
          return { error: msg };
        }

        setBulkReport(res.report);
        await loadData();
        showSuccess('80% markup applied successfully.');
        return true;
      },
    });
  };

  const handleDelete = async (product) => {
    await confirm({
      variant: 'delete',
      title: 'Delete Product?',
      message: `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      onConfirm: async () => {
        const res = await adminDeleteProduct(product.id);
        if (!res.success) {
          const msg = res.error || 'Failed to delete product.';
          setError(msg);
          showError(msg);
          return { error: msg };
        }
        setProducts((prev) => prev.filter((p) => p.id !== product.id));
        showSuccess(`"${product.name}" has been deleted.`);
        return true;
      },
    });
  };

  const filtered = products.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      String(p.categories?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-navy-900">
            Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Changes saved here automatically reflect on the public catalog.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by name or category..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pl-10 pr-4 text-sm focus:border-navy-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-navy-800" />
            Loading products...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="mx-auto h-8 w-8 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-navy-900">
              No products in Supabase yet
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Click &ldquo;Add Product&rdquo; to publish your first product.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Product Cards */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {filtered.map((product) => (
                <li key={product.id} className="flex gap-3 p-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-bold text-navy-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {product.categories?.name || 'Uncategorized'}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-navy-800">
                      {formatPrice(product.price)}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Availability</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                          {product.image_url && (
                            <img
                              src={product.image_url}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-navy-900">
                            {product.name}
                          </p>
                          {product.featured && (
                            <span className="inline-block rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-semibold text-sky-700">
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {product.categories?.name || 'Uncategorized'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs">
                      <p className="font-bold text-navy-900">
                        {formatPrice(product.price)}
                      </p>
                      {product.original_price !== null &&
                        product.original_price !== undefined && (
                          <p className="text-[11px] text-slate-400">
                            Cost: {formatPrice(product.original_price)} (+80%)
                          </p>
                        )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {product.availability}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-navy-800 hover:bg-slate-50 cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded-lg border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50 cursor-pointer"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>

      {/* Add / Edit Product Modal */}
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
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm({ ...form, category_id: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-navy-600 focus:outline-none"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Original Price (₱)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.original_price}
                    onChange={(e) =>
                      setForm({ ...form, original_price: e.target.value })
                    }
                    placeholder="Enter original cost"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Automatic 80% Markup Live Preview */}
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <span className="block text-slate-500">Original Price</span>
                    <span className="font-semibold text-navy-900">
                      {form.original_price !== ''
                        ? formatPrice(form.original_price)
                        : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Markup</span>
                    <span className="font-semibold text-sky-700">
                      +{MARKUP_PERCENT}% (×1.80)
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-500">Final Selling Price</span>
                    <span className="text-sm font-bold text-navy-900">
                      {form.original_price !== ''
                        ? formatPrice(calculateSellingPrice(form.original_price))
                        : 'Upon inquiry'}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Availability
                </label>
                <select
                  value={form.availability}
                  onChange={(e) =>
                    setForm({ ...form, availability: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="Not Available">Not Available</option>
                  <option value="Inquire for availability">
                    Inquire for availability
                  </option>
                </select>
              </div>

              {/* Models, Sizes & Microns (Optional) */}
              {[
                {
                  field: 'models',
                  label: 'Models (Optional)',
                  buttonText: 'Add Model',
                  placeholder: 'e.g. 1HP, 3,000 GPD, Model A',
                  value: modelInput,
                  setter: setModelInput,
                },
                {
                  field: 'sizes',
                  label: 'Sizes (Optional)',
                  buttonText: 'Add Size',
                  placeholder: 'e.g. 10SL, 20SL, 10BB, 20BB',
                  value: sizeInput,
                  setter: setSizeInput,
                },
                {
                  field: 'microns',
                  label: 'Microns (Optional)',
                  buttonText: 'Add Micron',
                  placeholder: 'e.g. 1 µ, 5 µ, 10 µ',
                  value: micronInput,
                  setter: setMicronInput,
                },
                {
                  field: 'colors',
                  label: 'Colors (Optional)',
                  buttonText: 'Add Color',
                  placeholder: 'e.g. Blue, Clear, White',
                  value: colorInput,
                  setter: setColorInput,
                },
                {
                  field: 'capacities',
                  label: 'Capacity (Optional)',
                  buttonText: 'Add Capacity',
                  placeholder: 'e.g. 50 gpd, 75 gpd, 100 gpd, 1000L',
                  value: capacityInput,
                  setter: setCapacityInput,
                },
                {
                  field: 'types',
                  label: 'Type (Optional)',
                  buttonText: 'Add Type',
                  placeholder: 'e.g. 2564, Single-Point, Multi-Point, Bladder',
                  value: typeInput,
                  setter: setTypeInput,
                },
                {
                  field: 'mountings',
                  label: 'Mounting (Optional)',
                  buttonText: 'Add Mounting',
                  placeholder: 'e.g. Side Mounted, Top Mounted, Wall Mounted',
                  value: mountingInput,
                  setter: setMountingInput,
                },
              ].map(({ field, label, buttonText, placeholder, value, setter }) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-slate-700">
                    {label}
                  </label>
                  <div className="mt-1 flex gap-2">
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddOption(field, value, setter);
                        }
                      }}
                      placeholder={placeholder}
                      className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddOption(field, value, setter)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-navy-200 bg-navy-50 px-3.5 py-2 text-xs font-semibold text-navy-900 hover:bg-navy-100 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {buttonText}
                    </button>
                  </div>
                  {form[field].length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {form[field].map((opt) => (
                        <span
                          key={opt}
                          className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-navy-900"
                        >
                          {opt}
                          <button
                            type="button"
                            onClick={() => handleRemoveOption(field, opt)}
                            className="rounded-full p-0.5 text-slate-500 hover:text-red-600 cursor-pointer"
                            aria-label={`Remove ${opt}`}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <div
                onPaste={handleImagePaste}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleImageDrop}
              >
                <label className="block text-xs font-semibold text-slate-700">
                  Product Images (Upload, Paste image with Ctrl+V, or paste URL)
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) =>
                      setForm({ ...form, image_url: e.target.value })
                    }
                    onPaste={handleImagePaste}
                    placeholder="Paste image (Ctrl+V) or https://..."
                    className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-navy-600 focus:outline-none"
                  />
                  <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy-800 hover:bg-slate-100 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Images'}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                {form.gallery.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {form.gallery.map((imgUrl, idx) => (
                      <div
                        key={imgUrl}
                        onClick={() => setLightboxImage(imgUrl)}
                        title="Click to view full image"
                        className="group relative h-16 w-16 cursor-zoom-in overflow-hidden rounded-lg border border-slate-200 bg-white transition-transform hover:scale-105 hover:border-sky-400"
                      >
                        <img
                          src={imgUrl}
                          alt={`Product ${idx + 1}`}
                          className="h-full w-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveGalleryImage(imgUrl);
                          }}
                          className="absolute right-0.5 top-0.5 rounded-full bg-navy-950/80 p-0.5 text-white hover:bg-red-600 cursor-pointer"
                          aria-label="Remove image"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Description (Supports bullets, bold, fonts &amp; sizes)
                </label>
                <RichTextEditor
                  value={form.description}
                  onChange={(html) => setForm({ ...form, description: html })}
                  placeholder="Add product specifications or bullet points..."
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-slate-300"
                />
                Feature on Homepage
              </label>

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
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Bulk Markup Verification Report Modal */}
      {bulkReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <button
              type="button"
              onClick={() => setBulkReport(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              <h2 className="text-lg font-bold text-navy-900">
                80% Markup Update Summary
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] text-slate-500">Processed</p>
                <p className="text-lg font-bold text-navy-900">
                  {bulkReport.totalProcessed}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <p className="text-[11px] text-emerald-700">Updated</p>
                <p className="text-lg font-bold text-emerald-900">
                  {bulkReport.updatedCount}
                </p>
              </div>
              <div className="rounded-xl border border-sky-200 bg-sky-50 p-3">
                <p className="text-[11px] text-sky-700">Already Marked</p>
                <p className="text-lg font-bold text-navy-900">
                  {bulkReport.skippedAlreadyMarkedUp}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                <p className="text-[11px] text-amber-700">Missing Price</p>
                <p className="text-lg font-bold text-amber-900">
                  {bulkReport.skippedMissingPrice}
                </p>
              </div>
            </div>

            <ul className="mt-4 divide-y divide-slate-100 text-xs">
              {bulkReport.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="truncate font-semibold text-navy-900">
                    {item.name}
                  </span>
                  <span className="shrink-0 text-right text-slate-600">
                    {item.status === 'updated' && (
                      <span className="font-semibold text-emerald-700">
                        {formatPrice(item.originalPrice)} →{' '}
                        {formatPrice(item.sellingPrice)}
                      </span>
                    )}
                    {item.status === 'already_marked_up' && (
                      <span className="text-sky-700">Skipped (already +80%)</span>
                    )}
                    {item.status === 'missing_price' && (
                      <span className="text-amber-700">Skipped (no price)</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setBulkReport(null)}
                className="rounded-xl bg-navy-900 px-5 py-2 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Full-Size Image Lightbox Preview */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Full size image preview"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white transition-colors hover:bg-white/25 cursor-pointer"
            aria-label="Close image preview"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightboxImage}
            alt="Uploaded product preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[92vw] rounded-xl bg-white object-contain p-2 shadow-2xl"
          />
        </div>
      )}
    </div>
  );
}
