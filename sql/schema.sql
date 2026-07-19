-- RELATIONAL STAR SCHEMA SCHEMATICS FOR ENTERPRISE BI WAREHOUSE
-- DB Engine: PostgreSQL / AWS RDS / Azure SQL

-- 1. Suppliers Dimension
CREATE TABLE IF NOT EXISTS suppliers (
    supplier_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact VARCHAR(255),
    rating DECIMAL(2,1) CHECK (rating >= 1.0 AND rating <= 5.0),
    country VARCHAR(100)
);

-- 2. Customers Dimension
CREATE TABLE IF NOT EXISTS customers (
    customer_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE,
    region VARCHAR(100),
    signup_date DATE NOT NULL,
    tier VARCHAR(50) CHECK (tier IN ('Bronze', 'Silver', 'Gold', 'Platinum'))
);

-- 3. Products Dimension
CREATE TABLE IF NOT EXISTS products (
    product_id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10,2) CHECK (price >= 0),
    cost DECIMAL(10,2) CHECK (cost >= 0),
    stock_level INT CHECK (stock_level >= 0),
    reorder_point INT DEFAULT 50,
    supplier_id VARCHAR(50) REFERENCES suppliers(supplier_id) ON DELETE SET NULL
);

-- 4. Orders Fact Table
CREATE TABLE IF NOT EXISTS orders (
    order_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) REFERENCES customers(customer_id) ON DELETE CASCADE,
    product_id VARCHAR(50) REFERENCES products(product_id) ON DELETE CASCADE,
    order_date DATE NOT NULL,
    quantity INT CHECK (quantity > 0),
    total_amount DECIMAL(12,2) CHECK (total_amount >= 0),
    payment_method VARCHAR(100),
    status VARCHAR(50) CHECK (status IN ('Completed', 'Shipped', 'Pending', 'Returned')),
    shipping_cost DECIMAL(8,2) DEFAULT 0
);
