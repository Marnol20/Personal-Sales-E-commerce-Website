import { Suspense, lazy, useEffect, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import InquiryModal from './components/InquiryModal';
import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CategoryDetailPage from './pages/CategoryDetailPage';
import ServicesPage from './pages/ServicesPage';
import ServiceDetailPage from './pages/ServiceDetailPage';
import PackageDetailPage from './pages/PackageDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import ReviewsPage from './pages/ReviewsPage';
import {
  FaqsPage,
  ReturnExchangePage,
  TermsPage,
} from './pages/CustomerServicePage';
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'));
const AdminLayout = lazy(() => import('./components/admin/AdminLayout'));
const AdminOverviewPage = lazy(() => import('./pages/admin/AdminOverviewPage'));
const AdminProductsPage = lazy(() => import('./pages/admin/AdminProductsPage'));
const AdminCategoriesPage = lazy(() => import('./pages/admin/AdminCategoriesPage'));
const AdminCategoryDetailPage = lazy(() => import('./pages/admin/AdminCategoryDetailPage'));
const AdminLogoGeneratorPage = lazy(() => import('./pages/admin/AdminLogoGeneratorPage'));
const AdminReviewsPage = lazy(() => import('./pages/admin/AdminReviewsPage'));
const AdminNotificationsPage = lazy(() => import('./pages/admin/AdminNotificationsPage'));
const AdminSalespersonsPage = lazy(() => import('./pages/admin/AdminSalespersonsPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminSettingsPage = lazy(() => import('./pages/admin/AdminSettingsPage'));
import { SalesRepProvider } from './context/SalesRepContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { DialogProvider } from './context/DialogContext';
import CartDrawer from './components/CartDrawer';
import CartToast from './components/CartToast';
import ProtectedAdminRoute from './components/ProtectedAdminRoute';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout({ onCheckout }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-800">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer onCheckout={onCheckout} />
      <CartToast />
    </div>
  );
}

export default function App() {
  const [inquiryProduct, setInquiryProduct] = useState(null);

  return (
    <DialogProvider>
      <AuthProvider>
        <SalesRepProvider>
          <CartProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Suspense
              fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-navy-900">
                  Loading...
                </div>
              }
            >
            <Routes>
              {/* Public Customer-Facing Website */}
              <Route element={<PublicLayout onCheckout={setInquiryProduct} />}>
                <Route
                  path="/"
                  element={<HomePage onInquire={setInquiryProduct} />}
                />
                <Route
                  path="/products"
                  element={<ProductsPage onInquire={setInquiryProduct} />}
                />
                <Route
                  path="/products/:productId"
                  element={<ProductDetailPage onInquire={setInquiryProduct} />}
                />
                <Route
                  path="/category/:slug"
                  element={<CategoryDetailPage onInquire={setInquiryProduct} />}
                />
                <Route
                  path="/services"
                  element={<ServicesPage onInquire={setInquiryProduct} />}
                />
                <Route
                  path="/services/:serviceId"
                  element={<ServiceDetailPage onInquire={setInquiryProduct} />}
                />
                <Route
                  path="/packages/:packageId"
                  element={<PackageDetailPage onInquire={setInquiryProduct} />}
                />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/faqs" element={<FaqsPage />} />
                <Route path="/return-and-exchange" element={<ReturnExchangePage />} />
                <Route path="/terms" element={<TermsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Admin Login (Public Route, Redirects if Authenticated) */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Management Portal */}
              <Route
                path="/admin"
                element={
                  <ProtectedAdminRoute>
                    <AdminLayout />
                  </ProtectedAdminRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<AdminOverviewPage />} />
                <Route path="notifications" element={<AdminNotificationsPage />} />
                <Route path="inquiries" element={<AdminDashboardPage />} />
                <Route path="reviews" element={<AdminReviewsPage />} />
                <Route path="products" element={<AdminProductsPage />} />
                <Route path="categories" element={<AdminCategoriesPage />} />
                <Route
                  path="categories/:categoryId"
                  element={<AdminCategoryDetailPage />}
                />
                <Route
                  path="logo-generator"
                  element={<AdminLogoGeneratorPage />}
                />
                <Route path="salespersons" element={<AdminSalespersonsPage />} />
                <Route path="users" element={<AdminUsersPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>

            <InquiryModal
              product={inquiryProduct}
              onClose={() => setInquiryProduct(null)}
            />
          </BrowserRouter>
        </CartProvider>
      </SalesRepProvider>
    </AuthProvider>
    </DialogProvider>
  );
}
