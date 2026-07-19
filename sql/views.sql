-- OPTIMIZED VIEW QUERIES FOR LIVE DIRECTQUERY DASHBOARDS
-- DB Engine: PostgreSQL / AWS RDS

-- View 1: Consolidated Sales Performance & Calculated Margins View
CREATE OR REPLACE VIEW view_sales_performance_analysis AS
SELECT 
    o.order_id,
    o.order_date,
    c.name as customer_name,
    c.region as customer_region,
    p.name as product_name,
    p.category as product_category,
    o.quantity,
    o.total_amount as revenue,
    (o.quantity * p.cost) as cost_of_goods_sold,
    (o.total_amount - (o.quantity * p.cost)) as net_profit,
    ROUND(((o.total_amount - (o.quantity * p.cost)) / NULLIF(o.total_amount, 0)) * 100, 2) as profit_margin_pct
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
JOIN products p ON o.product_id = p.product_id
WHERE o.status != 'Returned';

-- View 2: Global Warehouse Inventory Turnover view
CREATE OR REPLACE VIEW view_inventory_warehouse_allocation AS
SELECT 
    p.product_id,
    p.name as product_name,
    p.category as product_category,
    p.stock_level as quantity_on_hand,
    p.reorder_point,
    CASE 
        WHEN p.stock_level = 0 THEN 'OUT OF STOCK'
        WHEN p.stock_level <= p.reorder_point THEN 'REORDER REQUIRED'
        ELSE 'OPTIMAL STOCK'
    END as stock_status
FROM products p;
