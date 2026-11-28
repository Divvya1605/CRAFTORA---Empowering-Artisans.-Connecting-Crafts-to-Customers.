import { useState, useRef, useEffect } from 'react';
import { Bell, Menu, Search, AlertTriangle, ShoppingBag } from 'lucide-react';

export default function Topbar({
  pageTitle,
  pageSubtitle,
  seller,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onOpenMobileMenu,
  notifications = [],
  onNavigate,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    if (notifOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
    }
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [notifOpen]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="topbar-title-group">
          <h1 className="topbar-title">{pageTitle}</h1>
          {pageSubtitle && <p className="topbar-subtitle">{pageSubtitle}</p>}
        </div>
      </div>

      <div className="topbar-right">
        <search>
          <form
            className="topbar-search"
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
          >
            <Search size={16} className="topbar-search-icon" aria-hidden="true" />
            <label htmlFor="topbar-global-search" className="sr-only">
              Search products
            </label>
            <input
              id="topbar-global-search"
              type="search"
              placeholder="Search products or crafts..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </form>
        </search>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            type="button"
            className="icon-pill-btn"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-expanded={notifOpen}
            aria-label={`Notifications (${notifications.length})`}
          >
            <Bell size={18} />
            {notifications.length > 0 && (
              <span className="notif-dot">{notifications.length}</span>
            )}
          </button>

          {notifOpen && (
            <div className="notif-popover" role="region" aria-label="Notifications">
              <div className="notif-popover-header">
                <strong style={{ fontSize: '0.92rem' }}>Artisan Alerts</strong>
                <span className="badge badge-terracotta">
                  {notifications.length} active
                </span>
              </div>

              {notifications.length === 0 ? (
                <p className="card-subtitle">
                  Everything looks healthy — no pending alerts.
                </p>
              ) : (
                <ul className="notif-list">
                  {notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className="notif-item"
                        onClick={() => {
                          setNotifOpen(false);
                          onNavigate(item.targetPage);
                        }}
                      >
                        {item.type === 'stock' ? (
                          <AlertTriangle
                            size={16}
                            color="#B5741E"
                            style={{ flexShrink: 0, marginTop: '2px' }}
                          />
                        ) : (
                          <ShoppingBag
                            size={16}
                            color="#C76B45"
                            style={{ flexShrink: 0, marginTop: '2px' }}
                          />
                        )}
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.83rem' }}>
                            {item.title}
                          </div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                            {item.detail}
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          className="seller-chip"
          onClick={() => onNavigate('my-shop')}
          title="Open My Shop profile"
        >
          <img
            src={seller.profilePicture || '/images/artisan-portrait.jpg'}
            alt={seller.artisanName}
            className="seller-avatar"
          />
          <div className="seller-meta">
            <div className="seller-name">{seller.artisanName}</div>
            <div className="seller-shop">{seller.shopName}</div>
          </div>
        </button>
      </div>
    </header>
  );
}
