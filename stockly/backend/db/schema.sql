-- Stockly Database Schema
-- Run this file once to set up all tables

-- ===========================================
-- TABLE: users
-- ===========================================
CREATE TABLE IF NOT EXISTS users (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(50) NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    password        TEXT NOT NULL,
    role            VARCHAR(20) CHECK (role IN ('owner','stockmgr','cashier')) DEFAULT 'cashier',
    avatar          TEXT DEFAULT NULL,
    phone           VARCHAR(15) DEFAULT NULL,
    auth_provider   VARCHAR(20) DEFAULT 'local',
    is_active       BOOLEAN DEFAULT TRUE,
    last_login      TIMESTAMP DEFAULT NULL,
    login_count     INTEGER DEFAULT 0,
    reset_token     TEXT DEFAULT NULL,
    reset_expire    TIMESTAMP DEFAULT NULL,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ===========================================
-- TABLE: categories
-- ===========================================
CREATE TABLE IF NOT EXISTS categories (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) UNIQUE NOT NULL,
    description     TEXT,
    icon            VARCHAR(50),
    color_hex       VARCHAR(10),
    created_by      INTEGER REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ===========================================
-- TABLE: suppliers
-- ===========================================
CREATE TABLE IF NOT EXISTS suppliers (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    contact_person  VARCHAR(100),
    email           VARCHAR(100),
    phone           VARCHAR(15),
    address         TEXT,
    gstin           VARCHAR(20),
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ===========================================
-- TABLE: products
-- ===========================================
CREATE TABLE IF NOT EXISTS products (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(150) NOT NULL,
    sku             VARCHAR(50) UNIQUE NOT NULL,
    barcode         VARCHAR(100) UNIQUE,
    category_id     INTEGER REFERENCES categories(id),
    supplier_id     INTEGER REFERENCES suppliers(id),
    unit            VARCHAR(20) CHECK (unit IN ('pcs','kg','g','litre','ml','pack','bag')),
    cost_price      NUMERIC(10,2) NOT NULL,
    sell_price      NUMERIC(10,2) NOT NULL,
    stock           INTEGER DEFAULT 0,
    alert_level     INTEGER DEFAULT 10,
    image           TEXT DEFAULT NULL,
    description     TEXT,
    is_active       BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ===========================================
-- TABLE: sales
-- ===========================================
CREATE TABLE IF NOT EXISTS sales (
    id              SERIAL PRIMARY KEY,
    invoice_no      VARCHAR(20) UNIQUE NOT NULL,
    cashier_id      INTEGER REFERENCES users(id),
    subtotal        NUMERIC(10,2) NOT NULL,
    discount        NUMERIC(10,2) DEFAULT 0,
    total           NUMERIC(10,2) NOT NULL,
    payment_method  VARCHAR(20) CHECK (payment_method IN ('cash','upi','card')),
    status          VARCHAR(20) CHECK (status IN ('paid','pending','returned')) DEFAULT 'paid',
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ===========================================
-- TABLE: sale_items
-- ===========================================
CREATE TABLE IF NOT EXISTS sale_items (
    id              SERIAL PRIMARY KEY,
    sale_id         INTEGER REFERENCES sales(id) ON DELETE CASCADE,
    product_id      INTEGER REFERENCES products(id),
    product_name    VARCHAR(150),
    qty             INTEGER NOT NULL,
    unit_price      NUMERIC(10,2) NOT NULL,
    subtotal        NUMERIC(10,2) NOT NULL
);

-- ===========================================
-- TABLE: purchases
-- ===========================================
CREATE TABLE IF NOT EXISTS purchases (
    id              SERIAL PRIMARY KEY,
    po_number       VARCHAR(20) UNIQUE NOT NULL,
    supplier_id     INTEGER REFERENCES suppliers(id),
    total           NUMERIC(10,2) NOT NULL,
    status          VARCHAR(20) CHECK (status IN ('pending','ordered','received','cancelled')) DEFAULT 'pending',
    received_at     TIMESTAMP DEFAULT NULL,
    notes           TEXT,
    created_by      INTEGER REFERENCES users(id),
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

-- ===========================================
-- TABLE: purchase_items
-- ===========================================
CREATE TABLE IF NOT EXISTS purchase_items (
    id              SERIAL PRIMARY KEY,
    purchase_id     INTEGER REFERENCES purchases(id) ON DELETE CASCADE,
    product_id      INTEGER REFERENCES products(id),
    product_name    VARCHAR(150),
    qty             INTEGER NOT NULL,
    cost_price      NUMERIC(10,2) NOT NULL,
    subtotal        NUMERIC(10,2) NOT NULL
);

-- ===========================================
-- INDEXES
-- ===========================================
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_supplier ON products(supplier_id);
CREATE INDEX IF NOT EXISTS idx_sale_items_sale ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_purchase_items_purchase ON purchase_items(purchase_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_sales_cashier ON sales(cashier_id);
CREATE INDEX IF NOT EXISTS idx_purchases_supplier ON purchases(supplier_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
