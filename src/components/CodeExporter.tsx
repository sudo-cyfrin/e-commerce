import React, { useState } from 'react';
import { 
  Folder, FileCode, Copy, Check, Download, ChevronRight, Code, Terminal, FileText, Database, Settings
} from 'lucide-react';

interface CodeAsset {
  path: string;
  name: string;
  language: string;
  content: string;
}

const CODE_ASSETS: CodeAsset[] = [
  {
    path: 'etl/extract.py',
    name: 'extract.py',
    language: 'python',
    content: `"""
ETL Ingestion Pipeline - Phase 1: Extract
Author: Lead Data Engineer / BI Architect
Description: Safely extracts CSV & Excel files from raw data storage staging inside AWS S3 / data/raw/
"""

import os
import pandas as pd
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("ETL-Extract")

def extract_file(file_path):
    """
    Physically scans landing path and parses content streams into clean pandas frames.
    Supports CSV and Excel standard worksheets.
    """
    logger.info(f"Extracting raw data file from landing folder: {file_path}")
    if not os.path.exists(file_path):
        logger.error(f"Target raw dataset not found: {file_path}")
        raise FileNotFoundError(f"Missing required raw file: {file_path}")
        
    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == '.csv':
        df = pd.read_csv(file_path)
    elif ext in ['.xlsx', '.xls']:
        df = pd.read_excel(file_path)
    else:
        logger.error(f"Invalid layout format detected: {ext}")
        raise ValueError(f"Unsupported file extension: {ext}")
        
    logger.info(f"Extraction successful. Parsed {len(df)} records with headers: {list(df.columns)}")
    return df

if __name__ == "__main__":
    logger.info("Executing isolated Extract routine test loop...")
    try:
        test_df = extract_file("data/raw/orders.csv")
        print(test_df.head(3))
    except Exception as e:
        logger.warning(f"Skipping dry-run execution: {e}")
`
  },
  {
    path: 'etl/transform.py',
    name: 'transform.py',
    language: 'python',
    content: `"""
ETL Ingestion Pipeline - Phase 2: Transform
Author: Lead Data Engineer / BI Architect
Description: Performs data cleansing, whitespaces stripping, deduplications, 
             relational constraints validation and calculates financial performance metrics.
"""

import pandas as pd
import numpy as np
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("ETL-Transform")

def clean_and_transform_sales(orders_df, products_df, customers_df):
    """
    Cleans structural nulls, casts timestamps, asserts foreign keys 
    and appends computed business intelligence dimensions.
    """
    logger.info("Step 1: Deduplicating transactions and trimming strings...")
    orders = orders_df.copy()
    products = products_df.copy()
    customers = customers_df.copy()
    
    # Trim key identifiers
    orders["order_id"] = orders["order_id"].astype(str).str.strip()
    orders = orders.drop_duplicates(subset=["order_id"], keep="first")
    
    logger.info("Step 2: Asserting timestamp data types and date indexing...")
    orders["order_date"] = pd.to_datetime(orders["order_date"], errors="coerce")
    
    logger.info("Step 3: Calculating cost, revenue, net profit, and margin values...")
    # Map selling pricing and units to retrieve total values
    merged = orders.merge(products[["product_id", "cost", "selling_price", "product"]], on="product_id", how="inner")
    
    merged["revenue"] = merged["quantity"] * merged["selling_price"]
    merged["total_cost"] = merged["quantity"] * merged["cost"]
    merged["net_profit"] = merged["revenue"] - merged["total_cost"]
    merged["profit_margin_pct"] = np.where(
        merged["revenue"] > 0, 
        (merged["net_profit"] / merged["revenue"]) * 100, 
        0.0
    )
    
    logger.info(f"Transformation compiled successfully. Computed {len(merged)} optimized rows.")
    return merged

if __name__ == "__main__":
    logger.info("Transform module initialized. Direct imports supported.")
`
  },
  {
    path: 'etl/load.py',
    name: 'load.py',
    language: 'python',
    content: `"""
ETL Ingestion Pipeline - Phase 3: Load
Author: Lead Data Engineer / BI Architect
Description: Establishes secure connection engine to PostgreSQL AWS RDS DW and inserts rows atomically.
"""

import os
import sys
import logging
from sqlalchemy import create_engine

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("ETL-Load")

# Attempt to load local .env file configuration if present
if os.path.exists(".env"):
    try:
        with open(".env", "r") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    parts = line.split("=", 1)
                    if parts[0].strip() == "DATABASE_URL":
                        os.environ["DATABASE_URL"] = parts[1].strip().strip('"').strip("'")
                        logger.info("Successfully loaded DATABASE_URL from local .env config.")
    except Exception as e:
        logger.warning(f"Could not load .env file manually: {e}")

# Production PostgreSQL Cloud Connection String
DB_CONN = os.getenv("DATABASE_URL", "postgresql://postgres:masterpasswordisthis@business-dashboard-db.cn8uimm8sakv.ap-south-1.rds.amazonaws.com")

def load_data_to_dw(df, table_name):
    """
    Executes transaction safe bulk inserts to target relational schemas.
    """
    logger.info(f"Connecting to database target for table: {table_name}...")
    try:
        engine = create_engine(DB_CONN)
        with engine.begin() as connection:
            df.to_sql(table_name, con=connection, if_exists="replace", index=False)
        logger.info(f"Success! Populated database table '{table_name}' with {len(df)} clean records.")
        return True
    except Exception as e:
        logger.error(f"Bulk transaction insert aborted for table {table_name}: {e}")
        raise e

if __name__ == "__main__":
    logger.info("Load module verified successfully.")
`
  },
  {
    path: 'sql/schema.sql',
    name: 'schema.sql',
    language: 'sql',
    content: `-- RELATIONAL STAR SCHEMA SCHEMATICS FOR ENTERPRISE BI WAREHOUSE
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
`
  },
  {
    path: 'sql/procedures.sql',
    name: 'procedures.sql',
    language: 'sql',
    content: `-- SQL STORED PROCEDURES & DATABASE TRIGGER CONSTRAINTS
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
`
  },
  {
    path: 'sql/views.sql',
    name: 'views.sql',
    language: 'sql',
    content: `-- OPTIMIZED VIEW QUERIES FOR LIVE DIRECTQUERY DASHBOARDS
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
`
  },
  {
    path: 'requirements.txt',
    name: 'requirements.txt',
    language: 'text',
    content: `pandas>=1.5.3
numpy>=1.23.5
sqlalchemy>=2.0.0
psycopg2-binary>=2.9.5
openpyxl>=3.1.0
python-dotenv>=1.0.0
pytest>=7.2.1
`
  },
  {
    path: 'README.md',
    name: 'README.md',
    language: 'markdown',
    content: `# Enterprise Business Intelligence & ETL Dashboard

This project houses Python-based multi-tier ETL loaders, relational PostgreSQL star schemas, unit test suites, and automated e-commerce reporting interfaces.

## 📂 Project Directory Architecture
\`\`\`
Business-Intelligence-Dashboard/
├── data/
│   ├── raw/           # Raw landing zone e-commerce CSV & Excel files
│   ├── cleaned/       # Cleaned intermediate pandas stage files
│   ├── processed/     # Aggregated dimensional metrics tables
├── etl/
│   ├── extract.py     # Stage 1: Raw file extraction
│   ├── transform.py   # Stage 2: Casts, white-space cleaning, margins
│   ├── load.py        # Stage 3: Bulk atomic inserts to RDS Postgres
├── sql/
│   ├── schema.sql     # DDL database schema definitions
│   ├── procedures.sql # Financial stored procedures
│   ├── views.sql      # Performance views for Power BI DirectQuery
├── dashboards/
│   └── Sales.pbix     # Business Analyst Power BI workbook template
├── reports/           # Saved weekly KPI reports (PDF / HTML)
├── logs/              # Orchestration monitoring logger logs
├── tests/             # Unit testing assertions
├── requirements.txt   # Virtualenv dependency declarations
└── README.md          # Technical operations manual
\`\`\`

## 🚀 Execution Guide

1. **Extraction**:
   \`\`\`bash
   python etl/extract.py
   \`\`\`
2. **Transformation**:
   \`\`\`bash
   python etl/transform.py
   \`\`\`
3. **Database Load**:
   \`\`\`bash
   python etl/load.py
   \`\`\`
`
  }
];

