import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
} from 'lucide-react';
import { getProductById, getProducts } from '../services/productService';
import ProductCard, { formatPrice } from '../components/ProductCard';
import {
  buildEmailInquiryLink,
  buildMessengerInquiryLink,
} from '../data/salesRep';
import { useSalesRep } from '../context/SalesRepContext';
import { isProductUnavailable, useCart } from '../context/CartContext';
import { sanitizeHtml } from '../lib/security';

export default function ProductDetailPage({ onInquire }) {
  const SALES_REP = useSalesRep();
  const { addToCart } = useCart();
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('Standard');
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedMicron, setSelectedMicron] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedCapacity, setSelectedCapacity] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedMounting, setSelectedMounting] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getProductById(productId), getProducts()]).then(
      ([found, allProducts]) => {
        if (!active) return;
        setProduct(found);
        setSelectedImage(found?.image || '');
        const modelOptions =
          Array.isArray(found?.models) && found.models.length > 0
            ? found.models
            : [];
        const sizeOptions =
          Array.isArray(found?.sizes) && found.sizes.length > 0
            ? found.sizes
            : [];
        const micronOptions =
          Array.isArray(found?.microns) && found.microns.length > 0
            ? found.microns
            : [];
        const colorOptions =
          Array.isArray(found?.colors) && found.colors.length > 0
            ? found.colors
            : [];
        const capacityOptions =
          Array.isArray(found?.capacities) && found.capacities.length > 0
            ? found.capacities
            : [];
        const typeOptions =
          Array.isArray(found?.types) && found.types.length > 0
            ? found.types
            : [];
        const mountingOptions =
          Array.isArray(found?.mountings) && found.mountings.length > 0
            ? found.mountings
            : [];
        setSelectedVariant(modelOptions[0] || '');
        setSelectedSize(sizeOptions[0] || '');
        setSelectedMicron(micronOptions[0] || '');
        setSelectedColor(colorOptions[0] || '');
        setSelectedCapacity(capacityOptions[0] || '');
        setSelectedType(typeOptions[0] || '');
        setSelectedMounting(mountingOptions[0] || '');
        setQuantity(1);
        if (found) {
          setRelatedProducts(
            allProducts
              .filter(
                (item) =>
                  item.categoryId === found.categoryId && item.id !== found.id
              )
              .slice(0, 3)
          );
        }
        setLoading(false);
      }
    );
    return () => {
      active = false;
    };
  }, [productId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-navy-900">Product Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">
          The product you are looking for may have been moved or is no longer listed.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-navy-800">
            Home
          </Link>
          <span>/</span>
          <Link to="/products" className="hover:text-navy-800">
            Products
          </Link>
          <span>/</span>
          <span className="font-medium text-navy-900">{product.name}</span>
        </nav>

        {/* Main Product Section */}
        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          {/* Product Image Gallery */}
          <div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
              <img
                src={selectedImage || product.image}
                alt={product.name}
                className="aspect-[4/3] h-full w-full object-contain"
              />
            </div>
            {product.gallery && product.gallery.length > 1 && (
              <div className="mt-3 flex gap-3">
                {product.gallery.map((imgUrl, idx) => (
                  <button
                    key={imgUrl + idx}
                    type="button"
                    onClick={() => setSelectedImage(imgUrl)}
                    className={`overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      (selectedImage || product.image) === imgUrl
                        ? 'border-navy-800'
                        : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-16 w-20 object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Information */}
          <div className="flex flex-col">
            <span className="inline-block w-fit rounded-full bg-navy-50 px-3 py-1 text-xs font-semibold text-navy-700">
              {product.categoryName}
            </span>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4">
              <p className="text-xl font-bold text-navy-800">
                {formatPrice(product.price)}
              </p>
              {product.availability && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800">
                  <CheckCircle2 className="h-3.5 w-3.5 text-sky-600" />
                  {product.availability}
                </span>
              )}
            </div>

            <div
              className="rich-content mt-5 text-sm leading-relaxed text-slate-600 sm:text-base"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(product.description || '') }}
            />

            {/* Specifications */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-5">
                <h2 className="text-sm font-semibold text-navy-900">
                  Product Specifications
                </h2>
                <dl className="mt-3 divide-y divide-slate-200/80 text-sm">
                  {product.specifications.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex justify-between gap-4 py-2.5"
                    >
                      <dt className="text-slate-500">{spec.label}</dt>
                      <dd className="text-right font-medium text-navy-900">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Model, Size, Micron Selectors (only when configured) & Quantity */}
            <div className="mt-6 space-y-4">
              {Array.isArray(product.models) && product.models.length > 0 && (
                <div>
                  <label
                    htmlFor="product-model"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Model
                  </label>
                  <select
                    id="product-model"
                    value={selectedVariant}
                    onChange={(e) => setSelectedVariant(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.models.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {Array.isArray(product.sizes) && product.sizes.length > 0 && (
                <div>
                  <label
                    htmlFor="product-size"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Size
                  </label>
                  <select
                    id="product-size"
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.sizes.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {Array.isArray(product.microns) && product.microns.length > 0 && (
                <div>
                  <label
                    htmlFor="product-micron"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Micron
                  </label>
                  <select
                    id="product-micron"
                    value={selectedMicron}
                    onChange={(e) => setSelectedMicron(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.microns.map((micron) => (
                      <option key={micron} value={micron}>
                        {micron}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {Array.isArray(product.colors) && product.colors.length > 0 && (
                <div>
                  <label
                    htmlFor="product-color"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Color
                  </label>
                  <select
                    id="product-color"
                    value={selectedColor}
                    onChange={(e) => setSelectedColor(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.colors.map((color) => (
                      <option key={color} value={color}>
                        {color}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {Array.isArray(product.capacities) && product.capacities.length > 0 && (
                <div>
                  <label
                    htmlFor="product-capacity"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Capacity
                  </label>
                  <select
                    id="product-capacity"
                    value={selectedCapacity}
                    onChange={(e) => setSelectedCapacity(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.capacities.map((cap) => (
                      <option key={cap} value={cap}>
                        {cap}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {Array.isArray(product.types) && product.types.length > 0 && (
                <div>
                  <label
                    htmlFor="product-type"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Type
                  </label>
                  <select
                    id="product-type"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.types.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {Array.isArray(product.mountings) && product.mountings.length > 0 && (
                <div>
                  <label
                    htmlFor="product-mounting"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Mounting
                  </label>
                  <select
                    id="product-mounting"
                    value={selectedMounting}
                    onChange={(e) => setSelectedMounting(e.target.value)}
                    className="mt-1.5 w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-navy-900 focus:border-navy-800 focus:outline-none focus:ring-2 focus:ring-navy-100"
                  >
                    {product.mountings.map((mt) => (
                      <option key={mt} value={mt}>
                        {mt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="max-w-[140px]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Quantity
                </label>
                <div className="mt-1.5 flex h-[42px] items-center justify-between rounded-md border border-slate-300 bg-white px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="text-sm font-semibold text-navy-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-8 w-8 items-center justify-center rounded text-slate-600 transition-colors hover:bg-slate-100 hover:text-navy-900 cursor-pointer"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* ADD TO CART & BUY IT NOW Actions */}
            <div className="mt-5 space-y-3">
              {(() => {
                const chosenLabel =
                  [
                    selectedVariant,
                    selectedSize,
                    selectedMicron,
                    selectedColor,
                    selectedCapacity,
                    selectedType,
                    selectedMounting,
                  ]
                    .filter(Boolean)
                    .join(' / ') || 'Standard';
                return (
                  <>
                    <button
                      type="button"
                      disabled={isProductUnavailable(product)}
                      onClick={() => addToCart(product, chosenLabel, quantity)}
                      className="w-full inline-flex items-center justify-center gap-2.5 rounded-md border-2 border-navy-900 bg-transparent px-6 py-3.5 text-sm font-bold tracking-wider text-navy-900 uppercase transition-all duration-200 hover:bg-navy-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      {isProductUnavailable(product) ? 'UNAVAILABLE' : 'ADD TO CART'}
                    </button>

                    <button
                      type="button"
                      disabled={isProductUnavailable(product)}
                      onClick={() =>
                        onInquire({
                          ...product,
                          name: `${product.name} (${chosenLabel} x${quantity})`,
                        })
                      }
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-navy-900 px-6 py-3.5 text-sm font-bold tracking-wider text-white uppercase shadow-sm transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                    >
                      BUY IT NOW
                    </button>
                  </>
                );
              })()}

              {/* Direct Sales Rep Contact Buttons */}
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-3">
                {buildMessengerInquiryLink(product.name, SALES_REP) ? (
                  <a
                    href={buildMessengerInquiryLink(product.name, SALES_REP)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Contact via Messenger
                  </a>
                ) : (
                  <a
                    href={SALES_REP.secondaryPhoneHref || SALES_REP.phoneHref}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-sky-600 px-3 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sky-700"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {SALES_REP.secondaryPhoneDisplay || 'Call Line 2'}
                  </a>
                )}
                <a
                  href={SALES_REP.phoneHref}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-800 transition-colors hover:bg-navy-50"
                >
                  <Phone className="h-3.5 w-3.5" />
                  Call Now
                </a>
                <a
                  href={buildEmailInquiryLink(product.name, SALES_REP)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-navy-800 transition-colors hover:bg-navy-50"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Email Us
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-12">
            <h2 className="text-xl font-bold text-navy-900">Related Products</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onInquire={onInquire}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
