import { useState, useMemo } from 'react';
import {
  Upload,
  Star,
  Trash2,
  Calculator,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  CRAFT_CATEGORIES,
  CRAFT_CLASSIFICATIONS,
  CRAFT_TECHNIQUES,
  INDIAN_STATES,
  SUBCATEGORY_PRODUCT_TYPES,
  getSubcategoriesByCategory,
} from '../../features/artisan/data/categories';
import { calculateFairPricing, round2 } from '../../features/artisan/utils/pricingCalculator';
import { formatINR } from '../../features/artisan/utils/currencyFormatter';

const EMPTY_FORM = {
  name: '',
  description: '',
  category: 'Women',
  subcategory: 'Sarees',
  productType: '',
  material: '',
  craftTechnique: '',
  colour: '',
  dimensions: '',
  weight: '',
  stateOfOrigin: 'Bihar',
  craftTradition: '',
  classification: 'Handmade',
  artisanName: 'Meenakshi Devi — Mithila Loom & Clay',
  rawMaterialCost: 450,
  labourCost: 750,
  packagingCost: 100,
  otherCosts: 100,
  profitMargin: 25,
  commissionRate: 10,
  sellingPrice: 1944,
  sku: '',
  stock: 5,
  lowStockThreshold: 3,
  images: [],
  primaryImageIndex: 0,
  customizationAvailable: false,
  processingTime: '3–5 business days',
  shippingInfo: 'Eco-friendly insured packaging across India.',
};

const FORM_SECTIONS = [
  { id: 'all', label: 'All Sections' },
  { id: 'basic', label: 'A. Basic Info' },
  { id: 'craft', label: 'B. Craft Details' },
  { id: 'pricing', label: 'C. Pricing' },
  { id: 'inventory', label: 'D. Inventory' },
  { id: 'images', label: 'E. Images' },
  { id: 'additional', label: 'F. Shipping & Extra' },
];

