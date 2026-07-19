-- SQL STORED PROCEDURES & DATABASE TRIGGER CONSTRAINTS
-- DB Engine: PostgreSQL / AWS RDS

-- Procedure 1: Automated Low-Stock Alert System
CREATE OR REPLACE PROCEDURE proc_compile_inventory_alerts()
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO stock_alerts (log_timestamp, product_id, current_stock, reorder_level, severity)
    SELECT 
        CURRENT_TIMESTAMP,
        product_id,
        stock_level,
        reorder_point,
        CASE 
            WHEN stock_level = 0 THEN 'CRITICAL'
            ELSE 'WARNING'
        END
    FROM products
    WHERE stock_level <= reorder_point;
    
    COMMIT;
END;
$$;

-- Procedure 2: End-Of-Day Financial Metric Compilations
CREATE OR REPLACE PROCEDURE proc_compile_eod_financial_summaries(target_date DATE)
LANGUAGE plpgsql
AS $$
BEGIN
    INSERT INTO daily_financial_reports (report_date, revenue, coGs, gross_profit)
    SELECT 
        target_date,
        SUM(o.total_amount) as revenue,
        SUM(o.quantity * p.cost) as coGs,
        SUM(o.total_amount - (o.quantity * p.cost)) as gross_profit
    FROM orders o
    JOIN products p ON o.product_id = p.product_id
    WHERE o.order_date = target_date
    ON CONFLICT (report_date) 
    DO UPDATE SET 
        revenue = EXCLUDED.revenue,
        coGs = EXCLUDED.coGs,
        gross_profit = EXCLUDED.gross_profit;
        
    COMMIT;
END;
$$;
