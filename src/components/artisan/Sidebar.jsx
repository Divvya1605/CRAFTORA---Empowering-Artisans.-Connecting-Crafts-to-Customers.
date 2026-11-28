import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Boxes,
  Calculator,
  Sparkles,
  ShoppingBag,
  IndianRupee,
  Store,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Flower2,
  ArrowLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'My Products', icon: Package },
  { id: 'add-product', label: 'Add New Product', icon: PlusCircle },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'pricing', label: 'Fair Pricing Calculator', icon: Calculator },
  { id: 'ai-description', label: 'AI Description Generator', icon: Sparkles },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'revenue', label: 'Revenue & Earnings', icon: IndianRupee },
  { id: 'my-shop', label: 'My Shop', icon: Store },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  pendingOrderCount,
  lowStockCount,
  onLogoutClick,
}) {
  return (
    <>
      {mobileOpen && (
        <div
          className="mobile-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'mobile-open' : ''
        }`}
        aria-label="Primary Sidebar Navigation"
      >
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-mark" aria-hidden="true">
              <Flower2 size={20} />
            </div>
            <div className="brand-text">
              <div className="brand-title">CRAFTORA</div>
              <div className="brand-sub">Artisan Studio</div>
            </div>
          </div>

          <button
            type="button"
            className="sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>

          <button
            type="button"
            className="mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            let badgeValue = null;
            if (item.id === 'orders' && pendingOrderCount > 0) {
              badgeValue = pendingOrderCount;
            } else if (item.id === 'inventory' && lowStockCount > 0) {
              badgeValue = lowStockCount;
            }

            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span className="nav-label">{item.label}</span>
                {badgeValue !== null && (
                  <span className="nav-badge">{badgeValue}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-note">
            <strong>Handcrafted Fair Trade</strong>
            Empowering Indian artisans with transparent pricing &amp; craft storytelling.
          </div>

          <Link
            to="/"
            className="nav-item"
            title={collapsed ? 'Back to Marketplace' : undefined}
            style={{ textDecoration: 'none' }}
          >
            <ArrowLeft size={19} aria-hidden="true" />
            <span className="nav-label">Marketplace</span>
          </Link>

          <button
            type="button"
            className="nav-item logout-btn"
            onClick={onLogoutClick}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={19} aria-hidden="true" />
            <span className="nav-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
