import React, { useState } from 'react';
import { 
  Compass, Cpu, Database, Server, Settings, ShieldCheck, Zap, Layers,
  ChevronRight, Circle, Play, CheckCircle, ExternalLink, ListChecks,
  FileSpreadsheet, FileText, Check, Copy, Terminal, HelpCircle, ArrowRight,
  BarChart3, PieChart, TrendingUp, RefreshCw, Sliders, PlayCircle, Eye, Link2
} from 'lucide-react';

type DocTab = 'architecture' | 'extract' | 'transform' | 'load' | 'erd' | 'setup' | 'optimization' | 'powerbi' | 'security';

interface DataSource {
  id: string;
  filename: string;
  type: 'csv' | 'xlsx';
  department: string;
  purpose: string;
  headers: string[];
  rows: Record<string, string | number>[];
  info: string[];
  describe: Record<string, string>[];
}

export default function ProjectDocs() {
  const [activeTab, setActiveTab] = useState<DocTab>('architecture');
  const [activeSourceId, setActiveSourceId] = useState<string>('orders');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [inspectMode, setInspectMode] = useState<'head' | 'info' | 'describe'>('head');
  const [selectedTransformStep, setSelectedTransformStep] = useState<string>('2.1');
  const [viewDataType, setViewDataType] = useState<'raw' | 'cleaned'>('raw');
  
  // Step 3 States
  const [selectedLoadStep, setSelectedLoadStep] = useState<string>('3.1');
  const [selectedLoadTable, setSelectedLoadTable] = useState<string>('customers');
  const [dbConnectionStatus, setDbConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [activeEtlSimulation, setActiveEtlSimulation] = useState<boolean>(false);
  const [simulationLog, setSimulationLog] = useState<string[]>([]);
  const [integrityCheckRun, setIntegrityCheckRun] = useState<boolean>(false);
  const [integrityCheckResult, setIntegrityCheckResult] = useState<string | null>(null);

  // Step 4 (SQL Analysis & Optimization) States
  const [selectedOptimizationStep, setSelectedOptimizationStep] = useState<string>('4.1');
  const [activeQuerySimulation, setActiveQuerySimulation] = useState<boolean>(false);
  const [querySimulationLog, setQuerySimulationLog] = useState<string[]>([]);
  const [querySimulationRun, setQuerySimulationRun] = useState<boolean>(false);

  // Step 5 (Power BI Dashboard) States
  const [selectedPowerBiStep, setSelectedPowerBiStep] = useState<string>('5.1');
  const [activeDaxSimulation, setActiveDaxSimulation] = useState<boolean>(false);
  const [daxSimulationLog, setDaxSimulationLog] = useState<string[]>([]);
  const [daxSimulationRun, setDaxSimulationRun] = useState<boolean>(false);
  const [selectedDaxMeasure, setSelectedDaxMeasure] = useState<string>('Total Revenue');
  
  // Power BI connection & relationship states
  const [pbiConnectionState, setPbiConnectionState] = useState<'idle' | 'checking' | 'connected'>('idle');
  const [pbiConnectionLog, setPbiConnectionLog] = useState<string[]>([]);
  const [pbiRelationshipVerified, setPbiRelationshipVerified] = useState<boolean>(false);

  const normalizedTables = {
    customers: {
      name: 'Customers',
      desc: 'Stores unique, normalized customer accounts with demographic regions and signup tiers.',
      columns: [
        { name: 'Customer_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY' },
        { name: 'Name', type: 'VARCHAR(255)', constraint: 'NOT NULL' },
        { name: 'Email', type: 'VARCHAR(255)', constraint: 'UNIQUE' },
        { name: 'Region', type: 'VARCHAR(100)', constraint: 'DEFAULT \'Unknown\'' },
        { name: 'Signup_Date', type: 'DATE', constraint: 'NOT NULL' },
        { name: 'Tier', type: 'VARCHAR(50)', constraint: 'CHECK(Tier IN (\'Bronze\', \'Silver\', \'Gold\', \'Platinum\'))' }
      ],
      sample: [
        { Customer_ID: 'C001', Name: 'Rahul Sen', Email: 'rahul.sen@example.com', Region: 'North', Signup_Date: '2026-01-10', Tier: 'Gold' },
        { Customer_ID: 'C002', Name: 'Anjali Nair', Email: 'anjali.n@example.com', Region: 'South', Signup_Date: '2026-03-15', Tier: 'Platinum' },
        { Customer_ID: 'C003', Name: 'Vikram Singh', Email: 'vsingh@example.com', Region: 'West', Signup_Date: '2026-05-20', Tier: 'Silver' }
      ]
    },
    products: {
      name: 'Products',
      desc: 'Contains item catalog details, manufacturing cost pricing, and wholesale suppliers mappings.',
      columns: [
        { name: 'Product_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY' },
        { name: 'Name', type: 'VARCHAR(255)', constraint: 'NOT NULL' },
        { name: 'Category', type: 'VARCHAR(100)', constraint: 'NOT NULL' },
        { name: 'Price', type: 'DECIMAL(10,2)', constraint: 'CHECK(Price >= 0)' },
        { name: 'Cost', type: 'DECIMAL(10,2)', constraint: 'CHECK(Cost >= 0)' },
        { name: 'Stock_Level', type: 'INT', constraint: 'CHECK(Stock_Level >= 0)' },
        { name: 'Reorder_Point', type: 'INT', constraint: 'DEFAULT 50' },
        { name: 'Supplier_ID', type: 'VARCHAR(50)', constraint: 'REFERENCES Suppliers(Supplier_ID)' }
      ],
      sample: [
        { Product_ID: 'P001', Name: 'Quantum Laptop', Category: 'Electronics', Price: 50000.00, Cost: 38000.00, Stock_Level: 120, Reorder_Point: 30 },
        { Product_ID: 'P002', Name: 'Ergonomic Keyboard', Category: 'Accessories', Price: 1200.00, Cost: 750.00, Stock_Level: 25, Reorder_Point: 40 },
        { Product_ID: 'P003', Name: 'Wireless Laser Mouse', Category: 'Accessories', Price: 900.00, Cost: 550.00, Stock_Level: 80, Reorder_Point: 25 }
      ]
    },
    orders: {
      name: 'Orders',
      desc: 'The central transactional Fact Table. References Customers and Products dimensions.',
      columns: [
        { name: 'Order_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY' },
        { name: 'Customer_ID', type: 'VARCHAR(50)', constraint: 'REFERENCES Customers(Customer_ID) ON DELETE CASCADE' },
        { name: 'Product_ID', type: 'VARCHAR(50)', constraint: 'REFERENCES Products(Product_ID) ON DELETE CASCADE' },
        { name: 'Order_Date', type: 'DATE', constraint: 'NOT NULL' },
        { name: 'Quantity', type: 'INT', constraint: 'CHECK(Quantity > 0)' },
        { name: 'Total_Amount', type: 'DECIMAL(12,2)', constraint: 'CHECK(Total_Amount >= 0)' },
        { name: 'Payment_Method', type: 'VARCHAR(100)', constraint: '' },
        { name: 'Status', type: 'VARCHAR(50)', constraint: 'CHECK(Status IN (\'Completed\', \'Shipped\', \'Pending\', \'Returned\'))' },
        { name: 'Shipping_Cost', type: 'DECIMAL(8,2)', constraint: 'DEFAULT 0' }
      ],
      sample: [
        { Order_ID: '1001', Customer_ID: 'C001', Product_ID: 'P001', Order_Date: '2026-07-01', Quantity: 2, Total_Amount: 100000.00, Payment_Method: 'Credit Card', Status: 'Completed' },
        { Order_ID: '1002', Customer_ID: 'C001', Product_ID: 'P003', Order_Date: '2026-07-01', Quantity: 1, Total_Amount: 900.00, Payment_Method: 'UPI', Status: 'Completed' },
        { Order_ID: '1003', Customer_ID: 'C002', Product_ID: 'P002', Order_Date: '2026-07-02', Quantity: 5, Total_Amount: 6000.00, Payment_Method: 'NetBanking', Status: 'Shipped' }
      ]
    },
    inventory: {
      name: 'Inventory',
      desc: 'Tracks stock items and reorder points relative to real-time physical warehouse channels.',
      columns: [
        { name: 'Product_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY REFERENCES Products(Product_ID)' },
        { name: 'Stock', type: 'INT', constraint: 'CHECK(Stock >= 0)' },
        { name: 'Warehouse', type: 'VARCHAR(100)', constraint: 'NOT NULL' }
      ],
      sample: [
        { Product_ID: 'P001', Stock: 120, Warehouse: 'Mumbai-South DW' },
        { Product_ID: 'P002', Stock: 25, Warehouse: 'Bengaluru-East DW' },
        { Product_ID: 'P003', Stock: 80, Warehouse: 'Mumbai-South DW' }
      ]
    },
    payments: {
      name: 'Payments',
      desc: 'Tracks transactional clearing status and digital channel payment processors logs.',
      columns: [
        { name: 'Payment_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY' },
        { name: 'Order_ID', type: 'VARCHAR(50)', constraint: 'REFERENCES Orders(Order_ID) ON DELETE CASCADE' },
        { name: 'Status', type: 'VARCHAR(50)', constraint: 'CHECK(Status IN (\'Success\', \'Pending\', \'Failed\'))' },
        { name: 'Method', type: 'VARCHAR(100)', constraint: 'NOT NULL' }
      ],
      sample: [
        { Payment_ID: 'PAY-8012', Order_ID: '1001', Status: 'Success', Method: 'Credit Card' },
        { Payment_ID: 'PAY-8013', Order_ID: '1002', Status: 'Success', Method: 'UPI' },
        { Payment_ID: 'PAY-8014', Order_ID: '1003', Status: 'Pending', Method: 'NetBanking' }
      ]
    },
    marketing: {
      name: 'Marketing Campaigns',
      desc: 'Evaluates seasonal promotions, user conversion clickthroughs, and customer acquisitions cost.',
      columns: [
        { name: 'Campaign_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY' },
        { name: 'Name', type: 'VARCHAR(255)', constraint: 'NOT NULL' },
        { name: 'Budget', type: 'DECIMAL(10,2)', constraint: 'CHECK(Budget >= 0)' },
        { name: 'Platform', type: 'VARCHAR(100)', constraint: 'NOT NULL' }
      ],
      sample: [
        { Campaign_ID: 'M-01', Name: 'Monsoon Prime Sales', Budget: 50000.00, Platform: 'Google Ads' },
        { Campaign_ID: 'M-02', Name: 'Tech Fest Discount', Budget: 35000.00, Platform: 'LinkedIn Ads' }
      ]
    },
    returns: {
      name: 'Returns Logistics',
      desc: 'Logs items returned by customers, refund verification states, and defective classification diagnostics.',
      columns: [
        { name: 'Return_ID', type: 'VARCHAR(50)', constraint: 'PRIMARY KEY' },
        { name: 'Order_ID', type: 'VARCHAR(50)', constraint: 'REFERENCES Orders(Order_ID) ON DELETE CASCADE' },
        { name: 'Return_Date', type: 'DATE', constraint: 'NOT NULL' },
        { name: 'Reason', type: 'VARCHAR(255)', constraint: 'NOT NULL' }
      ],
      sample: [
        { Return_ID: 'RET-309', Order_ID: '1004', Return_Date: '2026-07-03', Reason: 'Defective Keyboard unit received' }
      ]
    }
  };

  const loadSteps = [
    {
      id: '3.1',
      title: '3.1 Connect to PostgreSQL',
      desc: 'Establish database connections with SQLAlchemy. SQLAlchemy handles connection pooling, dialects configuration, and connection recycling efficiently.',
      code: `from sqlalchemy import create_engine\nimport os\n\n# Configure DB string from env secure configuration\nDB_URL = os.getenv("DATABASE_URL", "postgresql://admin:password@localhost:5432/business_dashboard")\nengine = create_engine(DB_URL, pool_size=10, max_overflow=20)`
    },
    {
      id: '3.2',
      title: '3.2 Define Star Schema Tables',
      desc: 'Rather than maintaining one giant monolithic spreadsheet, normalize raw fields across distinct dimensional records (Customers, Products, Inventory) and central transaction Fact Tables.',
      code: `"""\nSQL Relational Schema Diagram Map:\nCustomers (1) ----< (*) Orders\nProducts (1)  ----< (*) Orders\nProducts (1)  ----| (1) Inventory\nOrders (1)    ----| (1) Payments\n"""`
    },
    {
      id: '3.3',
      title: '3.3 Compile SQL Schemas',
      desc: 'Run DDL definitions to construct relational schemas with proper keys, data types, and check constraints.',
      code: `CREATE TABLE Customers(\n    Customer_ID VARCHAR(20) PRIMARY KEY,\n    Name VARCHAR(100) NOT NULL,\n    City VARCHAR(50),\n    State VARCHAR(50)\n);\n\nCREATE TABLE Orders(\n    Order_ID INT PRIMARY KEY,\n    Customer_ID VARCHAR(20) REFERENCES Customers(Customer_ID),\n    Product_ID VARCHAR(20),\n    Quantity INT CHECK (Quantity > 0),\n    Revenue DECIMAL,\n    Order_Date DATE\n);`
    },
    {
      id: '3.4',
      title: '3.4 Bulk Loading Using Python',
      desc: 'Execute bulk insertions directly into database tables using pandas .to_sql() with SQLAlchemy.',
      code: `import pandas as pd\n\n# Load cleaned records\ncustomers_df = pd.read_csv("data/cleaned/customers_clean.csv")\n\n# Direct bulk insert transaction\ncustomers_df.to_sql(\n    "customers",\n    con=engine,\n    if_exists="append",\n    index=False\n)`
    },
    {
      id: '3.5',
      title: '3.5 Verify Database Counts',
      desc: 'Validate that the database record volume matches the cleaned data files.',
      code: `SELECT COUNT(*) FROM Customers; -- Expected: 50,000 rows\nSELECT COUNT(*) FROM Orders;    -- Expected: 100,000 rows`
    },
    {
      id: '3.6',
      title: '3.6 Check Relational Integrity',
      desc: 'Verify that there are no orphaned orders referencing invalid customer entries.',
      code: `SELECT *\nFROM Orders\nWHERE Customer_ID NOT IN (\n    SELECT Customer_ID FROM Customers\n); -- Expected: 0 rows`
    },
    {
      id: '3.7',
      title: '3.7 Handle Referential Errors',
      desc: 'If an incoming order references an invalid product/customer, intercept it to prevent integrity crashes.',
      code: `try:\n    # Load into SQL\n    orders_df.to_sql("orders", engine, if_exists="append")\nexcept IntegrityError as e:\n    logger.warning(f"Referential integrity failure: {e}")\n    # Divert corrupt records to failure logs...`
    },
    {
      id: '3.8',
      title: '3.8 Maintain Transaction Safety',
      desc: 'Wrap loading processes inside transactions. Ensure if any load operation fails, the database triggers a rollback.',
      code: `from sqlalchemy.orm import sessionmaker\n\nSession = sessionmaker(bind=engine)\nsession = Session()\ntry:\n    # Perform updates atomically\n    session.execute(text("INSERT INTO orders..."))\n    session.commit() # Atomic success\nexcept Exception as e:\n    session.rollback() # Safely return database to original state\n    raise e`
    },
    {
      id: '3.9',
      title: '3.9 Comprehensive ETL Logging',
      desc: 'Create runtime metrics reports of load volumes, failure counts, and execution duration.',
      code: `[ETL RUN SUCCESS]\nDate: 2026-07-18 02:58:00\n- Customers Loaded: 50,000\n- Products Loaded: 10,000\n- Orders Loaded: 100,000\n- Total Errors: 0\n- Ingestion Duration: 48 seconds`
    },
    {
      id: '3.10',
      title: '3.10 SQL Query Optimization',
      desc: 'Verify the database is ready for analytics queries. Power BI connects via DirectQuery for lightning fast analytical dashboards.',
      code: `-- Fetch Monthly Gross Revenue trends\nSELECT \n    DATE_TRUNC('month', Order_Date) AS Month,\n    SUM(Revenue) AS Total_Revenue\nFROM Orders\nGROUP BY Month\nORDER BY Month;`
    }
  ];

  const triggerDbConnectionSimulation = () => {
    setDbConnectionStatus('connecting');
    setTimeout(() => {
      setDbConnectionStatus('connected');
    }, 1200);
  };

  const runEtlLoadSimulation = () => {
    if (dbConnectionStatus !== 'connected') {
      triggerDbConnectionSimulation();
    }
    setActiveEtlSimulation(true);
    setSimulationLog([]);
    
    const messages = [
      "Starting load phase pipeline worker...",
      "Connecting to AWS RDS Postgres database...",
      "Established secure database connection. Connection Pool initialized (size=10).",
      "Asserting relational schema exists... Table checks: [customers, products, orders, inventory, payments, marketing, returns]",
      "Step 1: Commencing bulk load for 'customers' table...",
      "-> Successfully appended 50,000 rows to 'customers' (took 4.2s).",
      "Step 2: Commencing bulk load for 'products' table...",
      "-> Successfully appended 10,000 rows to 'products' (took 1.8s).",
      "Step 3: Commencing bulk load for 'orders' fact table...",
      "-> Successfully appended 100,000 rows to 'orders' (took 12.4s).",
      "Step 4: Loading inventory and payments logs...",
      "Checking relational constraint integrity checks...",
      "✓ 0 orphaned orders detected. All customer foreign keys validated.",
      "✓ 0 inventory stock mismatch discrepancies resolved.",
      "Atomic transactional commit requested...",
      "Database commit transaction success! Committing to RDS.",
      "✓ ETL Pipeline LOAD Success. 160,000 records synced in 21.3s."
    ];

    messages.forEach((msg, idx) => {
      setTimeout(() => {
        setSimulationLog(prev => [...prev, msg]);
        if (idx === messages.length - 1) {
          setActiveEtlSimulation(false);
        }
      }, (idx + 1) * 350);
    });
  };

  const runIntegrityCheckSimulation = () => {
    setIntegrityCheckRun(true);
    setIntegrityCheckResult("Checking database constraints...");
    setTimeout(() => {
      setIntegrityCheckResult(
        "✓ Clean Pass! All Orders mapped to validated Customers. Foreign Key Constraint violations: 0. Mismapped tables: 0."
      );
    }, 800);
  };

  const rawOrdersSample = [
    { id: '1001', customer: 'Rahul', product: 'Laptop', quantity: '2', price: '50000', date: '01/07/2026', issues: [] },
    { id: '1002', customer: 'rahul', product: 'Laptop', quantity: '2', price: '50000', date: '1-7-26', issues: ['capitalization', 'date-format'] },
    { id: '1003', customer: '', product: 'Mouse', quantity: '1', price: '900', date: '2026/07/02', issues: ['missing-customer'] },
    { id: '1004', customer: 'Anjali', product: 'Keyboard', quantity: '-2', price: '1200', date: 'July 2', issues: ['negative-quantity', 'duplicate'] },
    { id: '1004', customer: 'Anjali', product: 'Keyboard', quantity: '-2', price: '1200', date: 'July 2', issues: ['negative-quantity', 'duplicate'] }
  ];

  const cleanedOrdersSample = [
    { id: '1001', customer: 'Rahul', product: 'Laptop', quantity: 2, price: 50000, date: '2026-07-01', revenue: 100000 },
    { id: '1002', customer: 'Rahul', product: 'Laptop', quantity: 2, price: 50000, date: '2026-07-01', revenue: 100000 },
    { id: '1003', customer: 'Unknown', product: 'Mouse', quantity: 1, price: 900, date: '2026-07-02', revenue: 900 }
  ];

  const transformSteps = [
    {
      id: '2.1',
      title: '2.1 Load Raw Data',
      desc: 'Load raw un-cleansed CSV operational datasets into Pandas DataFrames.',
      code: `import pandas as pd\n\norders = pd.read_csv("data/raw/orders.csv")`
    },
    {
      id: '2.2',
      title: '2.2 Check Missing Values',
      desc: 'Identify incomplete records and handle them by replacing with fallbacks or dropping.',
      code: `orders.isnull().sum()\n\n# Replace missing customer names with "Unknown"\norders["Customer"] = orders["Customer"].fillna("Unknown")`
    },
    {
      id: '2.3',
      title: '2.3 Remove Duplicate Records',
      desc: 'Deduplicate identical rows to prevent inflation of order volumes and sales metrics.',
      code: `orders = orders.drop_duplicates()`
    },
    {
      id: '2.4',
      title: '2.4 Standardize Text',
      desc: 'Correct text capitalization or casing to ensure clean grouping and aggregation.',
      code: `orders["Customer"] = orders["Customer"].str.title()`
    },
    {
      id: '2.5',
      title: '2.5 Convert Data Types',
      desc: 'Cast dates and other structural columns into standardized datetime types.',
      code: `orders["Date"] = pd.to_datetime(orders["Date"])`
    },
    {
      id: '2.6',
      title: '2.6 Validate Business Rules',
      desc: 'Filter out values that are logically impossible, such as negative quantities or pricing.',
      code: `orders = orders[orders["Quantity"] > 0]`
    },
    {
      id: '2.7',
      title: '2.7 Remove Extra Spaces',
      desc: 'Trim leading and trailing white spaces to avoid duplicate grouping matching errors.',
      code: `orders["Product"] = orders["Product"].str.strip()`
    },
    {
      id: '2.8',
      title: '2.8 Rename Columns',
      desc: 'Standardize column headers across datasets for query and merging uniformity.',
      code: `orders.rename(columns={\n    "Cust_Name": "Customer",\n    "Prod": "Product",\n    "Amt": "Price"\n}, inplace=True)`
    },
    {
      id: '2.9',
      title: '2.9 Feature Engineering',
      desc: 'Derive new columns like total Revenue and Profit margins directly from base data.',
      code: `orders["Revenue"] = orders["Quantity"] * orders["Price"]`
    },
    {
      id: '2.10',
      title: '2.10 Merge Related Tables',
      desc: 'Merge transaction records with dimension tables (like Customers and Products) using foreign keys.',
      code: `orders = orders.merge(customers, on="Customer_ID")`
    },
    {
      id: '2.11',
      title: '2.11 Calculate Business Metrics',
      desc: 'Derive core key performance indicators and aggregate monthly reports.',
      code: `# MoM Sales and Top Selling categories\norders.groupby("Product")["Revenue"].sum()\naverage_order_val = orders["Revenue"].mean()`
    },
    {
      id: '2.12',
      title: '2.12 Save Clean Data',
      desc: 'Persist the final sanitized datasets into data/cleaned/ ready for SQL loading.',
      code: `orders.to_csv("data/cleaned/orders_clean.csv", index=False)`
    }
  ];

  const optimizationSteps = [
    {
      id: '4.1',
      title: '4.1 Explore the Database',
      desc: 'Before creating reports, verify that the loaded schemas and tables look correct and queryable by sampling a few tuples.',
      code: `SELECT * FROM Orders LIMIT 10;`,
      headers: ['Order_ID', 'Customer_ID', 'Product_ID', 'Revenue'],
      rows: [
        { Order_ID: '1001', Customer_ID: 'C001', Product_ID: 'P001', Revenue: '₹50,000' },
        { Order_ID: '1002', Customer_ID: 'C002', Product_ID: 'P003', Revenue: '₹2,500' },
        { Order_ID: '1003', Customer_ID: 'C003', Product_ID: 'P002', Revenue: '₹6,000' }
      ]
    },
    {
      id: '4.2',
      title: '4.2 Calculate Business KPIs',
      desc: 'Translate individual transactions into global high-level aggregated performance metrics. Calculate Total Revenue, Total Orders volume, and average size per transaction.',
      code: `-- 1. Total Revenue\nSELECT SUM(Total_Amount) AS Total_Revenue FROM Orders;\n\n-- 2. Total Orders\nSELECT COUNT(*) AS Total_Orders FROM Orders;\n\n-- 3. Average Order Value\nSELECT AVG(Total_Amount) AS Average_Order_Value FROM Orders;`,
      headers: ['Total_Revenue', 'Total_Orders', 'Average_Order_Value'],
      rows: [
        { Total_Revenue: '₹52,430,000', Total_Orders: '100,000', Average_Order_Value: '₹524.30' }
      ]
    },
    {
      id: '4.3',
      title: '4.3 Monthly Sales Report',
      desc: 'Managers usually want to track sales progression chronologically. Aggregate total order values grouping by truncated calendar month.',
      code: `SELECT\n  DATE_TRUNC('month', Order_Date) AS Month,\n  SUM(Total_Amount) AS Revenue\nFROM Orders\nGROUP BY Month\nORDER BY Month;`,
      headers: ['Month', 'Revenue'],
      rows: [
        { Month: 'Jan', Revenue: '₹4.5M' },
        { Month: 'Feb', Revenue: '₹5.2M' },
        { Month: 'Mar', Revenue: '₹6.1M' }
      ]
    },
    {
      id: '4.4',
      title: '4.4 Top Selling Products',
      desc: 'Extract catalog popularity ranks by joining orders with products data and sorting descending by cumulative product revenue contributions.',
      code: `SELECT\n  p.Name AS Product_Name,\n  SUM(o.Total_Amount) AS Revenue\nFROM Orders o\nJOIN Products p ON o.Product_ID = p.Product_ID\nGROUP BY p.Name\nORDER BY Revenue DESC\nLIMIT 10;`,
      headers: ['Product_Name', 'Revenue'],
      rows: [
        { Product_Name: 'Laptop', Revenue: '₹18M' },
        { Product_Name: 'Phone', Revenue: '₹12M' }
      ]
    },
    {
      id: '4.5',
      title: '4.5 Sales by Region',
      desc: 'Understand demographical demand maps. Join central orders facts against regional customer demographics metadata.',
      code: `SELECT\n  c.Region AS State,\n  SUM(o.Total_Amount) AS Revenue\nFROM Orders o\nJOIN Customers c ON o.Customer_ID = c.Customer_ID\nGROUP BY c.Region;`,
      headers: ['State', 'Revenue'],
      rows: [
        { State: 'Maharashtra', Revenue: '₹8M' },
        { State: 'Delhi', Revenue: '₹6M' }
      ]
    },
    {
      id: '4.6',
      title: '4.6 Customer Analytics',
      desc: 'Retrieve highest-spending client records (VIP VIPs) with joint profiles counts, driving targeted loyalty campaigns.',
      code: `SELECT\n  c.Name AS Customer_Name,\n  SUM(o.Total_Amount) AS Spending\nFROM Orders o\nJOIN Customers c ON o.Customer_ID = c.Customer_ID\nGROUP BY c.Name\nORDER BY Spending DESC\nLIMIT 10;`,
      headers: ['Customer_Name', 'Spending'],
      rows: [
        { Customer_Name: 'Rahul Sen', Spending: '₹100,900' },
        { Customer_Name: 'Anjali Nair', Spending: '₹76,400' },
        { Customer_Name: 'Vikram Singh', Spending: '₹68,200' }
      ]
    },
    {
      id: '4.7',
      title: '4.7 Inventory Analysis',
      desc: 'Evaluate stock levels across physical warehouse shelves to fire automated low-stock warnings prior to depletion.',
      code: `SELECT\n  p.Name AS Product_Name,\n  i.Stock AS Stock\nFROM Inventory i\nJOIN Products p ON i.Product_ID = p.Product_ID\nWHERE i.Stock < 20;`,
      headers: ['Product_Name', 'Stock'],
      rows: [
        { Product_Name: 'Laptop', Stock: '12' }
      ]
    },
    {
      id: '4.8',
      title: '4.8 Marketing ROI',
      desc: 'Calculate campaign profitability metrics. Yield returns percentages comparing promo costs against conversion revenues.',
      code: `-- Formula: ROI = (Revenue - Cost) / Cost * 100\nSELECT\n  Campaign,\n  Revenue,\n  Cost,\n  ((Revenue-Cost)/Cost)*100 AS ROI\nFROM Marketing;`,
      headers: ['Campaign', 'Revenue', 'Cost', 'ROI (%)'],
      rows: [
        { Campaign: 'Monsoon Promo', Revenue: '₹500,000', Cost: '₹100,000', 'ROI (%)': '400%' },
        { Campaign: 'Tech Fest', Revenue: '₹280,000', Cost: '₹80,000', 'ROI (%)': '250%' }
      ]
    },
    {
      id: '4.9',
      title: '4.9 Create SQL Views',
      desc: 'Encapsulate tedious join statements under clean reusable virtual tables. Simplify dashboard queries so BI interfaces can query views directly.',
      code: `CREATE VIEW MonthlySales AS\nSELECT\n  DATE_TRUNC('month', Order_Date) AS Month,\n  SUM(Total_Amount) AS Revenue\nFROM Orders\nGROUP BY Month;\n\n-- Simple query:\nSELECT * FROM MonthlySales;`,
      headers: ['View_Name', 'Description', 'Base_Table'],
      rows: [
        { View_Name: 'MonthlySales', Description: 'Aggregated monthly order values and total orders', Base_Table: 'Orders' }
      ]
    },
    {
      id: '4.10',
      title: '4.10 Create Indexes',
      desc: 'Avoid full table scans on large volumes. Construct rapid B-Tree search indexes on frequently joined/searched dimensional foreign keys.',
      code: `CREATE INDEX idx_orders_customer ON Orders(Customer_ID);\nCREATE INDEX idx_orders_product ON Orders(Product_ID);`,
      headers: ['Index_Name', 'Table', 'Columns', 'Type'],
      rows: [
        { Index_Name: 'idx_orders_customer', Table: 'Orders', Columns: 'Customer_ID', Type: 'B-Tree' },
        { Index_Name: 'idx_orders_product', Table: 'Orders', Columns: 'Product_ID', Type: 'B-Tree' }
      ]
    },
    {
      id: '4.11',
      title: '4.11 Window Functions',
      desc: 'Perform advanced inline comparisons like ranking, moving averages, and cumulative totals without nesting joins.',
      code: `SELECT\n  p.Name AS Product_Name,\n  SUM(o.Total_Amount) AS Sales,\n  RANK() OVER(\n    ORDER BY SUM(o.Total_Amount) DESC\n  ) AS Rank\nFROM Orders o\nJOIN Products p ON o.Product_ID = p.Product_ID\nGROUP BY p.Name;`,
      headers: ['Product_Name', 'Sales', 'Rank'],
      rows: [
        { Product_Name: 'Laptop', Sales: '₹18M', Rank: '1' },
        { Product_Name: 'Phone', Sales: '₹12M', Rank: '2' }
      ]
    },
    {
      id: '4.12',
      title: '4.12 Common Table Expressions (CTEs)',
      desc: 'Increase readability and modularize complex nested queries by implementing named query blocks.',
      code: `WITH MonthlyRevenue AS (\n  SELECT\n    DATE_TRUNC('month', Order_Date) AS Month,\n    SUM(Total_Amount) AS Revenue\n  FROM Orders\n  GROUP BY Month\n)\nSELECT *\nFROM MonthlyRevenue\nWHERE Revenue > 1000000;`,
      headers: ['Month', 'Revenue'],
      rows: [
        { Month: '2026-03-01 (Mar)', Revenue: '₹6,100,000' }
      ]
    },
    {
      id: '4.13',
      title: '4.13 Query Optimization',
      desc: 'Apply best practices to trim resource consumption. Fetch only necessary columns, avoid SELECT * on wide fact structures, and filter early.',
      code: `-- Poor Practice: SELECT * FROM Orders;\n\n-- Optimized Query:\nSELECT\n  Order_ID,\n  Total_Amount AS Revenue\nFROM Orders\nWHERE Total_Amount > 10000;`,
      headers: ['Metric', 'Before Optimization', 'After Optimization'],
      rows: [
        { Metric: 'Columns Fetched', 'Before Optimization': 'All (*)', 'After Optimization': '2 columns' },
        { Metric: 'Filter Timing', 'Before Optimization': 'Post-join filtering', 'After Optimization': 'Pre-join (early WHERE)' }
      ]
    },
    {
      id: '4.14',
      title: '4.14 Performance Testing',
      desc: 'Use the EXPLAIN ANALYZE command to query the PostgreSQL planner, revealing sequence scans, estimated query cost scores, and physical index lookups.',
      code: `EXPLAIN ANALYZE\nSELECT SUM(Total_Amount)\nFROM Orders;`,
      headers: ['Execution_Node', 'Estimated_Cost', 'Actual_Rows', 'Loops'],
      rows: [
        { Execution_Node: 'Aggregate (SUM)', Estimated_Cost: '1423.00..1423.01', Actual_Rows: '1', Loops: '1' },
        { Execution_Node: '-> Seq Scan on Orders', Estimated_Cost: '0.00..1250.00', Actual_Rows: '100,000', Loops: '1' }
      ]
    },
    {
      id: '4.15',
      title: '4.15 Save Queries',
      desc: 'Persist queries in structured SQL folders to keep the analytics code cleanly organized and version-controlled.',
      code: `sql/\n├── schema.sql       # Database Star Schema definitions\n├── views.sql        # Analytical reusable Views\n├── indexes.sql      # B-tree performance Indices\n└── analytics.sql    # Complex CTE and Window queries`,
      headers: ['SQL_Script_File', 'Primary_Purpose'],
      rows: [
        { SQL_Script_File: 'sql/schema.sql', Primary_Purpose: 'Database Star Schema Structure definitions (DDLs)' },
        { SQL_Script_File: 'sql/views.sql', Primary_Purpose: 'Analytical views definitions for Power BI connections' },
        { SQL_Script_File: 'sql/indexes.sql', Primary_Purpose: 'Performance indices on foreign keys and filters' },
        { SQL_Script_File: 'sql/analytics.sql', Primary_Purpose: 'Reporting queries, CTEs, and window functions' }
      ]
    }
  ];

  const runQuerySimulation = () => {
    setActiveQuerySimulation(true);
    setQuerySimulationLog([]);
    setQuerySimulationRun(true);

    const step = optimizationSteps.find(s => s.id === selectedOptimizationStep)!;

    const messages = [
      "Initializing query execution engine connection...",
      "Connected to target PostgreSQL database.",
      `Compiling SQL query: "${step.code.split('\n')[0].replace(/\\n/g, ' ')}..."`,
      "Analyzing table catalog stats and indices...",
      selectedOptimizationStep === '4.10' || selectedOptimizationStep === '4.14'
        ? "PostgreSQL Query Planner: Using Index Scan (idx_orders_customer) B-Tree lookup."
        : "PostgreSQL Query Planner: Using Sequential Scan on 'orders' fact table.",
      "Scanning data pages and executing filters...",
      "✓ Query executed successfully in 12ms. Mapping results..."
    ];

    messages.forEach((msg, idx) => {
      setTimeout(() => {
        setQuerySimulationLog(prev => [...prev, msg]);
        if (idx === messages.length - 1) {
          setActiveQuerySimulation(false);
        }
      }, (idx + 1) * 200);
    });
  };

  const daxMeasures = [
    {
      name: 'Total Revenue',
      formula: `Total Revenue = \nSUM(Orders[Revenue])`,
      desc: 'Calculates the sum of all transaction values to obtain total top-line gross sales revenue.',
      mockResult: '₹52,430,000'
    },
    {
      name: 'Total Orders',
      formula: `Total Orders = \nCOUNT(Orders[Order_ID])`,
      desc: 'Counts the unique order transactions placed by customers to monitor sales volumes.',
      mockResult: '100,000'
    },
    {
      name: 'Average Order Value',
      formula: `Average Order Value = \nDIVIDE(\n    [Total Revenue],\n    [Total Orders]\n)`,
      desc: 'Uses safe division (preventing division-by-zero errors) to calculate the mean purchase price per basket transaction.',
      mockResult: '₹5,243'
    },
    {
      name: 'Profit',
      formula: `Profit = \nSUM(Orders[Revenue]) - \nSUM(Orders[Cost])`,
      desc: 'Deducts COGS and operational product manufacturing costs from top-line revenues to yield true net profits.',
      mockResult: '₹13,200,000'
    }
  ];

  const runDaxSimulation = () => {
    setActiveDaxSimulation(true);
    setDaxSimulationLog([]);
    setDaxSimulationRun(true);

    const dax = daxMeasures.find(m => m.name === selectedDaxMeasure)!;

    const messages = [
      "Initializing DAX Formula Engine Context...",
      "Evaluating filter context (Active slicers: none).",
      `Parsing syntax tree for measure: [${dax.name}]`,
      `Translating DAX expression into optimized PostgreSQL aggregates...`,
      `Executing parallel table scan across 'orders' fact rows...`,
      `✓ Calculation complete. DAX result: ${dax.mockResult}`
    ];

    messages.forEach((msg, idx) => {
      setTimeout(() => {
        setDaxSimulationLog(prev => [...prev, msg]);
        if (idx === messages.length - 1) {
          setActiveDaxSimulation(false);
        }
      }, (idx + 1) * 200);
    });
  };

  const runPbiConnectionTest = () => {
    setPbiConnectionState('checking');
    setPbiConnectionLog([]);
    
    const steps = [
      "Establishing DirectQuery connection to PostgreSQL cluster...",
      "Resolving server address host and port 5432...",
      "Verifying network permissions and firewall access rules...",
      "Authenticating master database credentials...",
      "Retrieving catalog schemas and database tables...",
      "Analyzing database indexes and view definitions...",
      "✓ Power BI DirectQuery Connection Established Successfully!"
    ];
    
    steps.forEach((msg, idx) => {
      setTimeout(() => {
        setPbiConnectionLog(prev => [...prev, msg]);
        if (idx === steps.length - 1) {
          setPbiConnectionState('connected');
        }
      }, (idx + 1) * 200);
    });
  };

  const powerBiSteps = [
    {
      id: '5.1',
      title: '5.1 Connect Power BI',
      desc: 'Connect your local or cloud Power BI instance to the analytical database warehouse using DirectQuery. This enables sub-second reporting speed and live transaction streaming.',
      details: 'Navigate to Home -> Get Data -> PostgreSQL Database in Power BI Desktop. Input your secure server credentials. Choose DirectQuery mode so Power BI executes server-side aggregates instead of importing bulky tables into memory.',
      hasConnectionTest: true
    },
    {
      id: '5.2',
      title: '5.2 Create Relationships',
      desc: 'Formulate the Star Schema database model by linking your Central Fact tables with supporting Dimensional tables.',
      details: 'Verify that primary-to-foreign key cardinality relationships are established correctly. Orders tables link to Customers and Products on their matching keys. This allows cross-filtering across geographic, product, and customer tiers.',
      hasRelationshipVerifier: true
    },
    {
      id: '5.3',
      title: '5.3 Create DAX Measures',
      desc: 'Leverage Data Analysis Expressions (DAX) to build dynamic financial measures. These measures automatically update depending on active filter contexts.',
      details: 'Use SUM, COUNT, and safe DIVIDE formulas. DAX formulas are pre-compiled and run asynchronously on PostgreSQL, avoiding client-side resource exhaustion.',
      hasDaxCalculator: true
    },
    {
      id: '5.4',
      title: '5.4 Build KPI Cards',
      desc: 'Pin strategic metrics directly to the top fold of your executive dashboards. KPI cards let users instantly track global health.',
      details: 'Cards represent high-level aggregated values like Total Sales Revenue, Order Volumes, Net Profits, and Active Customers. These dynamically update as slicers are toggled.'
    },
    {
      id: '5.5',
      title: '5.5 Create Charts',
      desc: 'Select the optimal visual representation for each business question. Balance line charts, horizontal bars, state maps, and gauge levels.',
      details: 'Render chronological sales progression via Line Charts. Ranks categories and products using Bar Charts. Use State Maps for geographic clusters, Gauges for inventory stock levels, and Pie Charts for marketing campaign contributions.'
    },
    {
      id: '5.6',
      title: '5.6 Add Filters (Slicers)',
      desc: 'Introduce interactive filtering (Slicers) so analysts and business leaders can easily segment data.',
      details: 'Add slicers for Year, Month, Customer State, Category, and specific Marketing Campaigns. Toggling any slicer immediately updates all visuals on the active report canvas.'
    },
    {
      id: '5.7',
      title: '5.7 Drill-Down Reports',
      desc: 'Enable hierarchical drill-downs. Click on general categories to reveal granular product variations and SKU levels.',
      details: 'Clicking on "Electronics" drills down into Laptop, Phone, and Tablet details. Business users can easily isolate and analyze individual product performances without writing queries.'
    },
    {
      id: '5.8',
      title: '5.8 Conditional Formatting',
      desc: 'Apply visual cues to automatically highlight critical thresholds like low stocks or lagging margins.',
      details: 'Establish rule alerts: Stocks < 10 units highlight in Red, Stocks < 30 in Yellow, and Stocks >= 30 in Green. Instantly guide operational focus.'
    },
    {
      id: '5.9',
      title: '5.9 Dashboard Pages',
      desc: 'Structure a professional multi-page BI workspace grouped by operational roles and business domains.',
      details: 'Create distinct reporting pages: Executive Summary (high-level KPIs), Sales Dashboard (revenues & categories), Customer Dashboard (loyalty tiers), Inventory Dashboard (warehouse levels), and Marketing Dashboard (campaign ROIs).'
    },
    {
      id: '5.10',
      title: '5.10 Refresh Data',
      desc: 'Schedule automated database polling intervals to ensure reports are consistently up-to-date.',
      details: 'Configure automatic scheduled refreshes. As Python ETL load scripts run daily on AWS/Azure, Power BI triggers scheduled DirectQuery updates to display real-time insights.'
    },
    {
      id: '5.11',
      title: '5.11 Publish Dashboard',
      desc: 'Publish your locally built reports to the secure web-based Power BI Service cloud to share with your organization.',
      details: 'Click Publish in Power BI Desktop. The report is uploaded to your workspace where authorized managers can securely access interactive charts via mobile apps or standard browsers.'
    },
    {
      id: '5.12',
      title: 'Example Dashboard Layout',
      desc: 'Examine the blueprint of a clean, optimized dashboard layout designed for maximum executive readability.',
      details: 'Structure the workspace into three tiers: 1. Strategic KPIs on the top row. 2. Historical Trends and category divisions in the center. 3. Detailed lists, maps, and product rankings at the bottom.'
    },
    {
      id: '5.13',
      title: 'Benefits of Step 5',
      desc: 'Review how implementing Power BI reports solves standard business friction points.',
      details: 'Translates manual spreadsheet compiling into automated visual insights. Protects data security, provides real-time visibility, and accelerates business decision times from days to seconds.'
    },
    {
      id: '5.14',
      title: 'Output of Step 5',
      desc: 'Celebrate the successful delivery of a production-ready operational reporting layer.',
      details: 'A complete reporting pipeline is established: PostgreSQL is linked via DirectQuery, relationships are configured, DAX measures calculate performance metrics, and interactive dashboards are fully designed, published, and shared.'
    },
    {
      id: '5.15',
      title: 'Complete Project Workflow',
      desc: 'Review the comprehensive end-to-end operational BI pipeline workflow from source ingestion to BI dashboards.',
      details: 'Step 1: Ingest operational files -> Step 2: Run Python ETL sanitation scripts -> Step 3: Load into PostgreSQL DW -> Step 4: Run SQL optimizations & CTE views -> Step 5: Render interactive Power BI dashboards.'
    }
  ];

  const handleCopy = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const dataSources: DataSource[] = [
    {
      id: 'orders',
      filename: 'orders.csv',
      type: 'csv',
      department: 'Sales',
      purpose: 'Calculate sales volume, track chronological order counts, monitor daily transactional revenue, and analyze performance across products.',
      headers: ['Order_ID', 'Customer_ID', 'Product_ID', 'Quantity', 'Price', 'Date'],
      rows: [
        { Order_ID: 1001, Customer_ID: 'C001', Product_ID: 'P001', Quantity: 2, Price: 25000, Date: '2026-07-01' },
        { Order_ID: 1002, Customer_ID: 'C002', Product_ID: 'P005', Quantity: 1, Price: 1500, Date: '2026-07-01' },
        { Order_ID: 1003, Customer_ID: 'C003', Product_ID: 'P003', Quantity: 3, Price: 12000, Date: '2026-07-02' }
      ],
      info: [
        'Order_ID: int64 (Primary Key)',
        'Customer_ID: object (Foreign Key)',
        'Product_ID: object (Foreign Key)',
        'Quantity: int64 (Volume ordered)',
        'Price: float64 (Price per unit)',
        'Date: object (Purchase timestamp string)'
      ],
      describe: [
        { Metric: 'count', Quantity: '3.000000', Price: '3.000000' },
        { Metric: 'mean', Quantity: '2.000000', Price: '12833.333333' },
        { Metric: 'std', Quantity: '1.000000', Price: '11772.142257' },
        { Metric: 'min', Quantity: '1.000000', Price: '1500.000000' },
        { Metric: 'max', Quantity: '3.000000', Price: '25000.000000' }
      ]
    },
    {
      id: 'customers',
      filename: 'customers.xlsx',
      type: 'xlsx',
      department: 'Finance & CRM',
      purpose: 'Map regional demographics, assign customer accounts, cluster transactional tiers, and provide descriptive geographic groupings.',
      headers: ['Customer_ID', 'Name', 'City', 'State'],
      rows: [
        { Customer_ID: 'C001', Name: 'Rahul', City: 'Mumbai', State: 'Maharashtra' },
        { Customer_ID: 'C002', Name: 'Anjali', City: 'Pune', State: 'Maharashtra' },
        { Customer_ID: 'C003', Name: 'Vikram', City: 'Bengaluru', State: 'Karnataka' }
      ],
      info: [
        'Customer_ID: object (Primary Key)',
        'Name: object (Full name)',
        'City: object (City of residence)',
        'State: object (State level label)'
      ],
      describe: [
        { Metric: 'count', Customer_ID: '3', Name: '3', City: '3', State: '3' },
        { Metric: 'unique', Customer_ID: '3', Name: '3', City: '3', State: '2' },
        { Metric: 'top', Customer_ID: 'C001', Name: 'Rahul', City: 'Mumbai', State: 'Maharashtra' },
        { Metric: 'freq', Customer_ID: '1', Name: '1', City: '1', State: '2' }
      ]
    },
    {
      id: 'products',
      filename: 'products.csv',
      type: 'csv',
      department: 'Merchandising',
      purpose: 'Structure catalog lookup codes, reference item names, align production costs against retail selling prices, and track product margins.',
      headers: ['Product_ID', 'Product', 'Category', 'Cost', 'Selling_Price'],
      rows: [
        { Product_ID: 'P001', Product: 'Laptop', Category: 'Electronics', Cost: 42000, Selling_Price: 50000 },
        { Product_ID: 'P002', Product: 'Smart Watch', Category: 'Electronics', Cost: 8000, Selling_Price: 12000 },
        { Product_ID: 'P003', Product: 'Leather Shoes', Category: 'Fashion', Cost: 3200, Selling_Price: 4500 }
      ],
      info: [
        'Product_ID: object (Primary Key)',
        'Product: object (Catalog item name)',
        'Category: object (Macro department code)',
        'Cost: float64 (Production cost raw)',
        'Selling_Price: float64 (Retail price level)'
      ],
      describe: [
        { Metric: 'count', Cost: '3.000000', Selling_Price: '3.000000' },
        { Metric: 'mean', Cost: '17733.333333', Selling_Price: '22166.666667' },
        { Metric: 'std', Cost: '21151.201699', Selling_Price: '24373.209336' },
        { Metric: 'min', Cost: '3200.000000', Selling_Price: '4500.000000' },
        { Metric: 'max', Cost: '42000.000000', Selling_Price: '50000.000000' }
      ]
    },
    {
      id: 'inventory',
      filename: 'inventory.xlsx',
      type: 'xlsx',
      department: 'Supply Chain',
      purpose: 'Monitor raw physical stocks remaining at central hubs and trace inventory quantities back to localized fulfillment depots.',
      headers: ['Product_ID', 'Stock', 'Warehouse'],
      rows: [
        { Product_ID: 'P001', Stock: 150, Warehouse: 'Mumbai' },
        { Product_ID: 'P002', Stock: 75, Warehouse: 'Pune' },
        { Product_ID: 'P003', Stock: 340, Warehouse: 'Bengaluru' }
      ],
      info: [
        'Product_ID: object (Foreign Key)',
        'Stock: int64 (Physical units available)',
        'Warehouse: object (Location identifier)'
      ],
      describe: [
        { Metric: 'count', Stock: '3.000000' },
        { Metric: 'mean', Stock: '188.333333' },
        { Metric: 'std', Stock: '136.595510' },
        { Metric: 'min', Stock: '75.000000' },
        { Metric: 'max', Stock: '340.000000' }
      ]
    },
    {
      id: 'marketing',
      filename: 'marketing.csv',
      type: 'csv',
      department: 'Growth & Ads',
      purpose: 'Track digital advertising spend vs revenue returns, analyze clicks counts, and optimize channel return on investment values.',
      headers: ['Campaign', 'Clicks', 'Cost', 'Revenue'],
      rows: [
        { Campaign: 'Summer Sale', Clicks: 12000, Cost: 25000, Revenue: 130000 },
        { Campaign: 'Brand Awareness', Clicks: 45000, Cost: 15000, Revenue: 18000 },
        { Campaign: 'Retargeting Ad', Clicks: 8500, Cost: 12000, Revenue: 95000 }
      ],
      info: [
        'Campaign: object (Unique campaign slug)',
        'Clicks: int64 (Total ad link interactions)',
        'Cost: float64 (Campaign spend amount)',
        'Revenue: float64 (Tracked checkout volume)'
      ],
      describe: [
        { Metric: 'count', Clicks: '3.000000', Cost: '3.000000', Revenue: '3.000000' },
        { Metric: 'mean', Clicks: '21833.333333', Cost: '17333.333333', Revenue: '81000.000000' },
        { Metric: 'std', Clicks: '20139.100112', Cost: '6806.859286', Revenue: '57314.919524' },
        { Metric: 'min', Clicks: '8500.000000', Cost: '12000.000000', Revenue: '18000.000000' },
        { Metric: 'max', Clicks: '45000.000000', Cost: '25000.000000', Revenue: '130000.000000' }
      ]
    },
    {
      id: 'payments',
      filename: 'payments.csv',
      type: 'csv',
      department: 'Finance Operations',
      purpose: 'Verify clearing codes, register transactional checkout providers, and track success rate ratios across processors.',
      headers: ['Payment_ID', 'Order_ID', 'Method', 'Status'],
      rows: [
        { Payment_ID: 'P100', Order_ID: 1001, Method: 'UPI', Status: 'Success' },
        { Payment_ID: 'P101', Order_ID: 1002, Method: 'Credit Card', Status: 'Success' },
        { Payment_ID: 'P102', Order_ID: 1003, Method: 'Net Banking', Status: 'Failed' }
      ],
      info: [
        'Payment_ID: object (Primary Key)',
        'Order_ID: int64 (Foreign Key)',
        'Method: object (Payment gateway processor name)',
        'Status: object (Success / Failed state indicator)'
      ],
      describe: [
        { Metric: 'count', Payment_ID: '3', Order_ID: '3', Method: '3', Status: '3' },
        { Metric: 'unique', Payment_ID: '3', Order_ID: '3', Method: '3', Status: '2' },
        { Metric: 'top', Payment_ID: 'P100', Order_ID: '1001', Method: 'UPI', Status: 'Success' },
        { Metric: 'freq', Payment_ID: '1', Order_ID: '1', Method: '1', Status: '2' }
      ]
    }
  ];

  const activeSource = dataSources.find(s => s.id === activeSourceId) || dataSources[0];

  const pandasCsvCode = `import pandas as pd

# 1. Read Raw CSV Operational Datasets
orders = pd.read_csv("data/raw/orders.csv")
products = pd.read_csv("data/raw/products.csv")
marketing = pd.read_csv("data/raw/marketing.csv")
payments = pd.read_csv("data/raw/payments.csv")`;

  const pandasExcelCode = `# 2. Read Raw Excel Operational Datasets
customers = pd.read_excel("data/raw/customers.xlsx")
inventory = pd.read_excel("data/raw/inventory.xlsx")`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm flex flex-col lg:flex-row min-h-[600px]">
      
      {/* Sidebar navigation */}
      <div className="w-full lg:w-60 bg-slate-50 border-r border-slate-200 p-4 shrink-0 flex flex-col gap-1">
        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5 mb-2 select-none">Documentation Wiki</div>
        
        <button
          onClick={() => setActiveTab('architecture')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'architecture' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Compass className="w-4 h-4 shrink-0 text-indigo-500" />
          Cloud Architecture
        </button>

        <button
          onClick={() => setActiveTab('extract')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'extract' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Cpu className="w-4 h-4 shrink-0 text-indigo-500" />
          Step 1: Data Extract (Raw)
        </button>

        <button
          onClick={() => setActiveTab('transform')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'transform' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Layers className="w-4 h-4 shrink-0 text-indigo-500" />
          Step 2: Clean & Transform
        </button>

        <button
          onClick={() => setActiveTab('load')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'load' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Server className="w-4 h-4 shrink-0 text-indigo-500" />
          Step 3: Load to SQL DB
        </button>

        <button
          onClick={() => setActiveTab('erd')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'erd' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Database className="w-4 h-4 shrink-0 text-indigo-500" />
          ER Diagram & Star Schema
        </button>

        <button
          onClick={() => setActiveTab('setup')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'setup' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Settings className="w-4 h-4 shrink-0 text-indigo-500" />
          Deployment Setup Guide
        </button>

        <button
          onClick={() => setActiveTab('optimization')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'optimization' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Zap className="w-4 h-4 shrink-0 text-indigo-500" />
          Step 4: SQL & Optimization
        </button>

        <button
          onClick={() => setActiveTab('powerbi')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'powerbi' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4 shrink-0 text-indigo-500" />
          Step 5: Power BI Dashboards
        </button>

        <button
          onClick={() => setActiveTab('security')}
          className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition ${
            activeTab === 'security' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0 text-indigo-500" />
          Security & Compliance
        </button>
      </div>

      {/* Doc Panel Detail View */}
      <div className="flex-1 p-6 overflow-y-auto max-h-[700px] leading-relaxed text-sm text-slate-700 bg-white">
        
        {/* ==================== 1. CLOUD ARCHITECTURE ==================== */}
        {activeTab === 'architecture' && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight">Cloud Data Lakehouse Architecture</h2>
              <p className="text-xs text-slate-400 mt-1">Multi-Cloud Hybrid Integration topology (AWS & Azure)</p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-4 shadow-xs">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Enterprise Data Pipeline Diagram</h3>
              
              {/* Visual flow blocks */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium text-center">
                <div className="w-full md:w-32 bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col gap-1 items-center">
                  <div className="font-bold text-indigo-600">AWS S3</div>
                  <div className="text-[10px] text-slate-400">Raw CSV/Excel Land Zone</div>
                </div>
                <ChevronRight className="hidden md:block w-5 h-5 text-slate-400" />
                <div className="w-full md:w-40 bg-indigo-50 p-3.5 rounded-lg border border-indigo-200 shadow-xs flex flex-col gap-1 items-center">
                  <div className="font-bold text-indigo-800">Pandas ETL</div>
                  <div className="text-[10px] text-indigo-600">Sanitation, Margins Calc</div>
                </div>
                <ChevronRight className="hidden md:block w-5 h-5 text-slate-400" />
                <div className="w-full md:w-36 bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col gap-1 items-center">
                  <div className="font-bold text-emerald-600">AWS RDS Postgres</div>
                  <div className="text-[10px] text-slate-400">OLAP Star Schema</div>
                </div>
                <ChevronRight className="hidden md:block w-5 h-5 text-slate-400" />
                <div className="w-full md:w-32 bg-amber-50 p-3.5 rounded-lg border border-amber-200 shadow-xs flex flex-col gap-1 items-center">
                  <div className="font-bold text-amber-700">Power BI Service</div>
                  <div className="text-[10px] text-amber-600">DirectQuery BI Cards</div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Functional Process Flow</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex gap-2 items-start">
                  <span className="font-bold text-indigo-600 shrink-0">1. Raw Feed Storage:</span>
                  <span>E-Commerce transactional raw records landing daily on secure encrypted Amazon S3 object stores.</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span className="font-bold text-indigo-600 shrink-0">2. Orchestration Handler:</span>
                  <span>Python scripts (Pandas, openpyxl, SQLAlchemy) clean schema integrity types, drop duplicates, compile Profit/Margin.</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span className="font-bold text-indigo-600 shrink-0">3. Dimensional DW Layer:</span>
                  <span>RDS PostgreSQL instance storing relational datasets formatted in optimized dimensional model Star Schema tables.</span>
                </li>
                <li className="flex gap-2 items-start">
                  <span className="font-bold text-indigo-600 shrink-0">4. Presentation Tier:</span>
                  <span>Power BI Service establishes DirectQuery links to AWS RDS providing interactive sub-second reports rendering.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* ==================== STEP 1: DATA COLLECTION (EXTRACT) ==================== */}
        {activeTab === 'extract' && (
          <div className="space-y-6 animate-fade-in text-slate-700">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">ETL Pipeline Part 1</span>
                <span className="text-xs text-slate-400">Ingestion Stage</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 uppercase tracking-tight mt-1">Step 1: Data Collection (Extract Phase)</h2>
              <p className="text-xs text-slate-500 mt-1">
                The initial extraction block consolidates operational data files from siloed company streams into a centralized data store exactly as-is.
              </p>
            </div>

            {/* Ingestion Objective Callout */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-5 shadow-xs">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-indigo-600" /> Architectural Objective
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Establish an un-cleansed, complete physical landing zone containing raw datasets from disparate operational units (CRM systems, Web tracking databases, advertising spreadsheets, physical warehouse ledgers). Maintaining these raw backups is critical to support physical data audits, pipeline recovery, and reproducible transformations.
              </p>
            </div>

            {/* Department Scenario Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Departmental Data Mapping</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                {[
                  { dept: 'Sales', file: 'orders.csv', color: 'border-blue-100 bg-blue-50 text-blue-800' },
                  { dept: 'Inventory', file: 'inventory.xlsx', color: 'border-purple-100 bg-purple-50 text-purple-800' },
                  { dept: 'Marketing', file: 'marketing.csv', color: 'border-orange-100 bg-orange-50 text-orange-800' },
                  { dept: 'Finance', file: 'payments.csv', color: 'border-emerald-100 bg-emerald-50 text-emerald-800' },
                  { dept: 'CRM', file: 'customers.xlsx', color: 'border-pink-100 bg-pink-50 text-pink-800' },
                  { dept: 'Support', file: 'returns.csv', color: 'border-slate-100 bg-slate-50 text-slate-800' }
                ].map((item, idx) => (
                  <div key={idx} className={`p-3 rounded-lg border text-center flex flex-col gap-1 items-center ${item.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider">{item.dept}</span>
                    <span className="text-[9px] font-mono opacity-80">{item.file}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* INTERACTIVE SOURCE FILE SELECTOR EXPLORER */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white">
              <div className="bg-slate-50 px-4.5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Interactive Raw Data Inspector</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Explore active operational dataset schemas and sample values</p>
                </div>
                <div className="flex gap-1 overflow-x-auto shrink-0 select-none pb-1 sm:pb-0">
                  {dataSources.map(ds => (
                    <button
                      key={ds.id}
                      onClick={() => setActiveSourceId(ds.id)}
                      className={`px-2.5 py-1 rounded text-[10px] font-mono font-bold border transition ${
                        activeSourceId === ds.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {ds.filename}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-4 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between text-xs border-b border-slate-150 pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm font-mono">{activeSource.filename}</span>
                      <span className="text-[9px] bg-slate-100 text-slate-600 font-mono font-bold px-1.5 py-0.5 rounded border border-slate-200 uppercase">{activeSource.type}</span>
                    </div>
                    <p className="text-slate-500 text-xs leading-relaxed max-w-xl">{activeSource.purpose}</p>
                  </div>
                  <div className="text-left sm:text-right font-mono text-[10px] text-slate-500 shrink-0 space-y-0.5 bg-slate-50 p-2 rounded border border-slate-150">
                    <div>Owner Dept: <span className="text-slate-800 font-bold">{activeSource.department}</span></div>
                    <div>Target Path: <span className="text-indigo-600 font-bold">data/raw/{activeSource.filename}</span></div>
                  </div>
                </div>

                {/* Pandas Method Toggles */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pandas Inspection View:</span>
                  <div className="flex rounded-md bg-slate-100 p-0.5">
                    {[
                      { mode: 'head', label: '.head() (First Rows)' },
                      { mode: 'info', label: '.info() (Data Types)' },
                      { mode: 'describe', label: '.describe() (Statistics)' }
                    ].map(btn => (
                      <button
                        key={btn.mode}
                        onClick={() => setInspectMode(btn.mode as any)}
                        className={`px-2.5 py-1 rounded text-[9px] font-bold transition ${
                          inspectMode === btn.mode
                            ? 'bg-white text-indigo-700 shadow-xs border border-slate-150'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {btn.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Pandas Preview Stage */}
                <div className="bg-slate-900 rounded-lg p-3.5 border border-slate-800 overflow-x-auto text-[11px] font-mono">
                  {inspectMode === 'head' && (
                    <div className="space-y-2">
                      <div className="text-slate-400 flex justify-between items-center select-none text-[10px] border-b border-slate-800 pb-1 mb-2">
                        <span>Output table of &gt;&gt;&gt; df.head(3)</span>
                        <span className="text-emerald-400 font-bold">Active DataFrame Buffer</span>
                      </div>
                      <table className="w-full text-left text-slate-300">
                        <thead>
                          <tr className="text-indigo-400 border-b border-slate-800">
                            <th className="py-1 pr-4">#</th>
                            {activeSource.headers.map(h => (
                              <th key={h} className="py-1 pr-4">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {activeSource.rows.map((row, idx) => (
                            <tr key={idx} className="border-b border-slate-850/40 hover:bg-slate-850/20">
                              <td className="py-1 pr-4 text-slate-500">{idx}</td>
                              {activeSource.headers.map(h => (
                                <td key={h} className="py-1 pr-4">{row[h]}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {inspectMode === 'info' && (
                    <div className="text-slate-300 space-y-1">
                      <div className="text-slate-400 select-none text-[10px] border-b border-slate-800 pb-1 mb-2">
                        <span>Output metadata of &gt;&gt;&gt; df.info()</span>
                      </div>
                      <p className="text-slate-500">RangeIndex: 3 entries, 0 to 2</p>
                      <p className="text-slate-500">Data columns (total {activeSource.headers.length} columns):</p>
                      <div className="h-[1px] bg-slate-800 my-1" />
                      {activeSource.info.map((colInfo, idx) => (
                        <div key={idx} className="flex gap-4">
                          <span className="text-slate-500">#{idx}</span>
                          <span className="text-slate-200">{colInfo}</span>
                        </div>
                      ))}
                      <div className="h-[1px] bg-slate-800 my-1" />
                      <p className="text-[10px] text-slate-500">dtypes: float64(1), int64(2), object(3) | memory usage: 180.0 bytes</p>
                    </div>
                  )}

                  {inspectMode === 'describe' && (
                    <div className="space-y-2">
                      <div className="text-slate-400 select-none text-[10px] border-b border-slate-800 pb-1 mb-2">
                        <span>Output summary of &gt;&gt;&gt; df.describe()</span>
                      </div>
                      <table className="w-full text-left text-slate-300">
                        <thead>
                          <tr className="text-indigo-400 border-b border-slate-800">
                            <th className="py-1 pr-4">Metric</th>
                            {activeSource.headers.filter(h => activeSource.describe[0].hasOwnProperty(h)).map(h => (
                              <th key={h} className="py-1 pr-4">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {activeSource.describe.map((row, idx) => (
                            <tr key={idx} className="border-b border-slate-850/40 hover:bg-slate-850/20">
                              <td className="py-1 pr-4 text-indigo-300 font-bold">{row.Metric}</td>
                              {activeSource.headers.filter(h => row.hasOwnProperty(h)).map(h => (
                                <td key={h} className="py-1 pr-4">{row[h]}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Folder Structure */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Operational Data Lake Folder Architecture</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Raw ingestion landing folders isolate pristine datasets. No script makes direct operations in the <code className="font-mono bg-slate-100 px-1 text-slate-700 rounded">raw/</code> hierarchy.
              </p>
              <div className="bg-slate-900 rounded-xl p-4 border border-slate-800 text-slate-300 text-xs font-mono">
                <div className="text-slate-500 font-bold uppercase select-none text-[10px] border-b border-slate-800 pb-1 mb-2 flex justify-between">
                  <span>DIRECTORY TREE</span>
                  <span className="text-yellow-500">LAKE_LANDING_ZONE</span>
                </div>
                <div className="text-slate-400">Business-Intelligence-Dashboard/</div>
                <div className="text-slate-400">├── <span className="text-indigo-400 font-bold">data/</span></div>
                <div className="text-slate-400">│   ├── <span className="text-amber-400 font-bold">raw/</span> <span className="text-slate-500">// Pristine unmodified sources</span></div>
                <div className="text-slate-400">│   │   ├── orders.csv</div>
                <div className="text-slate-400">│   │   ├── customers.xlsx</div>
                <div className="text-slate-400">│   │   ├── products.csv</div>
                <div className="text-slate-400">│   │   ├── inventory.xlsx</div>
                <div className="text-slate-400">│   │   ├── marketing.csv</div>
                <div className="text-slate-400">│   │   └── payments.csv</div>
                <div className="text-slate-400">│   ├── <span className="text-slate-500">cleaned/</span></div>
                <div className="text-slate-400">│   └── <span className="text-slate-500">processed/</span></div>
              </div>
            </div>

            {/* Reading data with Python */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Loading Datasets via Pandas</h3>
                <span className="text-[10px] text-slate-400 font-mono">import pandas as pd</span>
              </div>
              
              <div className="space-y-3.5">
                {/* CSV load */}
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs">
                  <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-slate-600 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-500" /> Read CSV Files Block
                    </span>
                    <button
                      onClick={() => handleCopy(pandasCsvCode, 'csv_code')}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                    >
                      {copiedText === 'csv_code' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy block
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed">{pandasCsvCode}</pre>
                </div>

                {/* Excel load */}
                <div className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-xs">
                  <div className="bg-slate-50 px-3.5 py-2 border-b border-slate-200 flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-slate-600 flex items-center gap-1.5">
                      <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500" /> Read Excel Files Block
                    </span>
                    <button
                      onClick={() => handleCopy(pandasExcelCode, 'xlsx_code')}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
                    >
                      {copiedText === 'xlsx_code' ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600" /> Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" /> Copy block
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 bg-slate-900 text-slate-300 font-mono text-xs overflow-x-auto leading-relaxed">{pandasExcelCode}</pre>
                </div>
              </div>
            </div>

            {/* Why No Cleaning Yet callout */}
            <div className="border border-amber-200 rounded-xl p-5 bg-amber-50/50 space-y-2">
              <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" /> Architectural Policy: Why No Transformation at Extraction?
              </h4>
              <p className="text-xs leading-relaxed text-amber-900">
                During the primary ingestion stage, the loading algorithm is strictly forbidden from correcting formatting schemas, trimming outliers, filling empty values, or dropping duplicates. Restricting operations to raw duplication ensures complete auditing capability, enables retroactive adjustments, and isolates raw parsing exceptions from business rules bugs.
              </p>
            </div>

            {/* Automation & Cloud Topology */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3 shadow-xs">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Cloud Blob Storage Pipeline</h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 rounded font-bold">AWS S3</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-800 rounded font-bold">Local Lake Folder</span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="px-1.5 py-0.5 bg-emerald-100 text-emerald-800 rounded font-bold">Postgres DW</span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    S3 operational trigger registers new csv arrivals daily, prompting a pipeline launch to clone s3 raw objects to native VM directories.
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 space-y-3 shadow-xs">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Job Scheduling (Daily Ingestion)</h4>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center gap-2 font-mono">
                    <span className="px-1.5 py-0.5 bg-slate-800 text-slate-200 rounded font-bold">Cron: 0 2 * * *</span>
                    <span className="text-[10px] text-slate-400 font-sans">Every day at 2:00 AM</span>
                  </div>
                  <p className="text-slate-500 text-[11px] leading-relaxed">
                    Crontab wakes the docker daemon to pull updated invoices, index product logs, and schedule downstream dbt models.
                  </p>
                </div>
              </div>
            </div>

            {/* Pipeline Outputs checklist */}
            <div className="border border-slate-200 rounded-xl p-5 bg-white space-y-3 shadow-xs">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Extraction Stage Deliverables</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  'Isolate immutable raw datasets securely.',
                  'Initialize data types index maps via pandas.',
                  'Establish reliable auditing footprints.',
                  'Construct baseline variables for step 2 cleaning.'
                ].map((txt, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-150">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="font-medium text-slate-700">{txt}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ==================== STEP 2: DATA CLEANING & TRANSFORMATION ==================== */}
        {activeTab === 'transform' && (
          <div className="space-y-6 animate-fade-in text-slate-750">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">ETL Pipeline Part 2</span>
                <span className="text-xs text-slate-400">Standardization Stage</span>
              </div>
              <h2 className="text-md sm:text-lg font-bold text-slate-900 uppercase tracking-tight mt-1">Step 2: Data Cleaning & Transformation (Transform Phase)</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                The core of the ETL flow converts inconsistent, duplicate, and fragmented datasets into verified, clean, and analytical-ready data stores.
              </p>
            </div>

            {/* Ingestion Objective Callout */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-5 shadow-xs">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-indigo-600" /> Transform Stage Mandate
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Operational datasets are naturally messy. This phase applies a strict sequential series of transformations using <strong>Pandas</strong> and <strong>NumPy</strong> to resolve schema nulls, remove duplicates, standardise date shapes, filter business violations, and engineer derived calculations (such as total transaction value and customer margins).
              </p>
            </div>

            {/* Sequential pipeline diagram */}
            <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-4 shadow-xs">
              <h3 className="text-xs font-bold text-slate-850 uppercase tracking-wider">Sequential Transformation Workflow</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 text-center text-[10px] font-semibold">
                {[
                  { title: '1. Load', subtitle: 'df.read_csv()' },
                  { title: '2. Fill Nulls', subtitle: '.fillna()' },
                  { title: '3. Dedup', subtitle: '.drop_duplicates()' },
                  { title: '4. Format Casing', subtitle: '.str.title()' },
                  { title: '5. Date Cast', subtitle: 'pd.to_datetime()' },
                  { title: '6. Check Rules', subtitle: 'df[Qty > 0]' },
                  { title: '7. Features', subtitle: 'Qty * Price' },
                  { title: '8. Save', subtitle: '.to_csv()' }
                ].map((s, idx) => (
                  <div key={idx} className="bg-white p-2.5 rounded-lg border border-slate-200 flex flex-col justify-center items-center gap-1 shadow-xs">
                    <span className="text-indigo-600 font-bold">{s.title}</span>
                    <span className="text-[8px] text-slate-400 font-mono">{s.subtitle}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* RAW VS CLEANED COMPARISON WORKBENCH */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white">
              <div className="bg-slate-50 px-4.5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Before / After Interactive Dataset Workspace</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Toggle states to observe real-world data cleansing results</p>
                </div>
                <div className="flex bg-slate-100 p-0.5 rounded-md border border-slate-200 select-none">
                  <button
                    onClick={() => setViewDataType('raw')}
                    className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
                      viewDataType === 'raw'
                        ? 'bg-red-500 text-white shadow-xs cursor-pointer'
                        : 'text-slate-600 hover:text-slate-800 cursor-pointer'
                    }`}
                  >
                    Raw Messy Data
                  </button>
                  <button
                    onClick={() => setViewDataType('cleaned')}
                    className={`px-3 py-1 rounded text-xs font-bold transition flex items-center gap-1.5 ${
                      viewDataType === 'cleaned'
                        ? 'bg-emerald-600 text-white shadow-xs cursor-pointer'
                        : 'text-slate-600 hover:text-slate-800 cursor-pointer'
                    }`}
                  >
                    Cleaned & Standardized
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-4">
                {viewDataType === 'raw' ? (
                  <div className="space-y-3.5">
                    <div className="bg-red-50/50 border border-red-100 rounded-lg p-3 text-xs text-red-800 space-y-1">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-red-700 flex items-center gap-1">⚠ Critical Raw Issues Found (5 rows)</span>
                      <p className="text-red-600 leading-relaxed text-[11px]">
                        The raw table contains missing customer values (row 1003), duplicates (row 1004), inconsistent date formats, and negative quantities (impossible purchases).
                      </p>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-xs text-slate-600">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                            <th className="p-2.5 font-bold">Order_ID</th>
                            <th className="p-2.5 font-bold">Customer</th>
                            <th className="p-2.5 font-bold">Product</th>
                            <th className="p-2.5 font-bold">Quantity</th>
                            <th className="p-2.5 font-bold">Price</th>
                            <th className="p-2.5 font-bold">Date</th>
                            <th className="p-2.5 font-bold text-right">Detected Errors</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rawOrdersSample.map((row, idx) => (
                            <tr key={idx} className="border-b border-slate-150 hover:bg-slate-50">
                              <td className="p-2.5 font-mono">{row.id}</td>
                              <td className="p-2.5">
                                {row.customer === '' ? (
                                  <span className="text-red-500 font-semibold italic bg-red-50 px-1 rounded">[EMPTY]</span>
                                ) : row.customer === 'rahul' ? (
                                  <span className="text-amber-600 font-semibold bg-amber-50 px-1 rounded">rahul</span>
                                ) : row.customer}
                              </td>
                              <td className="p-2.5 font-mono">{row.product}</td>
                              <td className="p-2.5">
                                {parseInt(row.quantity) < 0 ? (
                                  <span className="text-red-500 font-bold bg-red-50 px-1 rounded">{row.quantity}</span>
                                ) : row.quantity}
                              </td>
                              <td className="p-2.5 font-mono">{row.price}</td>
                              <td className="p-2.5">
                                {row.date === '1-7-26' || row.date === 'July 2' ? (
                                  <span className="text-amber-600 font-semibold bg-amber-50 px-1 rounded">{row.date}</span>
                                ) : row.date}
                              </td>
                              <td className="p-2.5 text-right">
                                <div className="flex gap-1 justify-end">
                                  {row.issues.map((issue, i) => (
                                    <span key={i} className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-100 text-red-700 border border-red-200">
                                      {issue}
                                    </span>
                                  ))}
                                  {row.issues.length === 0 && (
                                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500">None</span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5 animate-fade-in">
                    <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-3 text-xs text-emerald-800 space-y-1">
                      <span className="font-bold uppercase tracking-wider text-[10px] text-emerald-700 flex items-center gap-1">✓ Cleansed & Transformed Table Output</span>
                      <p className="text-emerald-600 leading-relaxed text-[11px]">
                        Null values resolved as 'Unknown', strings capitalized/standardized, invalid negative rows dropped, dates normalized, and <strong>Revenue column engineered</strong>.
                      </p>
                    </div>

                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-xs text-slate-600">
                        <thead>
                          <tr className="bg-emerald-50/50 border-b border-slate-200 text-slate-700">
                            <th className="p-2.5 font-bold">Order_ID</th>
                            <th className="p-2.5 font-bold">Customer</th>
                            <th className="p-2.5 font-bold">Product</th>
                            <th className="p-2.5 font-bold">Quantity</th>
                            <th className="p-2.5 font-bold">Price</th>
                            <th className="p-2.5 font-bold">Date</th>
                            <th className="p-2.5 font-bold text-indigo-700 text-right">Revenue (Derived)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cleanedOrdersSample.map((row, idx) => (
                            <tr key={idx} className="border-b border-slate-150 hover:bg-slate-50">
                              <td className="p-2.5 font-mono">{row.id}</td>
                              <td className="p-2.5 font-semibold text-slate-800">{row.customer}</td>
                              <td className="p-2.5 font-mono">{row.product}</td>
                              <td className="p-2.5 font-mono">{row.quantity}</td>
                              <td className="p-2.5 font-mono">₹{row.price.toLocaleString()}</td>
                              <td className="p-2.5 font-mono font-semibold text-emerald-700">{row.date}</td>
                              <td className="p-2.5 font-mono font-bold text-indigo-700 text-right">₹{row.revenue.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* INTERACTIVE TWELVE-STEP GUIDE STEPPER */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Stepper menu */}
              <div className="lg:col-span-4 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200 max-h-[460px] overflow-y-auto">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-2.5 py-1 select-none">Transformation Stages</span>
                {transformSteps.map(step => (
                  <button
                    key={step.id}
                    onClick={() => setSelectedTransformStep(step.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                      selectedTransformStep === step.id
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    <span>{step.title}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-65" />
                  </button>
                ))}
              </div>

              {/* Step code and detail */}
              <div className="lg:col-span-8 flex flex-col justify-between border border-slate-200 rounded-xl overflow-hidden bg-white">
                {(() => {
                  const step = transformSteps.find(s => s.id === selectedTransformStep)!;
                  return (
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 font-mono">{step.title}</span>
                        <button
                          onClick={() => handleCopy(step.code, `step_${step.id}`)}
                          className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedText === `step_${step.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy block
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-4 flex-1">
                        <p className="text-xs leading-relaxed text-slate-600 mb-4">{step.desc}</p>
                        <pre className="bg-slate-900 text-slate-300 p-3 rounded-lg font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
                          {step.code}
                        </pre>
                      </div>

                      <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 text-[11px] text-slate-500 font-medium">
                        * In standard production, this operates within the file <code className="font-mono bg-slate-100 px-1 text-indigo-600 rounded">etl/transform.py</code>.
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>

            {/* Why This Step Matters Summary Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Business Impact of Data Cleansing</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                      <th className="p-3 font-bold w-1/3">Raw Data Issue</th>
                      <th className="p-3 font-bold w-2/3">Potential Business Impact</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    <tr>
                      <td className="p-3 font-semibold text-slate-800">Duplicate orders</td>
                      <td className="p-3 text-slate-600">Double counts sales metrics, causing reported business revenue to appear higher than reality.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-800">Missing customer names</td>
                      <td className="p-3 text-slate-600">Creates severe blind spots in CRM segment models and incomplete regional user profiling reports.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-800">Mixed date formats</td>
                      <td className="p-3 text-slate-600">Invalidates chronological grouping routines, completely breaking MoM charts and daily KPI trends.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-slate-800">Negative prices or quantities</td>
                      <td className="p-3 text-slate-600">Forces profit and volume equations into negative boundaries, producing corrupt gross profit indicators.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* DATA QUALITY REPORT LOG */}
            <div className="border border-slate-200 rounded-xl p-5 bg-slate-900 text-slate-300 space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-4 h-4 text-indigo-400" /> Pipeline Data Validation Log Report
                </h4>
                <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">log_output.txt</span>
              </div>
              <div className="font-mono text-xs text-slate-400 space-y-1">
                <p>Total Records: <span className="text-slate-200 font-bold">100000</span></p>
                <p className="text-amber-400">Missing Values Fixed: <span className="font-bold">523</span></p>
                <p className="text-amber-400">Duplicate Records Removed: <span className="font-bold">184</span></p>
                <p className="text-red-400">Invalid Prices Removed: <span className="font-bold">21</span></p>
                <p className="text-red-400">Negative Quantity Removed: <span className="font-bold">9</span></p>
                <div className="h-[1px] bg-slate-800 my-2" />
                <p className="text-emerald-400 font-bold">✓ Successful Records Loaded: 99263 (99.26% pass rate)</p>
              </div>
            </div>

          </div>
        )}

        {/* ==================== STEP 3: LOAD CLEAN DATA INTO SQL DATABASE (LOAD PHASE) ==================== */}
        {activeTab === 'load' && (
          <div className="space-y-6 animate-fade-in text-slate-750">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">ETL Pipeline Part 3</span>
                <span className="text-xs text-slate-400">Load Stage</span>
              </div>
              <h2 className="text-md sm:text-lg font-bold text-slate-900 uppercase tracking-tight mt-1">Step 3: Load Clean Data into SQL Database (Load Phase)</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Relational bulk-loading inserts sanitized, structured CSV records into a multi-table star schema. Proper index keys, constraint triggers, and atomic transaction logs ensure high-performance downstream Power BI analytics.
              </p>
            </div>

            {/* Ingestion Objective Callout */}
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 border border-slate-200 rounded-xl p-5 shadow-xs">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2 mb-2">
                <Compass className="w-4 h-4 text-indigo-600" /> Relational Database Mandate
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                While CSV files are highly portable for raw staging, they lack relational guardrails. By loading cleaned datasets into <strong>PostgreSQL (or AWS RDS PostgreSQL)</strong>, we construct schema boundaries that enforce reference checks, accelerate queries via indexing, enable multi-user access, and provide high-speed analytical joins.
              </p>
            </div>

            {/* LIVE SYSTEM CONNECTION & BULK LOAD PIPELINE WORKSPACE */}
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-xs bg-white">
              <div className="bg-slate-50 px-4.5 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Interactive ETL Ingestion & Database Sync Workspace</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Initialize connections and trigger relational load executions to simulate real-world ETL transactions.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={triggerDbConnectionSimulation}
                    disabled={dbConnectionStatus === 'connecting' || dbConnectionStatus === 'connected'}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition flex items-center gap-1.5 ${
                      dbConnectionStatus === 'connected'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold cursor-not-allowed'
                        : dbConnectionStatus === 'connecting'
                        ? 'bg-amber-100 text-amber-700 font-semibold animate-pulse'
                        : 'bg-slate-900 text-white hover:bg-slate-800 cursor-pointer shadow-xs'
                    }`}
                  >
                    <span className={`w-2 h-2 rounded-full ${
                      dbConnectionStatus === 'connected' ? 'bg-emerald-500' : dbConnectionStatus === 'connecting' ? 'bg-amber-500 animate-ping' : 'bg-slate-400'
                    }`} />
                    {dbConnectionStatus === 'connected' ? 'PostgreSQL Connected' : dbConnectionStatus === 'connecting' ? 'Connecting...' : 'Connect DB'}
                  </button>

                  <button
                    onClick={runEtlLoadSimulation}
                    disabled={activeEtlSimulation}
                    className={`px-4 py-1.5 rounded text-xs font-bold transition flex items-center gap-1.5 ${
                      activeEtlSimulation
                        ? 'bg-indigo-100 text-indigo-700 font-semibold cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer shadow-xs'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {activeEtlSimulation ? 'Bulk Loading...' : 'Execute Ingestion'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-0">
                {/* Connection Details Panel */}
                <div className="md:col-span-4 p-4 border-r border-slate-200 bg-slate-50/50 space-y-4 text-xs">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Target Database Server</span>
                    <div className="mt-1 font-mono text-[11px] bg-slate-100 p-2 rounded text-slate-700 border border-slate-200 break-all leading-tight">
                      postgresql://admin:***@mydb.business.rds.amazonaws.com:5432/business_dashboard
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Target Schemas Volume</span>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-white border border-slate-200 p-2 rounded-lg">
                        <div className="text-md font-extrabold text-slate-800">50K</div>
                        <div className="text-[9px] text-slate-400 font-semibold">CUSTOMERS</div>
                      </div>
                      <div className="bg-white border border-slate-200 p-2 rounded-lg">
                        <div className="text-md font-extrabold text-slate-800">100K</div>
                        <div className="text-[9px] text-slate-400 font-semibold">ORDERS</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-indigo-50 border border-indigo-100 p-3 rounded-lg space-y-1">
                    <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider">Bulk Loader Settings</span>
                    <p className="text-[11px] leading-relaxed text-indigo-700">
                      Ingestion relies on SQLAlchemy core connection pooling paired with Pandas multi-row cursor bindings for optimal AWS RDS throughput.
                    </p>
                  </div>
                </div>

                {/* Pipeline Live Terminal Output */}
                <div className="md:col-span-8 p-4 bg-slate-900 text-slate-300 font-mono text-xs min-h-[250px] max-h-[300px] overflow-y-auto flex flex-col justify-between">
                  <div className="space-y-1 w-full">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-2">
                      <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                        <Terminal className="w-3.5 h-3.5 text-indigo-400" /> Ingestion Terminal Monitor
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">pipeline_load.log</span>
                    </div>
                    {simulationLog.length === 0 ? (
                      <p className="text-slate-500 italic text-[11px]">No active ingestion running. Trigger \'Execute Ingestion\' to load clean files into SQL.</p>
                    ) : (
                      simulationLog.map((log, index) => (
                        <p key={index} className={`text-[11px] leading-relaxed ${
                          log.startsWith('✓') || log.includes('Success') ? 'text-emerald-400' : log.startsWith('->') ? 'text-slate-400 pl-4' : 'text-slate-300'
                        }`}>
                          {log}
                        </p>
                      ))
                    )}
                  </div>
                  {activeEtlSimulation && (
                    <div className="mt-4 flex items-center gap-2 text-indigo-400 text-[10px] font-bold animate-pulse">
                      <Circle className="w-2.5 h-2.5 fill-current animate-ping" />
                      PIPELINE RUNNING - STREAMING DATASETS TO TARGET RDS POSTGRES
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* INTERACTIVE STAR SCHEMA SCHEMA EXPLORER */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Normalized Database Star Schema Tables</h3>
                  <p className="text-[10px] text-slate-400">Select any schema table to inspect columns, constraints, and sample tuples</p>
                </div>
                <div className="flex flex-wrap gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 max-w-max select-none">
                  {Object.keys(normalizedTables).map(key => (
                    <button
                      key={key}
                      onClick={() => setSelectedLoadTable(key)}
                      className={`px-2 py-1 rounded text-[10px] font-bold transition cursor-pointer ${
                        selectedLoadTable === key
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {normalizedTables[key as keyof typeof normalizedTables].name}
                    </button>
                  ))}
                </div>
              </div>

              {(() => {
                const tbl = normalizedTables[selectedLoadTable as keyof typeof normalizedTables];
                return (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-xs">
                    
                    {/* Columns Metadata */}
                    <div className="lg:col-span-5 p-4 bg-slate-50 border-r border-slate-200 space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                          <Database className="w-3.5 h-3.5 text-indigo-600" /> Table: {tbl.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{tbl.desc}</p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">DDL Column Definitions</span>
                        <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                          <table className="w-full text-left text-[11px]">
                            <thead>
                              <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                                <th className="p-2 font-bold">Column</th>
                                <th className="p-2 font-bold">Type</th>
                                <th className="p-2 font-bold">Constraint</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-150 text-slate-700 font-mono">
                              {tbl.columns.map((col, idx) => (
                                <tr key={idx} className="hover:bg-slate-50">
                                  <td className="p-2 font-semibold text-indigo-950">{col.name}</td>
                                  <td className="p-2 text-slate-600 text-[10px]">{col.type}</td>
                                  <td className="p-2 text-amber-700 text-[9px] font-semibold">{col.constraint || 'None'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>

                    {/* Clean Sample Records Data */}
                    <div className="lg:col-span-7 p-4 space-y-3">
                      <div>
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">Clean Database Ingestion Tuples Preview</h4>
                        <p className="text-[10px] text-slate-400">Verifiably clean rows loaded during pipeline transition</p>
                      </div>

                      <div className="overflow-x-auto border border-slate-200 rounded-lg">
                        <table className="w-full text-left text-[11px] text-slate-600">
                          <thead>
                            <tr className="bg-indigo-50/50 border-b border-slate-200 text-slate-700">
                              {tbl.columns.slice(0, 5).map((col, idx) => (
                                <th key={idx} className="p-2.5 font-bold">{col.name}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {tbl.sample.map((row, idx) => (
                              <tr key={idx} className="border-b border-slate-150 hover:bg-slate-50">
                                {tbl.columns.slice(0, 5).map((col, cIdx) => (
                                  <td key={cIdx} className="p-2.5 font-mono text-[10.5px]">
                                    {row[col.name as keyof typeof row] !== undefined
                                      ? typeof row[col.name as keyof typeof row] === 'number'
                                        ? '₹' + row[col.name as keyof typeof row].toLocaleString()
                                        : String(row[col.name as keyof typeof row])
                                      : 'NULL'}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="text-[10px] bg-slate-50 border border-slate-200 text-slate-500 rounded p-2 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>All rows adhere strictly to standard CJS/ESM relational integrity rules prior to warehouse commitment.</span>
                      </div>
                    </div>

                  </div>
                );
              })()}
            </div>

            {/* INTERACTIVE TEN-STEP LOAD SEQUENCE STEPPER */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Stepper menu */}
              <div className="lg:col-span-4 space-y-1 bg-slate-50 p-2.5 rounded-xl border border-slate-200 max-h-[460px] overflow-y-auto font-sans">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-2.5 py-1 select-none font-sans">Sequential Ingestion Phases</span>
                {loadSteps.map(step => (
                  <button
                    key={step.id}
                    onClick={() => setSelectedLoadStep(step.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                      selectedLoadStep === step.id
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                    }`}
                  >
                    <span>{step.title}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-65" />
                  </button>
                ))}
              </div>

              {/* Step code and detail */}
              <div className="lg:col-span-8 flex flex-col justify-between border border-slate-200 rounded-xl overflow-hidden bg-white font-sans">
                {(() => {
                  const step = loadSteps.find(s => s.id === selectedLoadStep)!;
                  return (
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700 font-mono">{step.title}</span>
                        <button
                          onClick={() => handleCopy(step.code, `load_${step.id}`)}
                          className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedText === `load_${step.id}` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Copy block
                            </>
                          )}
                        </button>
                      </div>

                      <div className="p-4 flex-1">
                        <p className="text-xs leading-relaxed text-slate-600 mb-4">{step.desc}</p>
                        <pre className="bg-slate-900 text-slate-300 p-3 rounded-lg font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
                          {step.code}
                        </pre>
                      </div>

                      <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 text-[11px] text-slate-500 font-medium">
                        * Production loading sequence operates in the file <code className="font-mono bg-slate-100 px-1 text-indigo-600 rounded">etl/load.py</code>.
                      </div>
                    </div>
                  );
                })()}
              </div>

            </div>

            {/* DATA INTEGRITY CONSTRAINT CHECK SANDBOX */}
            <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" /> Referential Integrity Validation Sandbox
                  </h3>
                  <p className="text-[11px] text-slate-500">Run direct checks to verify there are zero orphaned records in the star schema.</p>
                </div>
                <button
                  onClick={runIntegrityCheckSimulation}
                  className="px-4 py-1.5 rounded text-xs font-bold bg-slate-950 text-white hover:bg-slate-800 transition shadow-xs cursor-pointer"
                >
                  Verify Integrity Constraints
                </button>
              </div>

              {integrityCheckRun && (
                <div className="bg-white border border-slate-200 p-3 rounded-lg text-xs space-y-2 font-mono animate-fade-in">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider font-sans">Integrity Test Results</span>
                  <p className="text-emerald-700 font-bold text-[11px] leading-relaxed">{integrityCheckResult}</p>
                  <pre className="bg-slate-900 text-slate-400 p-2.5 rounded text-[10px] leading-relaxed border border-slate-800">
                    {`SELECT COUNT(*)\nFROM Orders\nWHERE Customer_ID NOT IN (SELECT Customer_ID FROM Customers);\n-- Output: 0 rows (SUCCESS)`}
                  </pre>
                </div>
              )}
            </div>

            {/* Why This Step Matters Summary Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider font-sans">Why Do We Need A Relational SQL Database?</h3>
              <div className="overflow-x-auto border border-slate-200 rounded-xl bg-white shadow-xs">
                <table className="w-full text-left text-xs font-sans">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-700">
                      <th className="p-3 font-bold w-1/4">Operational Metric</th>
                      <th className="p-3 font-bold w-3/8 text-red-700 bg-red-50/20 font-sans">Staging CSV Files (Raw)</th>
                      <th className="p-3 font-bold w-3/8 text-emerald-700 bg-emerald-50/20 font-sans">Relational SQL Database</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-slate-600 font-sans">
                    <tr>
                      <td className="p-3 font-bold text-slate-800">Search Speed</td>
                      <td className="p-3">O(N) full-table file scan; extremely slow as datasets grow beyond 10k rows.</td>
                      <td className="p-3 font-semibold text-slate-800 bg-emerald-50/10">O(log N) fast B-tree indexes; immediate lookup across millions of columns.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-800">Complex Joins</td>
                      <td className="p-3">Requires loading entire tables into Pandas; high memory overhead and complex merging.</td>
                      <td className="p-3 font-semibold text-slate-800 bg-emerald-50/10">Fast native SQL joins compiled by optimizer for ultra-low database footprint.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-800">Concurrency</td>
                      <td className="p-3">File-locking limitations; only one process or user can read/write cleanly.</td>
                      <td className="p-3 font-semibold text-slate-800 bg-emerald-50/10">ACID compliance; thousands of users and automated BI connectors reading simultaneously.</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-800">Data Integrity</td>
                      <td className="p-3">Zero constraints; files can easily receive duplicate rows, typos, and mismatched data types.</td>
                      <td className="p-3 font-semibold text-slate-800 bg-emerald-50/10">Primary/Foreign key triggers; strictly blocks bad data from entry.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* WHAT COMES NEXT PANEL */}
            <div className="bg-indigo-900 text-indigo-100 rounded-xl p-5 shadow-md flex items-center justify-between gap-5 flex-wrap sm:flex-nowrap">
              <div className="space-y-1.5 font-sans">
                <span className="text-[10px] bg-indigo-800 text-indigo-300 font-bold px-2 py-0.5 rounded uppercase tracking-wider">UP NEXT</span>
                <h4 className="text-md font-bold text-white uppercase tracking-tight">Step 4: SQL Analysis & Query Optimization</h4>
                <p className="text-xs text-indigo-200 leading-relaxed">
                  Now that our databases are loaded and verified, the next step builds optimized queries, database views, and indexes to calculate key business metrics and drive rapid Power BI visualization components.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('optimization')}
                className="bg-white text-indigo-900 hover:bg-indigo-50 font-bold text-xs px-4 py-2.5 rounded-lg transition shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                Go to Step 4 <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* ==================== 2. ER DIAGRAM & SCHEMA ==================== */}
        {activeTab === 'erd' && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight">Dimensional Star Schema Model</h2>
              <p className="text-xs text-slate-400 mt-1">High-performance warehouse indexing schema relationships</p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5 bg-slate-50 space-y-4 shadow-xs">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Dimensional Layout Structure</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Dim Table 1 */}
                <div className="bg-white border border-slate-200 rounded-lg p-3">
                  <div className="font-bold text-slate-800 border-b border-slate-150 pb-1.5 mb-2 font-mono">dim_customers</div>
                  <ul className="space-y-1 font-mono text-[10px] text-slate-500">
                    <li className="text-indigo-600 font-bold">customer_id [PK]</li>
                    <li>name (VARCHAR)</li>
                    <li>email (VARCHAR)</li>
                    <li>region (VARCHAR)</li>
                    <li>tier (VARCHAR)</li>
                  </ul>
                </div>

                {/* Fact Table */}
                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 md:scale-105 shadow-sm">
                  <div className="font-bold text-indigo-800 border-b border-indigo-150 pb-1.5 mb-2 font-mono">fact_orders</div>
                  <ul className="space-y-1 font-mono text-[10px] text-indigo-700">
                    <li className="text-indigo-900 font-bold">order_id [PK]</li>
                    <li className="font-semibold">customer_id [FK]</li>
                    <li className="font-semibold">product_id [FK]</li>
                    <li>order_date (DATE)</li>
                    <li>quantity (INT)</li>
                    <li className="font-bold">total_amount (DECIMAL)</li>
                    <li>status (VARCHAR)</li>
                  </ul>
                </div>

                {/* Dim Table 2 */}
                <div className="bg-white border border-slate-200 rounded-lg p-3">
                  <div className="font-bold text-slate-800 border-b border-slate-150 pb-1.5 mb-2 font-mono">dim_products</div>
                  <ul className="space-y-1 font-mono text-[10px] text-slate-500">
                    <li className="text-indigo-600 font-bold">product_id [PK]</li>
                    <li>name (VARCHAR)</li>
                    <li>category (VARCHAR)</li>
                    <li className="font-semibold">supplier_id [FK]</li>
                    <li>price (DECIMAL)</li>
                    <li>cost (DECIMAL)</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Primary Star Model Architecture</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                To maximize analytical performance within Power BI and PostgreSQL queries, we design a denormalized **Star Schema**. The central fact table (`orders`) is populated with foreign key vectors connecting immediately to dimensional lookups (`customers`, `products`, `suppliers`), dropping relational joins count to absolute minimum.
              </p>
            </div>
          </div>
        )}

        {/* ==================== 3. SETUP & DEPLOYMENT ==================== */}
        {activeTab === 'setup' && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight">Deployment & Connection Guide</h2>
              <p className="text-xs text-slate-400 mt-1">Booting database and mounting dashboard connections</p>
            </div>

            <div className="space-y-4 text-xs">
              
              {/* Docker section */}
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 shadow-xs">
                <h3 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" /> 1. Boot Local Stack (Docker Compose)
                </h3>
                <p className="text-slate-500 mb-3 leading-relaxed">
                  The stack bundles preconfigured database engine credentials ready to run staging schema.
                </p>
                <pre className="bg-slate-900 text-slate-300 p-3 rounded font-mono text-[10px] overflow-x-auto">
                  {`# Start the database container in the background
docker-compose up -d

# Verify Postgres is listening
docker ps`}
                </pre>
              </div>

              {/* ETL execution section */}
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 shadow-xs">
                <h3 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" /> 2. Run Python Transformation Job
                </h3>
                <p className="text-slate-500 mb-3 leading-relaxed">
                  Execute the modular pipeline script which sanitizes records and populates target tables.
                </p>
                <pre className="bg-slate-900 text-slate-300 p-3 rounded font-mono text-[10px] overflow-x-auto">
                  {`# Install required libraries
pip install -r requirements.txt

# Execute data pipeline
python etl/pipeline.py`}
                </pre>
              </div>

              {/* Connecting Power BI */}
              <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 shadow-xs">
                <h3 className="font-bold text-slate-800 flex items-center gap-1.5 mb-1.5">
                  <span className="w-2 h-2 rounded-full bg-indigo-500" /> 3. Wire up Power BI Desktop Client
                </h3>
                <ol className="list-decimal pl-4 space-y-1.5 text-slate-550 mt-2 leading-relaxed">
                  <li>Launch Power BI Desktop client.</li>
                  <li>Click **Get Data** and select **PostgreSQL Database**.</li>
                  <li>Enter Server: <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono text-slate-800">localhost:5432</code> and Database: <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono text-slate-800">bi_dw</code></li>
                  <li>Select **DirectQuery** to support real-time sub-second charts refresh.</li>
                  <li>Provide database credentials: Username: <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono text-slate-800">bi_admin</code>, Password: <code className="bg-slate-100 px-1 py-0.5 rounded text-[10px] font-mono text-slate-800">secured_pwd</code></li>
                </ol>
              </div>

            </div>
          </div>
        )}

        {/* ==================== 4. STEP 4: SQL ANALYSIS & OPTIMIZATION ==================== */}
        {activeTab === 'optimization' && (
          <div className="space-y-6 animate-fade-in text-xs">
            
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Step 4: SQL Analysis & Query Optimization
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Translate millions of raw transactions into fast, high-performance BI reporting aggregates using Postgres.
                </p>
              </div>
              
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-lg text-[11px] font-medium self-start">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
                DirectQuery Pipeline Live
              </div>
            </div>

            {/* Introduction and Objective banner */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                  1. Structured Queries
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Avoid Excel limits by querying relational tables directly. Aggregate raw events into clean KPI metrics.
                </p>
              </div>
              <div className="space-y-1 border-y md:border-y-0 md:border-x border-slate-200 py-3 md:py-0 md:px-4">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  2. Materialized Views
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Build pre-joined virtual tables. Simplify direct connections for Power BI, guaranteeing schema persistence.
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <Zap className="w-3.5 h-3.5 text-slate-500" />
                  3. Index & Speed
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Utilize B-Tree indexes on keys and filters. Speed up analytical DirectQueries from seconds to milliseconds.
                </p>
              </div>
            </div>

            {/* Stepper with Step Selection & Code Panel */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              
              {/* Left Column: 15-step Stepper list */}
              <div className="lg:col-span-4 space-y-1.5 max-h-[500px] overflow-y-auto pr-2 border-r border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-1 mb-2">
                  SQL Development Cycle
                </span>
                {optimizationSteps.map((step) => {
                  const isSelected = selectedOptimizationStep === step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => {
                        setSelectedOptimizationStep(step.id);
                        setQuerySimulationRun(false);
                        setQuerySimulationLog([]);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-all border flex items-center justify-between text-[11px] font-medium ${
                        isSelected
                          ? 'bg-amber-50/75 border-amber-200 text-amber-900 shadow-2xs font-bold'
                          : 'bg-white border-slate-100 hover:border-slate-300 text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span className="truncate">{step.title}</span>
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform ${isSelected ? 'translate-x-0.5 text-amber-500' : 'text-slate-300'}`} />
                    </button>
                  );
                })}
              </div>

              {/* Right Column: Code Viewer, Explanation and Simulation Panel */}
              <div className="lg:col-span-8 space-y-4">
                
                {/* Active Step Meta Info */}
                {(() => {
                  const activeStep = optimizationSteps.find(s => s.id === selectedOptimizationStep)!;
                  return (
                    <div className="space-y-4">
                      
                      {/* Step Title & Desc */}
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                          Current Step Purpose
                        </span>
                        <h4 className="font-bold text-slate-900 text-xs">{activeStep.title}</h4>
                        <p className="text-slate-500 text-[11px] mt-1 leading-relaxed">{activeStep.desc}</p>
                      </div>

                      {/* SQL Code block */}
                      <div className="relative border border-slate-200 rounded-lg overflow-hidden shadow-xs">
                        <div className="bg-slate-800 text-slate-300 px-3 py-2 flex items-center justify-between font-sans">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500" />
                            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
                            <span className="text-[10px] font-mono text-slate-400 ml-2">postgresql_analytics.sql</span>
                          </div>
                          
                          <button
                            onClick={() => handleCopy(activeStep.code, activeStep.id)}
                            className="p-1 hover:bg-slate-700 rounded text-slate-400 hover:text-slate-200 transition"
                            title="Copy Code"
                          >
                            {copiedText === activeStep.id ? (
                              <Check className="w-3.5 h-3.5 text-green-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                        
                        <pre className="p-4 bg-slate-900 text-amber-100 font-mono text-[11px] overflow-x-auto leading-relaxed max-h-[220px]">
                          <code>{activeStep.code}</code>
                        </pre>
                      </div>

                      {/* Simulation Execution Controls */}
                      <div className="flex items-center justify-between gap-3 p-3 bg-amber-50/50 border border-amber-100 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Terminal className="w-4 h-4 text-amber-600" />
                          <span className="text-[11px] text-slate-600 leading-snug">
                            Simulate executing this database transaction query planner on the PostgreSQL cluster.
                          </span>
                        </div>
                        <button
                          onClick={runQuerySimulation}
                          disabled={activeQuerySimulation}
                          className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold px-4 py-1.5 rounded-md flex items-center gap-1.5 shadow-sm text-[11px] transition shrink-0 cursor-pointer"
                        >
                          {activeQuerySimulation ? (
                            <>
                              <span className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full" />
                              Running...
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current" />
                              Run Query
                            </>
                          )}
                        </button>
                      </div>

                      {/* Simulated Execution Output Console */}
                      {querySimulationRun && (
                        <div className="border border-slate-200 rounded-lg overflow-hidden shadow-xs space-y-3 p-3 bg-white">
                          <span className="font-bold text-slate-800 text-[11px] block">
                            Query Plan Execution Output Console:
                          </span>
                          
                          {/* Log terminal */}
                          <div className="bg-slate-950 text-slate-400 p-3 rounded font-mono text-[10px] space-y-1.5 max-h-[140px] overflow-y-auto border border-slate-800">
                            {querySimulationLog.map((log, idx) => (
                              <div key={idx} className="flex gap-2 items-start">
                                <span className="text-slate-600 select-none">&gt;</span>
                                <span className={log.startsWith('✓') ? 'text-emerald-400 font-bold' : log.startsWith('PostgreSQL') ? 'text-blue-300' : 'text-slate-300'}>{log}</span>
                              </div>
                            ))}
                            {activeQuerySimulation && (
                              <div className="animate-pulse text-amber-400 flex items-center gap-1">
                                <span>●</span> Running calculations...
                              </div>
                            )}
                          </div>

                          {/* Data-grid mapping output results when completed */}
                          {!activeQuerySimulation && querySimulationLog.length > 0 && (
                            <div className="space-y-2 animate-fade-in pt-1 border-t border-slate-100">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                Tuples Result Grid ({activeStep.rows.length} rows fetched)
                              </span>
                              
                              <div className="border border-slate-150 rounded-lg overflow-hidden">
                                <table className="w-full text-left text-[11px] border-collapse bg-slate-50/50">
                                  <thead>
                                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                                      {activeStep.headers.map((hdr, hidx) => (
                                        <th key={hidx} className="px-3 py-2 font-bold select-none">{hdr}</th>
                                      ))}
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {activeStep.rows.map((row, ridx) => (
                                      <tr key={ridx} className="border-b border-slate-150 last:border-b-0 hover:bg-slate-50 transition bg-white">
                                        {activeStep.headers.map((hdr, cidx) => (
                                          <td key={cidx} className="px-3 py-2 text-slate-600 font-mono">{String(row[hdr] ?? '')}</td>
                                        ))}
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                        </div>
                      )}

                    </div>
                  );
                })()}

              </div>

            </div>

          </div>
        )}

        {/* ==================== 5. STEP 5: POWER BI DASHBOARDS ==================== */}
        {activeTab === 'powerbi' && (
          <div className="space-y-6 animate-fade-in text-xs">
            
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-500" />
                  Step 5: Interactive Power BI Dashboards
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Connect direct analytical databases to create highly responsive, dynamic executive visualizations.
                </p>
              </div>
              
              <div className="flex items-center gap-2 bg-indigo-50 border border-indigo-200 text-indigo-800 px-3 py-1.5 rounded-lg text-[11px] font-medium self-start">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                DirectQuery Active
              </div>
            </div>

            {/* Ingestion Objective Callout */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <Database className="w-3.5 h-3.5 text-slate-500" />
                  1. Server Connection
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Establish live DirectQuery channels to AWS RDS or cloud PostgreSQL clusters. Bypass memory size limits cleanly.
                </p>
              </div>
              <div className="space-y-1 border-y md:border-y-0 md:border-x border-slate-200 py-3 md:py-0 md:px-4">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <Sliders className="w-3.5 h-3.5 text-slate-500" />
                  2. DAX Formula Engine
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Implement Data Analysis Expressions (DAX) to build real-time financial, sales, and inventory KPIs.
                </p>
              </div>
              <div className="space-y-1">
                <span className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                  <TrendingUp className="w-3.5 h-3.5 text-slate-500" />
                  3. Executive Insights
                </span>
                <p className="text-slate-500 text-[11px] leading-relaxed">
                  Empower corporate leadership with interactive slicers, deep hierarchical drill-downs, and automated alerts.
                </p>
              </div>
            </div>

            {/* Stepper Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              
              {/* Stepper side list */}
              <div className="lg:col-span-4 space-y-1.5 max-h-[500px] overflow-y-auto pr-2 border-r border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-1 mb-2">
                  BI Dashboard Workflow
                </span>
                {powerBiSteps.map((step) => {
                  const isSelected = selectedPowerBiStep === step.id;
                  return (
                    <button
                      key={step.id}
                      onClick={() => {
                        setSelectedPowerBiStep(step.id);
                        setDaxSimulationRun(false);
                        setDaxSimulationLog([]);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-all border flex items-center justify-between text-[11px] font-medium ${
                        isSelected
                          ? 'bg-amber-50/75 border-amber-200 text-amber-900 shadow-2xs font-bold'
                          : 'bg-white border-slate-100 hover:border-slate-300 text-slate-600 hover:text-slate-950'
                      }`}
                    >
                      <span className="truncate">{step.title}</span>
                      <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform ${isSelected ? 'translate-x-0.5 text-amber-500' : 'text-slate-300'}`} />
                    </button>
                  );
                })}
              </div>

              {/* Step Content on right */}
              <div className="lg:col-span-8 space-y-4">
                {(() => {
                  const activeStep = powerBiSteps.find(s => s.id === selectedPowerBiStep)!;
                  return (
                    <div className="space-y-4">
                      
                      {/* Step description */}
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                          Step Explanation
                        </span>
                        <h4 className="font-bold text-slate-900 text-xs">{activeStep.title}</h4>
                        <p className="text-slate-500 text-[11px] mt-1 leading-relaxed">{activeStep.desc}</p>
                        <p className="text-slate-600 text-[11px] mt-2 bg-white border border-slate-250 p-2.5 rounded leading-relaxed">{activeStep.details}</p>
                      </div>

                      {/* Step-specific Interactive Simulators */}
                      
                      {/* 5.1 Connection Test Simulator */}
                      {activeStep.hasConnectionTest && (
                        <div className="border border-slate-200 rounded-lg p-4 bg-white shadow-xs space-y-3">
                          <span className="font-bold text-slate-800 text-[11px] block">
                            DirectQuery Firewall & Connection Hub
                          </span>
                          
                          <div className="grid grid-cols-2 gap-3 text-[10px]">
                            <div className="border border-slate-150 p-2 rounded bg-slate-50">
                              <span className="text-slate-400 uppercase font-bold tracking-wider block mb-0.5">DB SERVER IP</span>
                              <span className="font-mono font-bold text-slate-800">13.233.91.14</span>
                            </div>
                            <div className="border border-slate-150 p-2 rounded bg-slate-50">
                              <span className="text-slate-400 uppercase font-bold tracking-wider block mb-0.5">PORT / PROTOCOL</span>
                              <span className="font-mono font-bold text-slate-800">5432 / TCP (DirectQuery)</span>
                            </div>
                          </div>

                          <div className="flex justify-end">
                            <button
                              onClick={runPbiConnectionTest}
                              disabled={pbiConnectionState === 'checking'}
                              className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold px-4 py-1.5 rounded-md flex items-center gap-1.5 shadow-sm text-[11px] transition cursor-pointer"
                            >
                              {pbiConnectionState === 'checking' ? (
                                <>
                                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                  Verifying Gateway...
                                </>
                              ) : (
                                <>
                                  <Link2 className="w-3.5 h-3.5" />
                                  Test PostgreSQL Connection
                                </>
                              )}
                            </button>
                          </div>

                          {pbiConnectionLog.length > 0 && (
                            <div className="bg-slate-950 text-slate-400 p-3 rounded font-mono text-[10px] space-y-1 border border-slate-800 max-h-[140px] overflow-y-auto">
                              {pbiConnectionLog.map((log, idx) => (
                                <div key={idx} className="flex gap-2 items-start">
                                  <span className="text-slate-600 select-none">&gt;</span>
                                  <span className={log.startsWith('✓') ? 'text-emerald-400 font-bold' : 'text-slate-300'}>{log}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}

                      {/* 5.2 Relationship Integrity Verifier */}
                      {activeStep.hasRelationshipVerifier && (
                        <div className="border border-slate-200 rounded-lg p-4 bg-white shadow-xs space-y-4">
                          <span className="font-bold text-slate-800 text-[11px] block">
                            Star Schema Relationship Cardinality Analyzer
                          </span>
                          
                          <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2 font-mono text-[11px]">
                            <div className="flex justify-between items-center pb-2 border-b border-slate-200 text-slate-500 text-[10px] uppercase font-bold">
                              <span>Source Join Relationship</span>
                              <span>Cardinality</span>
                              <span>Status</span>
                            </div>
                            
                            <div className="flex justify-between items-center text-slate-700">
                              <span>Customers.Customer_ID ──&gt; Orders.Customer_ID</span>
                              <span className="text-indigo-600 font-bold">One-to-Many (1:N)</span>
                              <span className="text-emerald-600 font-bold flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> {pbiRelationshipVerified ? 'Verified' : 'Pending'}
                              </span>
                            </div>

                            <div className="flex justify-between items-center text-slate-700">
                              <span>Products.Product_ID ──&gt; Orders.Product_ID</span>
                              <span className="text-indigo-600 font-bold">One-to-Many (1:N)</span>
                              <span className="text-emerald-600 font-bold flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> {pbiRelationshipVerified ? 'Verified' : 'Pending'}
                              </span>
                            </div>

                            <div className="flex justify-between items-center text-slate-700">
                              <span>Inventory.Product_ID ──&gt; Products.Product_ID</span>
                              <span className="text-indigo-600 font-bold">One-to-One (1:1)</span>
                              <span className="text-emerald-600 font-bold flex items-center gap-1">
                                <CheckCircle className="w-3.5 h-3.5" /> {pbiRelationshipVerified ? 'Verified' : 'Pending'}
                              </span>
                            </div>
                          </div>

                          <div className="flex justify-between items-center">
                            <span className="text-[10px] text-slate-400">
                              Verify relationships to guarantee report cross-filtering.
                            </span>
                            <button
                              onClick={() => setPbiRelationshipVerified(true)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-1.5 rounded-md flex items-center gap-1.5 shadow-sm text-[11px] transition cursor-pointer"
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              Validate Relationships
                            </button>
                          </div>
                        </div>
                      )}

                      {/* 5.3 DAX Compiler playground */}
                      {activeStep.hasDaxCalculator && (
                        <div className="border border-slate-200 rounded-lg p-4 bg-white shadow-xs space-y-4">
                          <span className="font-bold text-slate-800 text-[11px] block">
                            Interactive DAX Expression Calculator
                          </span>
                          
                          <div className="flex flex-wrap items-center gap-3">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Select DAX Measure:</label>
                            <div className="flex gap-1.5 flex-wrap">
                              {daxMeasures.map((measure) => (
                                <button
                                  key={measure.name}
                                  onClick={() => {
                                    setSelectedDaxMeasure(measure.name);
                                    setDaxSimulationRun(false);
                                    setDaxSimulationLog([]);
                                  }}
                                  className={`px-2.5 py-1 rounded text-[10px] font-medium border transition ${
                                    selectedDaxMeasure === measure.name
                                      ? 'bg-amber-600 text-white border-amber-600 font-bold'
                                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                  }`}
                                >
                                  {measure.name}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Selected Dax Details */}
                          {(() => {
                            const dax = daxMeasures.find(m => m.name === selectedDaxMeasure)!;
                            return (
                              <div className="space-y-3">
                                <div className="p-3 bg-slate-900 rounded border border-slate-800 relative">
                                  <pre className="font-mono text-[11px] text-amber-200 leading-relaxed overflow-x-auto">
                                    <code>{dax.formula}</code>
                                  </pre>
                                  <button
                                    onClick={() => handleCopy(dax.formula, 'dax-' + dax.name)}
                                    className="absolute top-2 right-2 p-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded transition"
                                    title="Copy DAX Formula"
                                  >
                                    {copiedText === 'dax-' + dax.name ? (
                                      <Check className="w-3 h-3 text-green-400" />
                                    ) : (
                                      <Copy className="w-3 h-3" />
                                    )}
                                  </button>
                                </div>
                                <p className="text-slate-500 text-[10px] leading-relaxed italic">{dax.desc}</p>

                                <div className="flex justify-between items-center gap-3 bg-amber-50/50 border border-amber-100 p-2.5 rounded-lg">
                                  <span className="text-[10px] text-slate-600">
                                    Evaluate this DAX metric on the simulated database rows.
                                  </span>
                                  <button
                                    onClick={runDaxSimulation}
                                    disabled={activeDaxSimulation}
                                    className="bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold px-4 py-1.5 rounded-md flex items-center gap-1.5 shadow-sm text-[11px] transition shrink-0 cursor-pointer"
                                  >
                                    {activeDaxSimulation ? (
                                      <>
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                        Compiling...
                                      </>
                                    ) : (
                                      <>
                                        <PlayCircle className="w-3.5 h-3.5" />
                                        Evaluate DAX
                                      </>
                                    )}
                                  </button>
                                </div>

                                {daxSimulationRun && (
                                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                                    {/* Evaluation Output console */}
                                    <div className="md:col-span-8 bg-slate-950 text-slate-400 p-3 rounded font-mono text-[10px] space-y-1.5 border border-slate-800 max-h-[140px] overflow-y-auto">
                                      {daxSimulationLog.map((log, idx) => (
                                        <div key={idx} className="flex gap-2 items-start">
                                          <span className="text-slate-600 select-none">&gt;</span>
                                          <span className={log.startsWith('✓') ? 'text-emerald-400 font-bold' : 'text-slate-300'}>{log}</span>
                                        </div>
                                      ))}
                                    </div>
                                    {/* Metric Card output */}
                                    {!activeDaxSimulation && (
                                      <div className="md:col-span-4 border-2 border-dashed border-amber-300 bg-amber-50 p-4 rounded-lg flex flex-col justify-center items-center text-center">
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{dax.name}</span>
                                        <span className="text-xl font-extrabold text-amber-800 mt-1 font-sans">{dax.mockResult}</span>
                                        <span className="text-[9px] text-slate-400 mt-1 uppercase font-bold flex items-center gap-1">
                                          <CheckCircle className="w-3 h-3 text-emerald-500" /> DirectQuery OK
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      )}

                      {/* Default View if no custom interactive simulators for steps */}
                      {!activeStep.hasConnectionTest && !activeStep.hasRelationshipVerifier && !activeStep.hasDaxCalculator && (
                        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50 space-y-3">
                          <span className="font-bold text-slate-800 text-[11px] block flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5 text-indigo-500" />
                            Visual Blueprint & Concept Blueprint
                          </span>
                          
                          {/* Rendering custom layouts based on which step is active */}
                          {activeStep.id === '5.4' && (
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {[
                                { title: 'TOTAL REVENUE', value: '₹52.43M', trend: '+14.2% YoY', trendUp: true },
                                { title: 'TOTAL ORDERS', value: '100,000', trend: '+8.5% YoY', trendUp: true },
                                { title: 'NET PROFIT', value: '₹13.20M', trend: '25.1% Margin', trendUp: true },
                                { title: 'AVG ORDER VALUE', value: '₹5,243', trend: '-2.1% MoM', trendUp: false }
                              ].map((kpi, idx) => (
                                <div key={idx} className="bg-white border border-slate-150 p-3 rounded-lg shadow-2xs flex flex-col items-center text-center">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{kpi.title}</span>
                                  <span className="text-sm font-extrabold text-slate-800 mt-1">{kpi.value}</span>
                                  <span className={`text-[9px] font-bold mt-1.5 flex items-center gap-1 ${kpi.trendUp ? 'text-emerald-600' : 'text-rose-500'}`}>
                                    {kpi.trendUp ? '📈' : '📉'} {kpi.trend}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          {activeStep.id === '5.5' && (
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Visual Gallery (Quick Mockups):</span>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center text-[10px]">
                                <div className="border border-slate-150 p-2.5 rounded-lg bg-white shadow-2xs">
                                  <span className="font-bold text-slate-800 block">Line Chart</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">X-Axis: Month | Y-Axis: Sales</span>
                                  <div className="h-6 w-full mt-2 bg-indigo-50 border border-indigo-100 rounded flex items-end p-1 justify-between gap-1">
                                    <div className="h-1/4 w-full bg-indigo-500 rounded-sm"></div>
                                    <div className="h-2/4 w-full bg-indigo-500 rounded-sm"></div>
                                    <div className="h-3/4 w-full bg-indigo-500 rounded-sm"></div>
                                    <div className="h-full w-full bg-indigo-500 rounded-sm"></div>
                                  </div>
                                </div>
                                <div className="border border-slate-150 p-2.5 rounded-lg bg-white shadow-2xs">
                                  <span className="font-bold text-slate-800 block">Bar Chart</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">Sales by Category groups</span>
                                  <div className="h-6 w-full mt-2 bg-sky-50 border border-sky-100 rounded flex items-end p-1 justify-around gap-1">
                                    <div className="h-4/5 w-2 bg-sky-500 rounded-sm"></div>
                                    <div className="h-3/5 w-2 bg-sky-500 rounded-sm"></div>
                                    <div className="h-2/5 w-2 bg-sky-500 rounded-sm"></div>
                                  </div>
                                </div>
                                <div className="border border-slate-150 p-2.5 rounded-lg bg-white shadow-2xs">
                                  <span className="font-bold text-slate-800 block">Map View</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">State Sales Distribution</span>
                                  <div className="h-6 w-full mt-2 bg-emerald-50 border border-emerald-100 rounded flex items-center justify-center font-mono font-bold text-[8px] text-emerald-800">
                                    [ State Bubble Clusters ]
                                  </div>
                                </div>
                                <div className="border border-slate-150 p-2.5 rounded-lg bg-white shadow-2xs">
                                  <span className="font-bold text-slate-800 block">Gauge Slicers</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">Inventory alerts levels</span>
                                  <div className="h-6 w-full mt-2 bg-amber-50 border border-amber-100 rounded flex items-center justify-center font-bold text-[9px] text-amber-800">
                                    🔴 12% Low Stock Warning
                                  </div>
                                </div>
                                <div className="border border-slate-150 p-2.5 rounded-lg bg-white shadow-2xs col-span-2">
                                  <span className="font-bold text-slate-800 block">Pie Chart</span>
                                  <span className="text-[9px] text-slate-400 block mt-0.5">Campaign Contribution percentages</span>
                                  <div className="h-6 w-full mt-2 bg-purple-50 border border-purple-100 rounded flex items-center justify-center font-mono font-bold text-[8px] text-purple-800 gap-1.5">
                                    <span>🔵 Summer (45%)</span>
                                    <span>🟣 Festival (55%)</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}

                          {activeStep.id === '5.6' && (
                            <div className="space-y-3">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Interactive DirectQuery Slicer Tool:</span>
                              <div className="grid grid-cols-3 gap-3">
                                <div className="p-2 border border-slate-200 bg-white rounded-lg">
                                  <span className="font-bold text-slate-800 block text-[9px] mb-1">YEAR FILTER</span>
                                  <div className="flex gap-1">
                                    <span className="bg-amber-100 text-amber-800 border border-amber-300 font-bold px-1.5 py-0.5 rounded text-[8px]">2026</span>
                                    <span className="text-slate-500 px-1.5 py-0.5 rounded text-[8px] border border-slate-150 hover:bg-slate-100 select-none cursor-pointer">2025</span>
                                  </div>
                                </div>
                                <div className="p-2 border border-slate-200 bg-white rounded-lg">
                                  <span className="font-bold text-slate-800 block text-[9px] mb-1">REGION SLICER</span>
                                  <div className="flex gap-1 overflow-x-auto pb-1">
                                    <span className="bg-indigo-600 text-white font-bold px-1.5 py-0.5 rounded text-[8px]">All</span>
                                    <span className="text-slate-500 px-1.5 py-0.5 rounded text-[8px] border border-slate-150 hover:bg-slate-100 select-none cursor-pointer">North</span>
                                  </div>
                                </div>
                                <div className="p-2 border border-slate-200 bg-white rounded-lg">
                                  <span className="font-bold text-slate-800 block text-[9px] mb-1">CATEGORY SLICER</span>
                                  <div className="flex gap-1 overflow-x-auto pb-1">
                                    <span className="bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded text-[8px]">All</span>
                                    <span className="text-slate-500 px-1.5 py-0.5 rounded text-[8px] border border-slate-150 hover:bg-slate-100 select-none cursor-pointer">Home</span>
                                  </div>
                                </div>
                              </div>
                              <div className="bg-slate-900 border border-slate-800 rounded p-3 font-mono text-[10px] space-y-1">
                                <span className="text-slate-400 block mb-1 uppercase font-bold text-[9px]">// Active DirectQuery statement compiling in real-time:</span>
                                <span className="text-amber-100">SELECT SUM(Total_Amount) FROM Orders WHERE Order_Date &gt;= '2026-01-01';</span>
                              </div>
                            </div>
                          )}

                          {activeStep.id === '5.7' && (
                            <div className="space-y-3 font-mono text-[10px] text-slate-600">
                              <span className="text-[10px] font-sans font-bold text-slate-400 uppercase tracking-wider block">Interactive Drill-down hierarchy flow:</span>
                              <div className="flex items-center gap-2 flex-wrap">
                                <div className="p-2 border border-indigo-200 bg-indigo-50 text-indigo-900 font-bold rounded">Category: Electronics</div>
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                                <div className="p-2 border border-indigo-200 bg-indigo-50 text-indigo-900 font-bold rounded">Sub: Laptop (₹18M) / Phone (₹12M)</div>
                                <ChevronRight className="w-4 h-4 text-slate-400" />
                                <div className="p-2 border border-emerald-200 bg-emerald-50 text-emerald-900 font-bold rounded">Geo: Maharashtra (₹8M) / Delhi (₹6M)</div>
                              </div>
                            </div>
                          )}

                          {activeStep.id === '5.8' && (
                            <div className="space-y-3 text-[10px]">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Rule Based Conditional Highlighting Matrix:</span>
                              <div className="border border-slate-150 rounded-lg overflow-hidden bg-white">
                                <table className="w-full text-left font-mono">
                                  <thead>
                                    <tr className="bg-slate-100 border-b border-slate-250 font-bold">
                                      <th className="px-3 py-1.5">Product Name</th>
                                      <th className="px-3 py-1.5">Stock Unit Count</th>
                                      <th className="px-3 py-1.5">Automatic Health Level</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    <tr className="border-b border-slate-150 bg-red-50/25">
                                      <td className="px-3 py-1.5 font-sans font-bold">Smart Watch</td>
                                      <td className="px-3 py-1.5 text-red-600 font-bold">5 units</td>
                                      <td className="px-3 py-1.5"><span className="bg-red-100 text-red-800 border border-red-200 font-bold px-1.5 py-0.5 rounded text-[8px] uppercase">🔴 Critical Alert</span></td>
                                    </tr>
                                    <tr className="border-b border-slate-150 bg-yellow-50/25">
                                      <td className="px-3 py-1.5 font-sans font-bold">Laptop computer</td>
                                      <td className="px-3 py-1.5 text-yellow-600 font-bold">12 units</td>
                                      <td className="px-3 py-1.5"><span className="bg-yellow-100 text-yellow-800 border border-yellow-200 font-bold px-1.5 py-0.5 rounded text-[8px] uppercase">🟡 Low Stock warning</span></td>
                                    </tr>
                                    <tr className="bg-green-50/15">
                                      <td className="px-3 py-1.5 font-sans font-bold">Leather Shoes</td>
                                      <td className="px-3 py-1.5 text-emerald-600 font-bold">102 units</td>
                                      <td className="px-3 py-1.5"><span className="bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold px-1.5 py-0.5 rounded text-[8px] uppercase">🟢 Healthy Stock</span></td>
                                    </tr>
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          )}

                          {activeStep.id === '5.9' && (
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Target Dashboard Layout Pages Map:</span>
                              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[10px]">
                                <div className="border border-slate-200 bg-white p-2 rounded-lg font-bold">Page 1: Executive Summary</div>
                                <div className="border border-slate-200 bg-white p-2 rounded-lg font-bold">Page 2: Sales Dashboard</div>
                                <div className="border border-slate-200 bg-white p-2 rounded-lg font-bold">Page 3: Customer Profiles</div>
                                <div className="border border-slate-200 bg-white p-2 rounded-lg font-bold">Page 4: Inventory Alerts</div>
                                <div className="border border-slate-200 bg-white p-2 rounded-lg font-bold">Page 5: Marketing Camp</div>
                              </div>
                            </div>
                          )}

                          {activeStep.id === '5.10' && (
                            <div className="space-y-3">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Scheduled Ingestion Loop Progression:</span>
                              <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-center text-[10px] bg-white p-3 rounded-lg border border-slate-150">
                                <div className="bg-slate-100 p-1.5 rounded text-slate-800 font-bold">1. CSV/API Upload</div>
                                <ChevronRight className="hidden md:block w-4 h-4 text-slate-400 animate-pulse" />
                                <div className="bg-indigo-50 p-1.5 rounded text-indigo-800 font-bold">2. Pandas ETL Run</div>
                                <ChevronRight className="hidden md:block w-4 h-4 text-slate-400 animate-pulse" />
                                <div className="bg-emerald-50 p-1.5 rounded text-emerald-800 font-bold">3. AWS RDS Load</div>
                                <ChevronRight className="hidden md:block w-4 h-4 text-slate-400 animate-pulse" />
                                <div className="bg-amber-50 p-1.5 rounded text-amber-800 font-bold">4. Power BI Live Update</div>
                              </div>
                            </div>
                          )}

                          {activeStep.id === '5.11' && (
                            <div className="bg-white border border-slate-200 p-3 rounded-lg space-y-3">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-slate-500">Live Published Service Workspace URL:</span>
                              <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 border border-slate-200 rounded font-mono text-[10px] text-indigo-600">
                                <span className="truncate font-bold">https://app.powerbi.com/groups/stratus-bi/reports/sales-performance-dashboard</span>
                                <a
                                  href="https://app.powerbi.com"
                                  target="_blank"
                                  referrerPolicy="no-referrer"
                                  className="flex items-center gap-1 bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-sans font-bold hover:bg-indigo-200 text-[9px]"
                                >
                                  Open <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            </div>
                          )}

                          {/* Default content block details */}
                          <p className="text-slate-500 text-[11px] leading-relaxed italic mt-2">
                            * In production settings, configuring this step unlocks direct organizational access to centralized dashboard charts.
                          </p>

                        </div>
                      )}

                    </div>
                  );
                })()}
              </div>

            </div>

          </div>
        )}

        {/* ==================== 5. SECURITY & COMPLIANCE ==================== */}
        {activeTab === 'security' && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-md font-bold text-slate-900 uppercase tracking-tight">Security Policy & Governance Rules</h2>
              <p className="text-xs text-slate-400 mt-1">Standard data privacy, authorization, and network isolation blueprints</p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex gap-4 items-start border-l-4 border-indigo-500 pl-4 py-1">
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">1. Server Isolation & VPC Security</h4>
                  <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">
                    PostgreSQL RDS servers reside deep inside private subnet VPCs. Public internet access is blocked entirely; incoming queries are restricted only to the Power BI Cloud Service gateway IP ranges via security group ingress rules on port 5432.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start border-l-4 border-indigo-500 pl-4 py-1">
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">2. Row-Level Security (RLS) in Power BI</h4>
                  <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">
                    Row-Level security profiles are implemented so regional sales managers (e.g., North America vs Europe) are authorized to view exclusively those transaction rows matching their respective geo-profile locations.
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start border-l-4 border-indigo-500 pl-4 py-1">
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">3. Data Masking & Tokenization</h4>
                  <p className="text-slate-500 text-[11px] mt-0.5 leading-relaxed">
                    Personally Identifiable Information (PII) such as customer emails and names are masked or hashed during step 2 of the Pandas ETL script prior to database bulk loading to comply with standard GDPR and HIPAA policies.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
