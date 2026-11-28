import { Edit3, Trash2, Power, Plus, Minus, MapPin } from 'lucide-react';
import { formatINR } from '../../features/artisan/utils/currencyFormatter';
import { getStockStatus } from '../../features/artisan/services/inventoryService';

export default function ProductCard({
  product,
  onEdit,
  onDelete,
  onToggleStatus,
  onAdjustStock,
}) {
  const primaryImage =
    product.images?.[product.primaryImageIndex || 0] ||
    product.images?.[0] ||
    '/images/madhubani-silk-saree.jpg';

  const stockStatus = getStockStatus(product.stock, product.lowStockThreshold);

  const stockBadgeClass =
    stockStatus === 'Out of Stock'
      ? 'badge-danger'
      : stockStatus === 'Low Stock'
        ? 'badge-warning'
        : 'badge-success';

  const listingBadgeClass =
    product.status === 'active'
      ? 'badge-success'
      : product.status === 'draft'
        ? 'badge-gold'
        : 'badge-neutral';

  const listingLabel =
    product.status === 'active'
      ? 'Active'
      : product.status === 'draft'
        ? 'Draft'
        : 'Inactive';

  return (
    <article className="product-card">
      <div className="product-card-media">
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallbackApplied) {
              e.currentTarget.dataset.fallbackApplied = 'true';
              e.currentTarget.src = '/images/madhubani-silk-saree.jpg';
            }
          }}
        />
        <div className="product-card-badges">
          <span className={`badge ${listingBadgeClass}`}>{listingLabel}</span>
          <span className={`badge ${stockBadgeClass}`}>{stockStatus}</span>
        </div>
      </div>

      <div className="product-card-body">
        <div className="product-category-line">
          {product.category} • {product.subcategory}
        </div>
        <h3 className="product-card-title">{product.name}</h3>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          {product.artisanName || 'Meenakshi Devi — Mithila Loom & Clay'}
          {product.isDemo && (
            <span
              style={{
                marginInlineStart: '0.4rem',
                fontSize: '0.68rem',
                fontWeight: 600,
                padding: '0.08rem 0.4rem',
                borderRadius: '999px',
                background: 'var(--gold-soft)',
                color: '#704E14',
              }}
            >
              Demo
            </span>
          )}
        </div>

        <div className="product-price-row">
          <span className="product-price">{formatINR(product.sellingPrice)}</span>
          {product.stateOfOrigin && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                fontSize: '0.78rem',
                color: 'var(--text-muted)',
              }}
            >
              <MapPin size={13} aria-hidden="true" />
              {product.stateOfOrigin}
            </span>
          )}
        </div>

        <div className="product-stock-meta">
          <span>
            Stock: <strong>{product.stock}</strong> units ({product.sku || 'No SKU'})
          </span>
          <div className="stock-stepper" aria-label={`Adjust stock for ${product.name}`}>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onAdjustStock(product.id, -1)}
              disabled={product.stock <= 0}
              aria-label={`Decrease stock for ${product.name}`}
            >
              <Minus size={13} />
            </button>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => onAdjustStock(product.id, 1)}
              aria-label={`Increase stock for ${product.name}`}
            >
              <Plus size={13} />
            </button>
          </div>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onEdit(product)}
            style={{ flex: 1 }}
          >
            <Edit3 size={14} />
            Edit
          </button>

          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={() => onToggleStatus(product.id)}
            title={
              product.status === 'active' ? 'Deactivate listing' : 'Activate listing'
            }
          >
            <Power size={14} />
            {product.status === 'active' ? 'Pause' : 'Activate'}
          </button>

          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onDelete(product)}
            aria-label={`Delete ${product.name}`}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}
