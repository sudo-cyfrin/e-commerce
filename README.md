# Enterprise Business Intelligence & ETL Dashboard

Welcome to the **Enterprise Business Intelligence & ETL Dashboard**. This production-ready system is a full-stack data orchestrator designed to ingest raw e-commerce records, validate and clean data streams, and sync raw sources directly into **Amazon Web Services (AWS) S3** before running modular Python-based ETL pipeline jobs to populate PostgreSQL star schemas.

---

## 📂 Project Directory Architecture
```text
Business-Intelligence-Dashboard/
├── src/
│   ├── components/
│   │   ├── UploadWorkspace.tsx  # Interactive workspace for drag-and-drop & multi-uploads
│   │   ├── EtlRunner.tsx        # Orchestration panel for Extract, Transform, & Load steps
│   │   └── ...                  # High-fidelity React dashboard widgets
│   ├── utils/
│   │   └── dataGenerator.ts     # Business Intelligence sandbox dataset mock engine
│   └── App.tsx                  # Main client-side control center
├── server.ts                    # Node.js backend with automated S3 sync and schema validation
├── data/
│   ├── raw/                     # Raw landing zone e-commerce CSV & Excel files
│   ├── cleaned/                 # Cleaned intermediate stage files
│   └── processed/               # Aggregated dimensional metrics tables
├── sql/
│   ├── schema.sql               # DDL database schema definitions
│   ├── procedures.sql           # Financial stored procedures
│   └── views.sql                # Performance views for Power BI DirectQuery
├── .env                         # Local runtime credentials (AWS credentials & S3 config)
├── .env.example                 # Environment configuration template
└── README.md                    # Technical operations manual (This file)
```

---

## ⚡ Active Features

### 1. 🪓 Advanced Multi-File Parallel & Sequential Ingestion
The file uploader fully supports multi-file selection and bulk drag-and-drop operations:
* **Simultaneous Processing**: Multiple files can be dragged or selected at once. The client-side controller handles queueing, validating, and pushing each file sequentially to `/api/upload-raw`.
* **Automatic Schema Template Association**: No manual mapping needed. Files are automatically parsed, and their content is categorized against core business definitions by analyzing their name patterns and column headers:
  * **Orders** (`orders_july.csv`, etc.)
  * **Customers** (`customers_new.csv`, etc.)
  * **Products** (`products_catalog.csv`, etc.)
  * **Inventory** (`warehouse_stock.csv`, etc.)
  * **Payments** (`payment_transactions.csv`, etc.)
  * **Marketing** (`campaign_metrics.csv`, etc.)
  * **Returns** (`refund_claims.csv`, etc.)
* **Historical Memory Log**: Tracks all processed files during a user session. A dedicated history sidebar displays sync logs, row summaries, and files status (`S3 Synced`, `Local Fallback`, `Sync Error`). You can click on any previous upload to reload its preview table and explore its structure.

### 2. ☁️ Real-time AWS S3 Cloud Synchronization
Whenever a file is uploaded, the Express backend validates its structure, stores it locally for safe execution, and attempts to synchronize it immediately with an Amazon S3 Bucket:
* **Lazy Initialization**: The S3 Client is initialized lazily and gracefully fallback to local landing containers if AWS credentials are not found.
* **Auto-Normalization**: Removes `s3://` prefixes and trailing slashes from bucket configurations automatically to avoid SDK client errors.
* **MIME Mapping**: Detects file types and configures content headers on S3 (e.g., `text/csv` vs. `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`).

---

## 🛠️ Comprehensive Step-by-Step Setup Guide

Follow these exact steps to configure, run, and verify the pipeline:

### Step 1: Clone and Install Dependencies
Install all node and AWS SDK client modules inside your container environment:
```bash
npm install
```

### Step 2: Configure Environment Variables
Create or modify your `.env` file at the root of your workspace using the variables below:
```env
# ETL Database Config
DATABASE_URL="postgresql://postgres:***@business-dashboard-db.cn8uimm8sakv.ap-south-1.rds.amazonaws.com"

# Amazon Web Services (AWS) S3 Storage
S3_BUCKET_NAME="your-s3-bucket-name"
AWS_ACCESS_KEY_ID="AKIAVTW..."
AWS_SECRET_ACCESS_KEY="/Fx4WU..."
AWS_REGION="ap-south-1"
```

*Note: The backend automatically handles both prefixed bucket names (e.g., `s3://your-bucket/`) and raw strings (e.g., `your-bucket`).*

### Step 3: Run the Development Server
Launch the development server. This runs Node `server.ts` with Vite serving assets in SPA middleware mode on port `3000`:
```bash
npm run dev
```

---

## 🔄 Detailed Upload & Sync Lifecycle Execution Steps

Here is exactly what happens when you upload multiple files into the pipeline:

### 📥 [1] Ingestion Phase (Client-to-Server)
1. You select or drop multiple files (e.g., `customers_july.csv`, `products_inventory.xlsx`).
2. The client loops through each file and triggers an asynchronous `FileReader` command.
3. Excel spreadsheets are converted safely to Base64 buffers. CSV contents are read as UTF-8 text streams.
4. An HTTP `POST` is sent to `/api/upload-raw` with the content and original metadata.

### ⚙️ [2] Validation & Local Write Phase (Server-side)
1. The Express server receives the file and decodes any binary or Base64 content into a solid memory buffer.
2. The server compares the column structure against core template requirements (e.g., ensuring `Customer_ID`, `Email`, and `Join_Date` are present for Customer files).
3. Any structural errors are cataloged as strict blocking errors, while minor datatype anomalies are logged as warning suggestions.
4. The decoded file is written physically to disk inside the container under `./data/raw/[FileName]` to serve as a reliable local fallback dataset.

### 🚀 [3] Cloud Synchronization Phase (S3 Upload)
1. The server checks for the presence of your `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.
2. If credentials exist, it creates an AWS SDK `S3Client` instance scoped to your configured `AWS_REGION`.
3. It sends a `PutObjectCommand` to your specified `S3_BUCKET_NAME`.
4. **Successful Sync**: Returns `s3UploadStatus: "success"` along with the full bucket and object key.
5. **Failed Sync**: If the key lacks permission, or the bucket doesn't exist, the server logs the exact AWS SDK trace, returns `s3UploadStatus: "failed"`, and lets the UI know of the error.
6. **No Configuration**: If no credentials are found, S3 is bypassed, returning `s3UploadStatus: "not_configured"`.

### 📊 [4] Client History Updates & Interactive Preview
1. The client receives the response with validation issues, records count, and S3 status details.
2. It appends the file to the **AWS S3 Uploaded Files History** card in the dashboard.
3. The UI renders a real-time status tag:
   * **S3 Synced** (Green badge showing `s3://[bucket]/[file_name]`)
   * **Sync Err** (Amber badge with the exact AWS error message)
   * **Local** (Slate badge confirming fallback mode active)
4. Clicking any file in your history lists its column headers and loads the top 5 rows dynamically into the high-contrast data preview table!

---

## 🪵 ETL Pipeline Execution Guide

Once your files have landed on AWS S3 or the local directory, navigate to the **ETL Orchestrator** panel to execute downstream jobs:

1. **EXTRACT**: The pipeline pulls raw records out of your CSV/Excel landing storage.
2. **TRANSFORM**: Standardizes columns, cleans up whitespace, handles formatting conversions, and runs margins calculations.
3. **LOAD**: Executes bulk transaction inserts into your operational tables.

You can view complete, live terminal console logs of each phase as the pipeline works!