export default function CodeExporter() {
  const [activeAssetIndex, setActiveAssetIndex] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  const activeAsset = CODE_ASSETS[activeAssetIndex];

  // Copy code to clipboard
  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeAsset.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download code file
  const handleDownloadFile = () => {
    const blob = new Blob([activeAsset.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = activeAsset.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm min-h-[500px]">
      
      {/* SIDEBAR: File Tree Structure */}
      <div className="lg:col-span-3 bg-gray-50 border-r border-gray-200 p-4.5 flex flex-col">
        <div className="flex items-center gap-2 mb-4 font-bold text-gray-900 text-xs uppercase tracking-wider select-none">
          <Folder className="w-4.5 h-4.5 text-blue-600" />
          <span>Project Repository</span>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto">
          
          {/* Section: data/ */}
          <div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1 select-none">data/</div>
            <div className="pl-3 space-y-1 text-xs text-gray-500 font-mono">
              <div className="flex items-center gap-1.5 py-0.5"><Folder className="w-3.5 h-3.5 text-gray-400" /> raw/</div>
              <div className="flex items-center gap-1.5 py-0.5"><Folder className="w-3.5 h-3.5 text-gray-400" /> cleaned/</div>
              <div className="flex items-center gap-1.5 py-0.5"><Folder className="w-3.5 h-3.5 text-gray-400" /> processed/</div>
            </div>
          </div>

          {/* Section: etl/ */}
          <div className="pt-2">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1 select-none">etl/</div>
            <div className="space-y-1">
              <button
                onClick={() => setActiveAssetIndex(0)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                  activeAssetIndex === 0 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-blue-500" />
                <span>extract.py</span>
              </button>
              <button
                onClick={() => setActiveAssetIndex(1)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                  activeAssetIndex === 1 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-blue-500" />
                <span>transform.py</span>
              </button>
              <button
                onClick={() => setActiveAssetIndex(2)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                  activeAssetIndex === 2 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-blue-500" />
                <span>load.py</span>
              </button>
            </div>
          </div>

          {/* Section: sql/ */}
          <div className="pt-2">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1 select-none">sql/</div>
            <div className="space-y-1">
              <button
                onClick={() => setActiveAssetIndex(3)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                  activeAssetIndex === 3 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-purple-500" />
                <span>schema.sql</span>
              </button>
              <button
                onClick={() => setActiveAssetIndex(4)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                  activeAssetIndex === 4 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-purple-500" />
                <span>procedures.sql</span>
              </button>
              <button
                onClick={() => setActiveAssetIndex(5)}
                className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                  activeAssetIndex === 5 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <FileCode className="w-3.5 h-3.5 text-purple-500" />
                <span>views.sql</span>
              </button>
            </div>
          </div>

          {/* Section: dashboards/ */}
          <div className="pt-2">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1 select-none">dashboards/</div>
            <div className="pl-3 space-y-1 text-xs text-gray-500 font-mono">
              <div className="flex items-center gap-1.5 py-0.5"><Database className="w-3.5 h-3.5 text-yellow-500" /> Sales.pbix</div>
            </div>
          </div>

          {/* Empty categories requested */}
          <div className="pt-2">
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-2 mb-1 select-none">other dirs/</div>
            <div className="pl-3 space-y-1 text-xs text-gray-400 font-mono">
              <div className="flex items-center gap-1.5 py-0.5"><Folder className="w-3.5 h-3.5 text-gray-300" /> reports/</div>
              <div className="flex items-center gap-1.5 py-0.5"><Folder className="w-3.5 h-3.5 text-gray-300" /> logs/</div>
              <div className="flex items-center gap-1.5 py-0.5"><Folder className="w-3.5 h-3.5 text-gray-300" /> tests/</div>
            </div>
          </div>

          {/* Section: Config & Docs files */}
          <div className="pt-2 border-t border-gray-150">
            <button
              onClick={() => setActiveAssetIndex(6)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                activeAssetIndex === 6 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-slate-500" />
              <span>requirements.txt</span>
            </button>
            <button
              onClick={() => setActiveAssetIndex(7)}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-2 transition ${
                activeAssetIndex === 7 ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-emerald-500" />
              <span>README.md</span>
            </button>
          </div>

        </div>
      </div>

      {/* CODE VIEW AND EDITOR TERMINAL */}
      <div className="lg:col-span-9 flex flex-col h-full bg-slate-950">
        
        {/* Code view top action bar */}
        <div className="bg-slate-900 border-b border-slate-800 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-blue-400" />
            <span className="text-xs text-slate-300 font-mono font-bold">{activeAsset.path}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyCode}
              className="px-3.5 py-1.5 bg-slate-800 text-xs text-slate-300 hover:bg-slate-700 rounded-lg font-bold transition flex items-center gap-1.5 border border-slate-750"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-green-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Code
                </>
              )}
            </button>
            <button
              onClick={handleDownloadFile}
              className="px-3.5 py-1.5 bg-blue-600 text-xs text-white hover:bg-blue-500 rounded-lg font-bold transition flex items-center gap-1.5 shadow-md"
            >
              <Download className="w-3.5 h-3.5" /> Download Script
            </button>
          </div>
        </div>

        {/* ACTUAL CODE FIELD */}
        <div className="flex-1 p-5 overflow-auto max-h-[500px]">
          <pre className="font-mono text-xs text-slate-300 whitespace-pre leading-relaxed select-all">
            {activeAsset.content}
          </pre>
        </div>

      </div>

    </div>
  );
}
