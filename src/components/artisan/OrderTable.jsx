import { ORDER_STATUSES } from '../../features/artisan/data/mockOrders';
import { formatINR, formatShortDate } from '../../features/artisan/utils/currencyFormatter';

const STATUS_BADGE_MAP = {
  New: 'badge-terracotta',
  Confirmed: 'badge-gold',
  Processing: 'badge-warning',
  Shipped: 'badge-neutral',
  Delivered: 'badge-success',
  Cancelled: 'badge-danger',
};

export default function OrderTable({
  orders = [],
  allowStatusChange = false,
  onStatusChange,
  caption = 'Artisan customer orders',
  showQuantity = true,
}) {
  if (orders.length === 0) {
    return (
      <div
        style={{
          padding: '2rem',
          textAlign: 'center',
          color: 'var(--text-muted)',
          background: 'var(--surface-subtle)',
          borderRadius: '12px',
          border: '1px dashed var(--border-strong)',
        }}
      >
        No orders match the current search or status filter.
      </div>
    );
  }

  return (
    <>
      <div
        tabIndex={0}
        role="region"
        aria-label={caption}
        className="table-wrapper desktop-table-block"
      >
        <table className="data-table">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Product</th>
              {showQuantity && <th>Qty</th>}
              <th>Order Date</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id}>
                <td>
                  <strong>{order.id}</strong>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{order.customerName}</div>
                  {order.customerCity && (
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {order.customerCity}
                    </div>
                  )}
                </td>
                <td>{order.productName}</td>
                {showQuantity && <td>{order.quantity}</td>}
                <td>{formatShortDate(order.orderDate)}</td>
                <td>
                  <strong>{formatINR(order.totalAmount)}</strong>
                </td>
                <td>
                  {allowStatusChange ? (
                    <select
                      aria-label={`Update status for order ${order.id}`}
                      className="filter-select"
                      style={{ minHeight: '34px', padding: '0.25rem 0.6rem', fontSize: '0.82rem' }}
                      value={order.status}
                      onChange={(e) => onStatusChange?.(order.id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span className={`badge ${STATUS_BADGE_MAP[order.status] || 'badge-neutral'}`}>
                      {order.status}
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked order cards */}
      <div className="mobile-order-cards">
        {orders.map((order) => (
          <article
            key={order.id}
            style={{
              background: 'var(--surface-white)',
              border: '1px solid var(--border-soft)',
              borderRadius: '12px',
              padding: '0.95rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>{order.id}</strong>
              {allowStatusChange ? (
                <select aria-label={`Update status for order ${order.id}`} className="filter-select"
                  value={order.status} onChange={(e) => onStatusChange?.(order.id, e.target.value)}>
                  {ORDER_STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                </select>
              ) : <span className={`badge ${STATUS_BADGE_MAP[order.status] || 'badge-neutral'}`}>{order.status}</span>}
            </div>
            <div style={{ fontWeight: 600 }}>{order.productName}</div>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              {order.customerName} • {formatShortDate(order.orderDate)}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
              <span>
                Qty: <strong>{order.quantity}</strong> •{' '}
                <strong style={{ color: 'var(--forest)' }}>{formatINR(order.totalAmount)}</strong>
              </span>
              {allowStatusChange && (
                <select
                  aria-label={`Update status for order ${order.id}`}
                  className="filter-select"
                  style={{ minHeight: '34px', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                  value={order.status}
                  onChange={(e) => onStatusChange?.(order.id, e.target.value)}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