export default function ProductForm({
  initialProduct = null,
  prefillData = null,
  onSave,
  onCancel,
  onOpenPricingHelper,
  onOpenAiHelper,
}) {
  const [form, setForm] = useState(() => {
    if (initialProduct) {
      return { ...EMPTY_FORM, ...initialProduct };
    }
    const merged = {
      ...EMPTY_FORM,
      sku: `CRF-${Math.floor(1000 + Math.random() * 9000)}`,
      ...(prefillData || {}),
    };
    const validSubs = getSubcategoriesByCategory(merged.category);
    if (validSubs.length > 0 && !validSubs.includes(merged.subcategory)) {
      merged.subcategory = validSubs[0];
    }
    return merged;
  });

  const [activeSection, setActiveSection] = useState('all');
  const [errors, setErrors] = useState({});
  const [manualPriceOverride, setManualPriceOverride] = useState(
    Boolean(initialProduct?.sellingPrice || prefillData?.sellingPrice)
  );

  const subcategories = useMemo(
    () => getSubcategoriesByCategory(form.category),
    [form.category]
  );

  const suggestedTypes = SUBCATEGORY_PRODUCT_TYPES[form.subcategory] || [];

  const pricingPreview = useMemo(
    () =>
      calculateFairPricing({
        rawMaterialCost: form.rawMaterialCost,
        labourCost: form.labourCost,
        packagingCost: form.packagingCost,
        otherCosts: form.otherCosts,
        profitMargin: form.profitMargin,
        commissionRate: form.commissionRate,
      }),
    [
      form.rawMaterialCost,
      form.labourCost,
      form.packagingCost,
      form.otherCosts,
      form.profitMargin,
      form.commissionRate,
    ]
  );

  function updateField(field, value) {
    setForm((prev) => {
      const next = { ...prev, [field]: value };

      if (field === 'category') {
        const nextSubs = getSubcategoriesByCategory(value);
        next.subcategory = nextSubs[0] || '';
        next.productType = '';
      }

      if (
        !manualPriceOverride &&
        [
          'rawMaterialCost',
          'labourCost',
          'packagingCost',
          'otherCosts',
          'profitMargin',
          'commissionRate',
        ].includes(field)
      ) {
        const calc = calculateFairPricing(next);
        if (calc.isValid) {
          next.sellingPrice = calc.recommendedSellingPrice;
        }
      }

      return next;
    });

    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  }

  function handleImageUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({
            ...prev,
            images: [...prev.images, reader.result],
          }));
          setErrors((prev) => {
            const copy = { ...prev };
            delete copy.images;
            return copy;
          });
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  }

  function handleRemoveImage(index) {
    setForm((prev) => {
      const nextImages = prev.images.filter((_, i) => i !== index);
      let nextPrimary = prev.primaryImageIndex;
      if (index === nextPrimary) nextPrimary = 0;
      else if (index < nextPrimary) nextPrimary = Math.max(0, nextPrimary - 1);
      return {
        ...prev,
        images: nextImages,
        primaryImageIndex: Math.min(nextPrimary, Math.max(0, nextImages.length - 1)),
      };
    });
  }

  function validate(targetStatus) {
    const nextErrors = {};

    if (!form.name.trim()) nextErrors.name = 'Product name is required.';
    if (!form.description.trim())
      nextErrors.description = 'Product description is required.';
    if (!form.category) nextErrors.category = 'Please select a main category.';
    if (!form.subcategory) nextErrors.subcategory = 'Please select a subcategory.';
    if (!form.material.trim())
      nextErrors.material = 'Please specify the material used.';
    if (!form.sku.trim()) nextErrors.sku = 'SKU code is required.';

    const priceNum = Number(form.sellingPrice);
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      nextErrors.sellingPrice = 'Selling price must be greater than ₹0.';
    }

    const commissionNum = Number(form.commissionRate);
    if (!Number.isFinite(commissionNum) || commissionNum < 0 || commissionNum >= 100) {
      nextErrors.commissionRate = 'Commission must be between 0% and 99.9%.';
    }

    const stockNum = Number(form.stock);
    if (!Number.isFinite(stockNum) || stockNum < 0) {
      nextErrors.stock = 'Stock quantity cannot be negative.';
    }

    if (targetStatus === 'active' && form.images.length === 0) {
      nextErrors.images =
        'Please upload at least one product image before publishing.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(targetStatus) {
    if (!validate(targetStatus)) {
      setActiveSection('all');
      return;
    }

    const payload = {
      ...form,
      rawMaterialCost: Number(form.rawMaterialCost) || 0,
      labourCost: Number(form.labourCost) || 0,
      packagingCost: Number(form.packagingCost) || 0,
      otherCosts: Number(form.otherCosts) || 0,
      profitMargin: Number(form.profitMargin) || 0,
      commissionRate: Number(form.commissionRate) || 0,
      sellingPrice: round2(Number(form.sellingPrice) || 0),
      stock: Math.max(0, Math.floor(Number(form.stock) || 0)),
      lowStockThreshold: Math.max(0, Math.floor(Number(form.lowStockThreshold) || 0)),
      status: targetStatus,
    };

    onSave(payload, targetStatus);
  }

  const showSection = (id) => activeSection === 'all' || activeSection === id;
  const errorEntries = Object.entries(errors);

  return (
    <form
      className="form-sections"
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit('active');
      }}
      noValidate
    >
      {/* Section Navigator */}
      <div className="card" style={{ padding: '1rem 1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.85rem',
            flexWrap: 'wrap',
          }}
        >
          <div className="step-tabs" role="tablist" aria-label="Product form sections">
            {FORM_SECTIONS.map((sec) => (
              <button
                key={sec.id}
                type="button"
                role="tab"
                aria-selected={activeSection === sec.id}
                className={`step-tab ${activeSection === sec.id ? 'active' : ''}`}
                onClick={() => setActiveSection(sec.id)}
              >
                {sec.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {onOpenPricingHelper && (
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={onOpenPricingHelper}
              >
                <Calculator size={15} />
                Open Pricing Calculator
              </button>
            )}
            {onOpenAiHelper && (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={onOpenAiHelper}
              >
                <Sparkles size={15} />
                AI Description Helper
              </button>
            )}
          </div>
        </div>
      </div>

      {errorEntries.length > 0 && (
        <div
          role="alert"
          style={{
            background: 'var(--danger-soft)',
            border: '1px solid rgba(180, 63, 52, 0.35)',
            color: 'var(--danger)',
            padding: '0.9rem 1.1rem',
            borderRadius: '12px',
            display: 'flex',
            gap: '0.65rem',
            alignItems: 'flex-start',
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong>Please review {errorEntries.length} required item(s):</strong>
            <ul style={{ margin: '0.3rem 0 0 1.1rem', padding: 0, fontSize: '0.86rem' }}>
              {errorEntries.map(([key, msg]) => (
                <li key={key}>{msg}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* A. Basic Information */}
      {showSection('basic') && (
        <section className="card" aria-labelledby="section-basic-heading">
          <div className="card-header">
            <div>
              <h2 id="section-basic-heading" className="card-title">
                A. Basic Information
              </h2>
              <p className="card-subtitle">
                Name, story, and IndiaHandmade-inspired marketplace classification.
              </p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field full-span">
              <label htmlFor="prod-name" className="form-label">
                Product Name <span className="required-star">*</span>
              </label>
              <input
                id="prod-name"
                type="text"
                className="form-input"
                placeholder="e.g., Handloom Tussar Madhubani Saree"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                aria-invalid={Boolean(errors.name)}
                required
              />
              {errors.name && <span className="field-error">{errors.name}</span>}
            </div>

            <div className="form-field full-span">
              <label htmlFor="prod-description" className="form-label">
                Product Description <span className="required-star">*</span>
              </label>
              <textarea
                id="prod-description"
                className="form-textarea"
                placeholder="Describe the craftsmanship, motifs, feel, and story behind this piece..."
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                aria-invalid={Boolean(errors.description)}
                required
              />
              {errors.description && (
                <span className="field-error">{errors.description}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="prod-category" className="form-label">
                Main Category <span className="required-star">*</span>
              </label>
              <select
                id="prod-category"
                className="form-select"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                aria-invalid={Boolean(errors.category)}
              >
                {CRAFT_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.label}>
                    {cat.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="field-error">{errors.category}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="prod-subcategory" className="form-label">
                Subcategory <span className="required-star">*</span>
              </label>
              <select
                id="prod-subcategory"
                className="form-select"
                value={form.subcategory}
                onChange={(e) => updateField('subcategory', e.target.value)}
                aria-invalid={Boolean(errors.subcategory)}
              >
                {subcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
              {errors.subcategory && (
                <span className="field-error">{errors.subcategory}</span>
              )}
            </div>

            <div className="form-field full-span">
              <label htmlFor="prod-type" className="form-label">
                Product Type
              </label>
              <input
                id="prod-type"
                type="text"
                list="suggested-product-types"
                className="form-input"
                placeholder="e.g., Handloom Cotton Saree"
                value={form.productType}
                onChange={(e) => updateField('productType', e.target.value)}
              />
              <datalist id="suggested-product-types">
                {suggestedTypes.map((typeName) => (
                  <option key={typeName} value={typeName} />
                ))}
              </datalist>
              <span className="field-hint">
                Choose a suggested type or enter a specific handmade item type.
              </span>
            </div>
          </div>
        </section>
      )}

      {/* B. Craft Details */}
      {showSection('craft') && (
        <section className="card" aria-labelledby="section-craft-heading">
          <div className="card-header">
            <div>
              <h2 id="section-craft-heading" className="card-title">
                B. Craft Details
              </h2>
              <p className="card-subtitle">
                Authentic materials, regional lineage, and handmade specifications.
              </p>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="prod-material" className="form-label">
                Material Used <span className="required-star">*</span>
              </label>
              <input
                id="prod-material"
                type="text"
                className="form-input"
                placeholder="e.g., Tussar Silk, Terracotta Clay"
                value={form.material}
                onChange={(e) => updateField('material', e.target.value)}
                aria-invalid={Boolean(errors.material)}
                required
              />
              {errors.material && (
                <span className="field-error">{errors.material}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="prod-technique" className="form-label">
                Craft Technique
              </label>
              <input
                id="prod-technique"
                type="text"
                list="craft-techniques-list"
                className="form-input"
                placeholder="e.g., Ajrakh Block Printing"
                value={form.craftTechnique}
                onChange={(e) => updateField('craftTechnique', e.target.value)}
              />
              <datalist id="craft-techniques-list">
                {CRAFT_TECHNIQUES.map((tech) => (
                  <option key={tech} value={tech} />
                ))}
              </datalist>
            </div>

            <div className="form-field">
              <label htmlFor="prod-colour" className="form-label">
                Colour
              </label>
              <input
                id="prod-colour"
                type="text"
                className="form-input"
                placeholder="e.g., Warm Cream & Terracotta"
                value={form.colour}
                onChange={(e) => updateField('colour', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-dimensions" className="form-label">
                Dimensions
              </label>
              <input
                id="prod-dimensions"
                type="text"
                className="form-input"
                placeholder="e.g., 5.5m × 1.15m or 30 cm × 20 cm"
                value={form.dimensions}
                onChange={(e) => updateField('dimensions', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-weight" className="form-label">
                Weight
              </label>
              <input
                id="prod-weight"
                type="text"
                className="form-input"
                placeholder="e.g., 450 g or 1.2 kg"
                value={form.weight}
                onChange={(e) => updateField('weight', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-state" className="form-label">
                State of Origin
              </label>
              <select
                id="prod-state"
                className="form-select"
                value={form.stateOfOrigin}
                onChange={(e) => updateField('stateOfOrigin', e.target.value)}
              >
                {INDIAN_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="prod-tradition" className="form-label">
                Craft Tradition / GI Tag
              </label>
              <input
                id="prod-tradition"
                type="text"
                className="form-input"
                placeholder="e.g., Mithila Folk Art (GI Tagged)"
                value={form.craftTradition}
                onChange={(e) => updateField('craftTradition', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-artisan" className="form-label">
                Artisan / Maker Name
              </label>
              <input
                id="prod-artisan"
                type="text"
                className="form-input"
                placeholder="e.g., Meenakshi Devi"
                value={form.artisanName}
                onChange={(e) => updateField('artisanName', e.target.value)}
              />
            </div>

            <div className="form-field">
              <span className="form-label">Classification</span>
              <div style={{ display: 'flex', gap: '1.25rem', paddingTop: '0.5rem' }}>
                {CRAFT_CLASSIFICATIONS.map((cls) => (
                  <label
                    key={cls}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
                  >
                    <input
                      type="radio"
                      name="craftClassification"
                      value={cls}
                      checked={form.classification === cls}
                      onChange={(e) => updateField('classification', e.target.value)}
                      style={{ accentColor: 'var(--terracotta)' }}
                    />
                    <span>{cls}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* C. Pricing */}
      {showSection('pricing') && (
        <section className="card" aria-labelledby="section-pricing-heading">
          <div className="card-header">
            <div>
              <h2 id="section-pricing-heading" className="card-title">
                C. Pricing &amp; Fair Cost Breakdown
              </h2>
              <p className="card-subtitle">
                Enter your actual costs so your selling price protects artisan earnings.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setManualPriceOverride(false);
                if (pricingPreview.isValid) {
                  updateField('sellingPrice', pricingPreview.recommendedSellingPrice);
                }
              }}
            >
              Sync Recommended Price
            </button>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="prod-raw" className="form-label">
                Raw Material Cost (₹)
              </label>
              <input
                id="prod-raw"
                type="number"
                min="0"
                className="form-input"
                value={form.rawMaterialCost}
                onChange={(e) => updateField('rawMaterialCost', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-labour" className="form-label">
                Labour Cost (₹)
              </label>
              <input
                id="prod-labour"
                type="number"
                min="0"
                className="form-input"
                value={form.labourCost}
                onChange={(e) => updateField('labourCost', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-packaging" className="form-label">
                Packaging Cost (₹)
              </label>
              <input
                id="prod-packaging"
                type="number"
                min="0"
                className="form-input"
                value={form.packagingCost}
                onChange={(e) => updateField('packagingCost', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-other" className="form-label">
                Other Expenses (₹)
              </label>
              <input
                id="prod-other"
                type="number"
                min="0"
                className="form-input"
                value={form.otherCosts}
                onChange={(e) => updateField('otherCosts', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-margin" className="form-label">
                Desired Profit Markup (%)
              </label>
              <input
                id="prod-margin"
                type="number"
                min="0"
                max="300"
                className="form-input"
                value={form.profitMargin}
                onChange={(e) => updateField('profitMargin', e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="prod-commission" className="form-label">
                Marketplace Commission (%)
              </label>
              <input
                id="prod-commission"
                type="number"
                min="0"
                max="99"
                step="0.5"
                className="form-input"
                value={form.commissionRate}
                onChange={(e) => updateField('commissionRate', e.target.value)}
                aria-invalid={Boolean(errors.commissionRate)}
              />
              {errors.commissionRate && (
                <span className="field-error">{errors.commissionRate}</span>
              )}
            </div>

            <div className="form-field full-span">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '1rem',
                  flexWrap: 'wrap',
                  background: 'var(--surface-subtle)',
                  border: '1px solid var(--border-soft)',
                  borderRadius: '12px',
                  padding: '0.9rem 1.1rem',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Production Cost: <strong>{formatINR(pricingPreview.totalProductionCost)}</strong> •
                    Fair Recommended Price:{' '}
                    <strong style={{ color: 'var(--forest)' }}>
                      {pricingPreview.isValid
                        ? formatINR(pricingPreview.recommendedSellingPrice)
                        : 'Invalid commission'}
                    </strong>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Net Earnings at Recommended Price:{' '}
                    {formatINR(pricingPreview.artisanNetEarnings)}
                  </div>
                </div>

                <div style={{ minWidth: '210px' }}>
                  <label htmlFor="prod-selling-price" className="form-label">
                    Final Selling Price (₹) <span className="required-star">*</span>
                  </label>
                  <input
                    id="prod-selling-price"
                    type="text"
                    inputMode="decimal"
                    className="form-input"
                    value={form.sellingPrice}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === '' || /^\d*(\.\d*)?$/.test(val)) {
                        setManualPriceOverride(true);
                        updateField('sellingPrice', val);
                      }
                    }}
                    aria-invalid={Boolean(errors.sellingPrice)}
                    required
                  />
                  {errors.sellingPrice && (
                    <span className="field-error">{errors.sellingPrice}</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* D. Inventory */}
      {showSection('inventory') && (
        <section className="card" aria-labelledby="section-inventory-heading">
          <div className="card-header">
            <div>
              <h2 id="section-inventory-heading" className="card-title">
                D. Inventory Details
              </h2>
              <p className="card-subtitle">
                Stock quantities and automatic low-stock alerts.
              </p>
            </div>
          </div>

          <div className="form-grid-3">
            <div className="form-field">
              <label htmlFor="prod-sku" className="form-label">
                SKU <span className="required-star">*</span>
              </label>
              <input
                id="prod-sku"
                type="text"
                className="form-input"
                value={form.sku}
                onChange={(e) => updateField('sku', e.target.value)}
                aria-invalid={Boolean(errors.sku)}
                required
              />
              {errors.sku && <span className="field-error">{errors.sku}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="prod-stock" className="form-label">
                Available Quantity
              </label>
              <input
                id="prod-stock"
                type="number"
                min="0"
                className="form-input"
                value={form.stock}
                onChange={(e) => updateField('stock', e.target.value)}
                aria-invalid={Boolean(errors.stock)}
              />
              {errors.stock && <span className="field-error">{errors.stock}</span>}
            </div>

            <div className="form-field">
              <label htmlFor="prod-threshold" className="form-label">
                Low Stock Threshold
              </label>
              <input
                id="prod-threshold"
                type="number"
                min="0"
                className="form-input"
                value={form.lowStockThreshold}
                onChange={(e) => updateField('lowStockThreshold', e.target.value)}
              />
            </div>
          </div>
        </section>
      )}

      {/* E. Product Images */}
      {showSection('images') && (
        <section className="card" aria-labelledby="section-images-heading">
          <div className="card-header">
            <div>
              <h2 id="section-images-heading" className="card-title">
                E. Product Images
              </h2>
              <p className="card-subtitle">
                Upload natural-light photographs of your craft and choose the primary thumbnail.
              </p>
            </div>
          </div>

          <label htmlFor="prod-image-upload" className="upload-dropzone" style={{ display: 'block' }}>
            <Upload
              size={28}
              style={{ margin: '0 auto 0.5rem', color: 'var(--terracotta)' }}
              aria-hidden="true"
            />
            <div style={{ fontWeight: 600 }}>Click to upload product photographs</div>
            <div className="field-hint">
              Supports multiple PNG, JPG, WEBP, or SVG images. Previews save locally.
            </div>
            <input
              id="prod-image-upload"
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={handleImageUpload}
            />
          </label>
          {errors.images && (
            <div className="field-error" style={{ marginTop: '0.5rem' }}>
              {errors.images}
            </div>
          )}

          {form.images.length > 0 && (
            <div className="image-preview-grid">
              {form.images.map((src, idx) => {
                const isPrimary = idx === form.primaryImageIndex;
                return (
                  <div
                    key={`${idx}-${src.slice(0, 24)}`}
                    className={`image-preview-tile ${isPrimary ? 'is-primary' : ''}`}
                  >
                    <img src={src} alt={`Product preview ${idx + 1}`} />
                    <div className="image-tile-actions">
                      <button
                        type="button"
                        className={`tile-mini-btn ${isPrimary ? 'active' : ''}`}
                        onClick={() => updateField('primaryImageIndex', idx)}
                      >
                        <Star
                          size={11}
                          style={{ display: 'inline', verticalAlign: 'middle', marginRight: '3px' }}
                        />
                        {isPrimary ? 'Primary' : 'Set Primary'}
                      </button>
                      <button
                        type="button"
                        className="tile-mini-btn remove"
                        onClick={() => handleRemoveImage(idx)}
                        aria-label={`Remove image ${idx + 1}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* F. Additional Information */}
      {showSection('additional') && (
        <section className="card" aria-labelledby="section-additional-heading">
          <div className="card-header">
            <div>
              <h2 id="section-additional-heading" className="card-title">
                F. Additional Information
              </h2>
              <p className="card-subtitle">
                Customisation options, dispatch readiness, and shipping notes.
              </p>
            </div>
          </div>

          <div className="form-grid-2">
            <div className="form-field">
              <label htmlFor="prod-processing" className="form-label">
                Processing Time
              </label>
              <input
                id="prod-processing"
                type="text"
                className="form-input"
                placeholder="e.g., 3–5 business days"
                value={form.processingTime}
                onChange={(e) => updateField('processingTime', e.target.value)}
              />
            </div>

            <div className="form-field" style={{ justifyContent: 'center' }}>
              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.55rem',
                  cursor: 'pointer',
                  paddingTop: '1.25rem',
                }}
              >
                <input
                  type="checkbox"
                  checked={Boolean(form.customizationAvailable)}
                  onChange={(e) =>
                    updateField('customizationAvailable', e.target.checked)
                  }
                  style={{ width: '18px', height: '18px', accentColor: 'var(--forest)' }}
                />
                <span style={{ fontWeight: 600 }}>
                  Customisation Available (size, colour, or gift message)
                </span>
              </label>
            </div>

            <div className="form-field full-span">
              <label htmlFor="prod-shipping" className="form-label">
                Shipping Information
              </label>
              <textarea
                id="prod-shipping"
                className="form-textarea"
                style={{ minHeight: '78px' }}
                value={form.shippingInfo}
                onChange={(e) => updateField('shippingInfo', e.target.value)}
              />
            </div>
          </div>
        </section>
      )}

      {/* Action Footer */}
      <div
        className="card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.85rem',
          flexWrap: 'wrap',
        }}
      >
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Cancel
        </button>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => handleSubmit('draft')}
          >
            Save as Draft
          </button>
          <button type="submit" className="btn btn-primary">
            <CheckCircle2 size={17} />
            {initialProduct ? 'Update & Publish Product' : 'Publish Product'}
          </button>
        </div>
      </div>
    </form>
  );
}
