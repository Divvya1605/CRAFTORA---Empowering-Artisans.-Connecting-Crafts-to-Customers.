import { formatINR } from '../lib/format'

export default function OrderSummaryTotals({ totals, showPayout = false, shippingLabel = 'Artisan Packaging & Delivery' }) {
  return (
    <dl className="totals">
      <div><dt>Subtotal</dt><dd>{formatINR(totals.subtotal)}</dd></div>
      <div><dt>{shippingLabel}</dt><dd>{totals.shipping === 0 ? 'Free' : formatINR(totals.shipping)}</dd></div>
      {showPayout && <div className="totals__payout"><dt>Direct Artisan Payout (85%)</dt><dd>{formatINR(totals.artisanPayout)}</dd></div>}
      <div className="totals__total"><dt>Total</dt><dd>{formatINR(totals.total)}</dd></div>
    </dl>
  )
}
