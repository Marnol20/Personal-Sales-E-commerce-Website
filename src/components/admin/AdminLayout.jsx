import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  Settings,
  ShieldCheck,
  Stamp,
  Star,
  Users,
  VolumeX,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../context/DialogContext';
import {
  AdminNotificationProvider,
  useAdminNotifications,
} from '../../context/AdminNotificationContext';

const SIDEBAR_ITEMS = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell, showBadge: true },
  { label: 'Inquiries', to: '/admin/inquiries', icon: MessageSquareText },
  { label: 'Reviews & Ratings', to: '/admin/reviews', icon: Star },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Logo Generator', to: '/admin/logo-generator', icon: Stamp },
  { label: 'Salespersons', to: '/admin/salespersons', icon: Users },
  { label: 'Admin Users', to: '/admin/users', icon: ShieldCheck },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  return (
    <AdminNotificationProvider>
      <AdminLayoutShell />
    </AdminNotificationProvider>
  );
}

function AdminLayoutShell() {
  const { user, adminRole, signOut } = useAuth();
  const { confirm } = useDialog();
  const { unreadCount, activeAlert, dismissAlert, soundPlaying, stopSound } =
    useAdminNotifications();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await confirm({
      variant: 'logout',
      onConfirm: async () => {
        await signOut();
        navigate('/admin/login', { replace: true });
        return true;
      },
    });
  };

  const renderNavLinks = (isMobile = false) => (
    <nav className="mt-5 flex-1 space-y-1 overflow-y-auto px-3" aria-label="Admin navigation">
      {SIDEBAR_ITEMS.map(({ label, to, icon: Icon, showBadge }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            } ${!isMobile && collapsed ? 'justify-center px-2' : ''}`
          }
          title={!isMobile && collapsed ? label : undefined}
        >
          <Icon className="h-4.5 w-4.5 shrink-0" />
          {(isMobile || !collapsed) && (
            <span className="flex flex-1 items-center justify-between gap-2">
              <span>{label}</span>
              {showBadge && unreadCount > 0 && (
                <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </span>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full max-w-full bg-slate-100 text-slate-800">
      {/* Desktop Collapsible Navy Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col bg-navy-950 text-white transition-all duration-200 lg:sticky lg:top-0 lg:flex lg:h-screen ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          {!collapsed && (
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-[#EFEFEF] px-2.5 py-1.5"
            >
              <img
                src="/logo.png"
                alt="CEBU PLUMBING"
                className="h-7 w-auto object-contain"
              />
              <span className="text-xs font-extrabold text-navy-900">
                CEBU PLUMBING
              </span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="ml-auto rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(false)}

        <div className="border-t border-white/10 p-3 space-y-1.5">
          <Link
            to="/"
            className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            title={collapsed ? 'View Public Website' : undefined}
          >
            <ExternalLink className="h-4 w-4 shrink-0" />
            {!collapsed && <span>View Public Website</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 cursor-pointer ${
              collapsed ? 'justify-center px-2' : ''
            }`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex w-64 flex-col bg-navy-950 text-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <div className="inline-flex items-center gap-2 rounded-lg bg-[#EFEFEF] px-2.5 py-1.5">
                <img
                  src="/logo.png"
                  alt="CEBU PLUMBING"
                  className="h-7 w-auto object-contain"
                />
                <span className="text-xs font-extrabold text-navy-900">
                  CEBU PLUMBING
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(true)}
            <div className="border-t border-white/10 p-3 space-y-1.5">
              <Link
                to="/"
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" />
                View Public Website
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/15"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white pt-[env(safe-area-inset-top)]">
          <div className="flex h-16 items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="truncate text-sm font-bold text-navy-900">
              Admin Management Portal
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {soundPlaying && (
              <button
                type="button"
                onClick={stopSound}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-rose-700 cursor-pointer"
              >
                <VolumeX className="h-3.5 w-3.5" />
                Stop Sound
              </button>
            )}
            <Link
              to="/admin/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-navy-900 transition-colors hover:bg-sky-50"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-navy-900">{user?.email}</p>
              <p className="text-[11px] font-medium uppercase tracking-wider text-sky-700">
                {adminRole}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-sky-300">
              {(user?.email || 'A')[0].toUpperCase()}
            </div>
          </div>
          </div>
        </header>

        {/* Live Real-Time Alert Toast Banner */}
        {activeAlert && (
          <div className="border-b border-sky-200 bg-sky-50 px-3 py-3 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <Bell className="mt-0.5 h-4.5 w-4.5 shrink-0 text-sky-700" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-navy-900">
                    {activeAlert.title}
                  </p>
                  <p className="text-xs text-slate-700">{activeAlert.message}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const url = activeAlert.targetUrl || '/admin/notifications';
                    dismissAlert();
                    navigate(url);
                  }}
                  className="rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800 cursor-pointer"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={dismissAlert}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        )}

        <main className="w-full min-w-0 flex-1 p-3.5 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
