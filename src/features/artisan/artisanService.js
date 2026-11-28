import { formatSupabaseError, getSupabaseClient } from '../../lib/supabase.js';
import { mapProduct, PRODUCT_SELECT } from '../marketplace/marketplaceService.js';

const ARTISAN_SELECT = `
  artisan_id,
  name,
  email,
  craft_type,
  location,
  bio,
  profile_image,
  created_at
`;

/**
 * Maps a Supabase `artisans` row into a camelCase artisan object.
 * @param {Record<string, any>} row
 */
export function mapArtisan(row) {
  return {
    id: row.artisan_id,
    name: row.name,
    email: row.email,
    craftType: row.craft_type,
    location: row.location,
    bio: row.bio,
    profileImage: row.profile_image || '/images/artisan-placeholder.jpg',
    createdAt: row.created_at,
  };
}

/**
 * Maps a product row with additional seller-dashboard cost metadata while
 * preserving all shared frontend product contract properties.
 * @param {Record<string, any>} row
 */
function mapArtisanProduct(row) {
  return {
    ...mapProduct(row),
    materialCost: Number(row.material_cost ?? 0),
    labourCost: Number(row.labour_cost ?? 0),
    createdAt: row.created_at,
  };
}

function assertNonNegativeNumber(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    throw new Error(`${fieldName} must be a non-negative number.`);
  }
  return num;
}

function assertNonNegativeInteger(value, fieldName) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 0) {
    throw new Error(`${fieldName} must be a non-negative integer.`);
  }
  return num;
}

function assertRequiredString(value, fieldName) {
  const str = typeof value === 'string' ? value.trim() : '';
  if (!str) {
    throw new Error(`${fieldName} is required.`);
  }
  return str;
}

/**
 * Fetches all artisans ordered alphabetically by name.
 * @returns {Promise<Array<ReturnType<typeof mapArtisan>>>}
 */
export async function getAllArtisans() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('artisans')
    .select(ARTISAN_SELECT)
    .order('name', { ascending: true });

  if (error) {
    throw formatSupabaseError(error, 'Failed to fetch artisans');
  }

  return (data ?? []).map(mapArtisan);
}

/**
 * Fetches a single artisan profile by UUID. Returns `null` if not found.
 * @param {string} id
 * @returns {Promise<ReturnType<typeof mapArtisan> | null>}
 */
export async function getArtisanById(id) {
  const artisanId = assertRequiredString(id, 'Artisan ID');
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('artisans')
    .select(ARTISAN_SELECT)
    .eq('artisan_id', artisanId)
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error, `Failed to fetch artisan "${artisanId}"`);
  }

  return data ? mapArtisan(data) : null;
}

/**
 * Fetches all products owned by an artisan, including material and labour costs
 * needed by Member 2's Artisan Dashboard and Pricing Calculator.
 * @param {string} id
 * @returns {Promise<Array<ReturnType<typeof mapArtisanProduct>>>}
 */
export async function getArtisanProducts(id) {
  const artisanId = assertRequiredString(id, 'Artisan ID');
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('products')
    .select(PRODUCT_SELECT)
    .eq('artisan_id', artisanId)
    .order('created_at', { ascending: false });

  if (error) {
    throw formatSupabaseError(
      error,
      `Failed to fetch products for artisan "${artisanId}"`
    );
  }

  return (data ?? []).map(mapArtisanProduct);
}

/**
 * Creates a new product for an artisan in Supabase.
 * Accepts camelCase (e.g. `artisanId`, `image`) or snake_case keys.
 * @param {Record<string, any>} productInput
 * @returns {Promise<ReturnType<typeof mapArtisanProduct>>}
 */
