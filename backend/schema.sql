-- Products table for the prototype
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast newest-first browsing
CREATE INDEX IF NOT EXISTS idx_products_updated_id
ON products (updated_at DESC, id DESC);

-- Fast category filter + newest-first browsing
CREATE INDEX IF NOT EXISTS idx_products_category_updated_id
ON products (category, updated_at DESC, id DESC);
