-- ============================================================================
-- Craftora — Roots to Reach
-- Phase 2: Supabase PostgreSQL Schema, Constraints, Indexes & Seed Data
-- Reusable / Idempotent Script for Supabase SQL Editor
-- ============================================================================

-- Enable pgcrypto for gen_random_uuid() if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================================
-- 1. TABLES & CONSTRAINTS
-- ============================================================================

-- Artisans Table
CREATE TABLE IF NOT EXISTS public.artisans (
    artisan_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name          TEXT NOT NULL CHECK (char_length(btrim(name)) > 0),
    email         TEXT NOT NULL UNIQUE CHECK (
                      char_length(btrim(email)) > 3
                      AND position('@' IN email) > 1
                  ),
    craft_type    TEXT NOT NULL CHECK (char_length(btrim(craft_type)) > 0),
    location      TEXT NOT NULL CHECK (char_length(btrim(location)) > 0),
    bio           TEXT NOT NULL CHECK (char_length(btrim(bio)) > 0),
    profile_image TEXT DEFAULT '/images/artisan-placeholder.jpg',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Products Table
CREATE TABLE IF NOT EXISTS public.products (
    product_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    artisan_id    UUID NOT NULL REFERENCES public.artisans(artisan_id) ON DELETE CASCADE,
    name          TEXT NOT NULL CHECK (char_length(btrim(name)) > 0),
    description   TEXT NOT NULL CHECK (char_length(btrim(description)) > 0),
    category      TEXT NOT NULL CHECK (char_length(btrim(category)) > 0),
    price         NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    material_cost NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (material_cost >= 0),
    labour_cost   NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (labour_cost >= 0),
    stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_url     TEXT DEFAULT '/images/product-placeholder.jpg',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    order_id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name    TEXT NOT NULL CHECK (char_length(btrim(customer_name)) > 0),
    customer_email   TEXT NOT NULL CHECK (
                         char_length(btrim(customer_email)) > 3
                         AND position('@' IN customer_email) > 1
                     ),
    shipping_address TEXT NOT NULL CHECK (char_length(btrim(shipping_address)) > 0),
    total_amount     NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    status           TEXT NOT NULL DEFAULT 'confirmed' CHECK (
                         status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
                     ),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
    item_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id   UUID NOT NULL REFERENCES public.orders(order_id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(product_id) ON DELETE RESTRICT,
    quantity   INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    CONSTRAINT uq_order_items_order_product UNIQUE (order_id, product_id)
);

-- ============================================================================
-- 2. INDEXES
-- ============================================================================

-- Products indexes (by artisan, category, newest first)
CREATE INDEX IF NOT EXISTS idx_products_artisan_id
    ON public.products (artisan_id);

CREATE INDEX IF NOT EXISTS idx_products_category
    ON public.products (category);

CREATE INDEX IF NOT EXISTS idx_products_created_at
    ON public.products (created_at DESC);

-- Orders indexes (by status, customer email, newest first)
CREATE INDEX IF NOT EXISTS idx_orders_status
    ON public.orders (status);

CREATE INDEX IF NOT EXISTS idx_orders_customer_email
    ON public.orders (customer_email);

CREATE INDEX IF NOT EXISTS idx_orders_created_at
    ON public.orders (created_at DESC);

-- Order items indexes (FK lookups)
CREATE INDEX IF NOT EXISTS idx_order_items_order_id
    ON public.order_items (order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_product_id
    ON public.order_items (product_id);

-- ============================================================================
-- 3. ATOMIC ORDER CREATION & STOCK DECREMENT FUNCTION (FOR PHASE 5 CHECKOUT)
-- ============================================================================
-- Usage from Supabase RPC:
--   SELECT public.place_order(
--     'Customer Name',
--     'customer@example.com',
--     'Shipping Address',
--     '[{"product_id": "...", "quantity": 2}]'::jsonb
--   );

CREATE OR REPLACE FUNCTION public.place_order(
    p_customer_name    TEXT,
    p_customer_email   TEXT,
    p_shipping_address TEXT,
    p_items            JSONB
)
RETURNS UUID
LANGUAGE plpgsql
AS $$
DECLARE
    v_order_id   UUID;
    v_total      NUMERIC(12, 2) := 0;
    v_item       JSONB;
    v_product_id UUID;
    v_qty        INTEGER;
    v_price      NUMERIC(10, 2);
    v_stock      INTEGER;
    v_name       TEXT;
BEGIN
    IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'Order must contain at least one item.';
    END IF;

    -- Create order header first with temporary 0 total; updated after line-item validation
    INSERT INTO public.orders (customer_name, customer_email, shipping_address, total_amount, status)
    VALUES (btrim(p_customer_name), btrim(p_customer_email), btrim(p_shipping_address), 0, 'confirmed')
    RETURNING order_id INTO v_order_id;

    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        v_product_id := (v_item ->> 'product_id')::UUID;
        v_qty        := (v_item ->> 'quantity')::INTEGER;

        IF v_qty IS NULL OR v_qty <= 0 THEN
            RAISE EXCEPTION 'Invalid quantity for product %.', v_product_id;
        END IF;

        -- Lock product row to prevent race-condition overselling
        SELECT name, price, stock
        INTO v_name, v_price, v_stock
        FROM public.products
        WHERE product_id = v_product_id
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'Product % not found.', v_product_id;
        END IF;

        IF v_stock < v_qty THEN
            RAISE EXCEPTION 'Insufficient stock for "%" (available: %, requested: %).', v_name, v_stock, v_qty;
        END IF;

        UPDATE public.products
        SET stock = stock - v_qty
        WHERE product_id = v_product_id;

        INSERT INTO public.order_items (order_id, product_id, quantity, unit_price)
        VALUES (v_order_id, v_product_id, v_qty, v_price);

        v_total := v_total + (v_price * v_qty);
    END LOOP;

    UPDATE public.orders
    SET total_amount = v_total
    WHERE order_id = v_order_id;

    RETURN v_order_id;
END;
$$;

-- ============================================================================
-- 4. LOCAL DEMO PERMISSIONS (NO AUTH SCOPE)
-- ============================================================================
-- Keep RLS disabled for local hackathon execution with anon key (auth is out of scope).
ALTER TABLE public.artisans    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.products    DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders      DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items DISABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.artisans, public.products, public.orders, public.order_items TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.place_order(TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;

-- ============================================================================
-- 5. SEED DATA — 5 ARTISANS & 15 HANDMADE PRODUCTS (VARIED INDIAN CRAFTS)
-- ============================================================================

-- 5.1 Artisans
INSERT INTO public.artisans (
    artisan_id, name, email, craft_type, location, bio, profile_image
)
VALUES
    (
        '11111111-1111-4111-8111-111111111101',
        'Meera Devi',
        'meera.devi@craftora.demo',
        'Pottery',
        'Jaipur, Rajasthan',
        'Third-generation potter crafting breathable terracotta vessels and hand-glazed Jaipur blue pottery using river clay and mineral pigments.',
        '/images/artisan-meera.jpg'
    ),
    (
        '11111111-1111-4111-8111-111111111102',
        'Raghavendra Kulkarni',
        'raghavendra.kulkarni@craftora.demo',
        'Handloom',
        'Bagalkot, Karnataka',
        'Master pit-loom weaver preserving traditional Ilkal borders and geometric Kasuti hand embroidery with unbleached organic cotton.',
        '/images/artisan-raghavendra.jpg'
    ),
    (
        '11111111-1111-4111-8111-111111111103',
        'Ananya Das',
        'ananya.das@craftora.demo',
        'Bamboo & Cane',
        'Guwahati, Assam',
        'Eco-craft artisan splitting and weaving seasoned Assam Jati bamboo and cane into warm home lighting and functional kitchenware.',
        '/images/artisan-ananya.jpg'
    ),
    (
        '11111111-1111-4111-8111-111111111104',
        'Imran Khatri',
        'imran.khatri@craftora.demo',
        'Block Printing',
        'Bhuj, Gujarat',
        'Ajrakh hand-block printer working with hand-carved teak blocks, natural indigo, madder root, and desert-washed cotton textiles.',
        '/images/artisan-imran.jpg'
    ),
    (
        '11111111-1111-4111-8111-111111111105',
        'Lakshmi Narayanan',
        'lakshmi.narayanan@craftora.demo',
        'Woodcraft & Metalcraft',
        'Channapatna, Karnataka',
        'Craftswoman blending lathe-turned Channapatna lacquerware finished with vegetable dyes and lost-wax Dhokra brass accents.',
        '/images/artisan-lakshmi.jpg'
    )
ON CONFLICT (artisan_id) DO NOTHING;

-- 5.2 Products (15 realistic handmade products across 5 categories)
INSERT INTO public.products (
    product_id, artisan_id, name, description, category, price, material_cost, labour_cost, stock, image_url
)
VALUES
    -- Meera Devi (Pottery — Jaipur, Rajasthan)
    (
        '22222222-2222-4222-8222-222222222201',
        '11111111-1111-4111-8111-111111111101',
        'Handmade Terracotta Vase',
        'Wheel-thrown terracotta vase burnished with river stone and kiln-fired for warm earthy texture.',
        'Pottery',
        650.00, 180.00, 270.00, 12,
        '/images/terracotta-vase.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222202',
        '11111111-1111-4111-8111-111111111101',
        'Jaipur Blue Pottery Serving Bowl',
        'Quartz-paste ceramic bowl hand-painted with cobalt floral motifs and lead-free glaze.',
        'Pottery',
        1250.00, 350.00, 520.00, 8,
        '/images/blue-pottery-bowl.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222203',
        '11111111-1111-4111-8111-111111111101',
        'Hand-Painted Kulhad Tea Set (Set of 6)',
        'Set of six unglazed red-clay kulhad cups with delicate white slip geometric brushwork.',
        'Pottery',
        890.00, 220.00, 380.00, 15,
        '/images/kulhad-tea-set.jpg'
    ),

    -- Raghavendra Kulkarni (Handloom — Bagalkot, Karnataka)
    (
        '22222222-2222-4222-8222-222222222204',
        '11111111-1111-4111-8111-111111111102',
        'Handwoven Ilkal Cotton Stole',
        'Breathable pit-loom cotton stole featuring classic Kondi-joined terracotta and mustard temple borders.',
        'Handloom',
        1450.00, 480.00, 620.00, 10,
        '/images/ilkal-stole.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222205',
        '11111111-1111-4111-8111-111111111102',
        'Kasuti Embroidered Cushion Cover',
        'Unbleached handspun cotton cushion cover adorned with counted-thread Kasuti lotus motifs.',
        'Handloom',
        950.00, 260.00, 440.00, 14,
        '/images/kasuti-cushion.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222206',
        '11111111-1111-4111-8111-111111111102',
        'Natural Indigo Handloom Table Runner',
        'Six-foot textured khadi cotton table runner dyed in fermented indigo vats with hand-knotted tassels.',
        'Handloom',
        1150.00, 340.00, 490.00, 7,
        '/images/indigo-table-runner.jpg'
    ),

    -- Ananya Das (Bamboo & Cane — Guwahati, Assam)
    (
        '22222222-2222-4222-8222-222222222207',
        '11111111-1111-4111-8111-111111111103',
        'Woven Assam Bamboo Pendant Lamp',
        'Open-weave dome lampshade crafted from cured Jati bamboo strips that casts warm lattice shadows.',
        'Bamboo & Cane',
        1680.00, 420.00, 780.00, 6,
        '/images/bamboo-pendant-lamp.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222208',
        '11111111-1111-4111-8111-111111111103',
        'Handcrafted Cane Fruit & Bread Basket',
        'Sturdy coiled cane serving basket bound with fine rattan strips for dining tables and counters.',
        'Bamboo & Cane',
        780.00, 210.00, 340.00, 18,
        '/images/cane-basket.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222209',
        '11111111-1111-4111-8111-111111111103',
        'Split-Bamboo Tea Coaster Set (Set of 4)',
        'Hand-plaited natural bamboo coasters finished with food-safe beeswax polish.',
        'Bamboo & Cane',
        420.00, 110.00, 190.00, 25,
        '/images/bamboo-coasters.jpg'
    ),

    -- Imran Khatri (Block Printing — Bhuj, Gujarat)
    (
        '22222222-2222-4222-8222-222222222210',
        '11111111-1111-4111-8111-111111111104',
        'Ajrakh Block-Printed Cotton Dupatta',
        'Double-sided resist-printed modal cotton dupatta dyed in madder red, indigo, and iron black.',
        'Block Printing',
        1850.00, 560.00, 810.00, 9,
        '/images/ajrakh-dupatta.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222211',
        '11111111-1111-4111-8111-111111111104',
        'Natural Dye Ajrakh Wall Tapestry',
        'Hand-stamped geometric star medallion cotton tapestry mounted with a wooden hanging dowel.',
        'Block Printing',
        1320.00, 380.00, 590.00, 5,
        '/images/ajrakh-tapestry.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222212',
        '11111111-1111-4111-8111-111111111104',
        'Block-Printed Organic Cotton Tote Bag',
        'Heavy canvas everyday tote hand-stamped with pomegranate and vine motifs using herbal dyes.',
        'Block Printing',
        590.00, 170.00, 240.00, 20,
        '/images/blockprint-tote.jpg'
    ),

    -- Lakshmi Narayanan (Woodcraft & Metalcraft — Channapatna, Karnataka)
    (
        '22222222-2222-4222-8222-222222222213',
        '11111111-1111-4111-8111-111111111105',
        'Channapatna Lacquered Wooden Spice Box',
        'Hand-turned ivory-wood masala box polished with natural lac and turmeric-terracotta vegetable pigments.',
        'Woodcraft',
        1120.00, 320.00, 480.00, 11,
        '/images/channapatna-spice-box.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222214',
        '11111111-1111-4111-8111-111111111105',
        'Hand-Turned Rosewood Mortar & Pestle',
        'Solid seasoned rosewood mortar and pestle carved for crushing whole spices and fresh herbs.',
        'Woodcraft',
        1540.00, 490.00, 630.00, 4,
        '/images/rosewood-mortar.jpg'
    ),
    (
        '22222222-2222-4222-8222-222222222215',
        '11111111-1111-4111-8111-111111111105',
        'Dhokra Lost-Wax Brass Peacock Figurine',
        'One-of-a-kind hand-coiled beeswax and clay-cast bell metal sculpture celebrating tribal metalwork.',
        'Metalcraft',
        2150.00, 680.00, 920.00, 5,
        '/images/dhokra-peacock.jpg'
    )
ON CONFLICT (product_id) DO NOTHING;

-- 5.3 Sample Demo Orders & Order Items (for dashboard & relationship verification)
INSERT INTO public.orders (
    order_id, customer_name, customer_email, shipping_address, total_amount, status
)
VALUES
    (
        '33333333-3333-4333-8333-333333333301',
        'Aarav Sharma',
        'aarav.sharma@example.com',
        '14 Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
        2080.00,
        'confirmed'
    ),
    (
        '33333333-3333-4333-8333-333333333302',
        'Priya Nair',
        'priya.nair@example.com',
        '22 Marine Drive, Kochi, Kerala 682031',
        1850.00,
        'delivered'
    )
ON CONFLICT (order_id) DO NOTHING;

INSERT INTO public.order_items (
    item_id, order_id, product_id, quantity, unit_price
)
VALUES
    -- Order 1: 2x Handmade Terracotta Vase (650 * 2 = 1300) + 1x Cane Basket (780) = 2080
    (
        '44444444-4444-4444-8444-444444444401',
        '33333333-3333-4333-8333-333333333301',
        '22222222-2222-4222-8222-222222222201',
        2,
        650.00
    ),
    (
        '44444444-4444-4444-8444-444444444402',
        '33333333-3333-4333-8333-333333333301',
        '22222222-2222-4222-8222-222222222208',
        1,
        780.00
    ),
    -- Order 2: 1x Ajrakh Block-Printed Cotton Dupatta (1850) = 1850
    (
        '44444444-4444-4444-8444-444444444403',
        '33333333-3333-4333-8333-333333333302',
        '22222222-2222-4222-8222-222222222210',
        1,
        1850.00
    )
ON CONFLICT (order_id, product_id) DO NOTHING;