export async function createProduct(productInput) {
  if (!productInput || typeof productInput !== 'object') {
    throw new Error('Product payload is required.');
  }

  const payload = {
    artisan_id: assertRequiredString(
      productInput.artisanId ?? productInput.artisan_id,
      'Artisan ID'
    ),
    name: assertRequiredString(productInput.name, 'Product name'),
    description: assertRequiredString(productInput.description, 'Product description'),
    category: assertRequiredString(productInput.category, 'Product category'),
    price: assertNonNegativeNumber(productInput.price, 'Price'),
    material_cost: assertNonNegativeNumber(
      productInput.materialCost ?? productInput.material_cost ?? 0,
      'Material cost'
    ),
    labour_cost: assertNonNegativeNumber(
      productInput.labourCost ?? productInput.labour_cost ?? 0,
      'Labour cost'
    ),
    stock: assertNonNegativeInteger(productInput.stock ?? 0, 'Stock'),
    image_url:
      (productInput.image ?? productInput.image_url ?? '').trim() ||
      '/images/product-placeholder.jpg',
  };

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('products')
    .insert(payload)
    .select(PRODUCT_SELECT)
    .single();

  if (error) {
    throw formatSupabaseError(error, 'Failed to create product');
  }

  return mapArtisanProduct(data);
}

/**
 * Updates an existing product by `product_id`.
 * @param {string} productId
 * @param {Record<string, any>} updates
 * @returns {Promise<ReturnType<typeof mapArtisanProduct>>}
 */
export async function updateProduct(productId, updates) {
  const cleanId = assertRequiredString(productId, 'Product ID');
  if (!updates || typeof updates !== 'object') {
    throw new Error('Update payload is required.');
  }

  const dbUpdates = {};

  if ('name' in updates) dbUpdates.name = assertRequiredString(updates.name, 'Product name');
  if ('description' in updates) {
    dbUpdates.description = assertRequiredString(updates.description, 'Product description');
  }
  if ('category' in updates) {
    dbUpdates.category = assertRequiredString(updates.category, 'Product category');
  }
  if ('price' in updates) dbUpdates.price = assertNonNegativeNumber(updates.price, 'Price');

  const rawMaterialCost = updates.materialCost ?? updates.material_cost;
  if (rawMaterialCost !== undefined) {
    dbUpdates.material_cost = assertNonNegativeNumber(rawMaterialCost, 'Material cost');
  }

  const rawLabourCost = updates.labourCost ?? updates.labour_cost;
  if (rawLabourCost !== undefined) {
    dbUpdates.labour_cost = assertNonNegativeNumber(rawLabourCost, 'Labour cost');
  }

  if ('stock' in updates) {
    dbUpdates.stock = assertNonNegativeInteger(updates.stock, 'Stock');
  }

  const rawImage = updates.image ?? updates.image_url;
  if (rawImage !== undefined) {
    dbUpdates.image_url = String(rawImage).trim() || '/images/product-placeholder.jpg';
  }

  if (Object.keys(dbUpdates).length === 0) {
    throw new Error('No valid product fields provided for update.');
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from('products')
    .update(dbUpdates)
    .eq('product_id', cleanId)
    .select(PRODUCT_SELECT)
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error, `Failed to update product "${cleanId}"`);
  }
  if (!data) {
    throw new Error(`Product "${cleanId}" not found.`);
  }

  return mapArtisanProduct(data);
}

/**
 * Deletes a product by `product_id`.
 * Surfaces a clear error if the product is referenced by existing orders.
 * @param {string} productId
 * @returns {Promise<{ deleted: boolean, id: string }>}
 */
export async function deleteProduct(productId) {
  const cleanId = assertRequiredString(productId, 'Product ID');
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('products')
    .delete()
    .eq('product_id', cleanId)
    .select('product_id')
    .maybeSingle();

  if (error) {
    if (error.code === '23503') {
      throw new Error(
        `Cannot delete product "${cleanId}" because it is referenced by existing orders. Set stock to 0 instead.`
      );
    }
    throw formatSupabaseError(error, `Failed to delete product "${cleanId}"`);
  }
  if (!data) {
    throw new Error(`Product "${cleanId}" not found.`);
  }

  return { deleted: true, id: data.product_id };
}
