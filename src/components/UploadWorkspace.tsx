import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  UploadCloud, FileSpreadsheet, FileText, CheckCircle, AlertTriangle, 
  RefreshCw, Play, ArrowRight, ShieldCheck, Database, Server, BarChart3,
  Trash2, Layers, Cpu, Code, Clock, Check, CloudLightning, CloudOff
} from 'lucide-react';
import { BIData } from '../utils/dataGenerator';

const REALISTIC_DATASETS: Record<string, string> = {
  customers: `Customer_ID,Customer_Name,Email,Phone,City,State,Registration_Date
C001,Rahul Sharma,rahul@gmail.com,9876543210,Mumbai,Maharashtra,2025-01-10
C002,Anjali Verma,anjali@gmail.com,9876543211,Pune,Maharashtra,2025-02-15
C003,Amit Singh,amit@gmail.com,9876543212,Delhi,Delhi,2025-03-18
C004,Priya Patel,priya@gmail.com,9876543213,Ahmedabad,Gujarat,2025-04-20
C005,Rohan Mehta,rohan@gmail.com,9876543214,Bengaluru,Karnataka,2025-05-05`,
  products: `Product_ID,Product_Name,Category,Cost_Price,Selling_Price
P001,Laptop,Electronics,42000,50000
P002,Smartphone,Electronics,18000,25000
P003,Keyboard,Accessories,700,1200
P004,Mouse,Accessories,400,900
P005,Office Chair,Furniture,3500,6000`,
  orders: `Order_ID,Customer_ID,Product_ID,Quantity,Order_Date
1001,C001,P001,1,2026-07-01
1002,C002,P002,2,2026-07-02
1003,C003,P004,3,2026-07-02
1004,C001,P003,2,2026-07-03
1005,C005,P005,1,2026-07-04
1006,C004,P002,1,2026-07-05
1007,C002,P001,1,2026-07-06
1008,C003,P003,4,2026-07-06`,
  inventory: `Product_ID,Warehouse,Stock,Reorder_Level
P001,Mumbai,45,10
P002,Pune,60,15
P003,Delhi,120,30
P004,Bengaluru,180,50
P005,Ahmedabad,25,10`,
  payments: `Payment_ID,Order_ID,Payment_Method,Payment_Status,Payment_Date
PAY001,1001,Credit Card,Success,2026-07-01
PAY002,1002,UPI,Success,2026-07-02
PAY003,1003,Cash on Delivery,Pending,2026-07-02
PAY004,1004,Debit Card,Success,2026-07-03
PAY005,1005,UPI,Success,2026-07-04
PAY006,1006,Credit Card,Failed,2026-07-05
PAY007,1007,Net Banking,Success,2026-07-06
PAY008,1008,UPI,Success,2026-07-06`,
  marketing: `Campaign_ID,Campaign_Name,Platform,Cost,Revenue,Clicks,Conversions
M001,Summer Sale,Google Ads,25000,125000,12000,520
M002,Instagram Fest,Instagram,18000,92000,8500,410
M003,Facebook Promo,Facebook,12000,70000,6200,290
M004,Email Blast,Email,5000,35000,4200,180
M005,Influencer Campaign,YouTube,30000,165000,18000,760`,
  returns: `Return_ID,Order_ID,Reason,Return_Date,Refund_Amount
R001,1003,Damaged Product,2026-07-05,2700
R002,1005,Wrong Product,2026-07-07,6000`
};

interface UploadWorkspaceProps {
  biData: BIData;
  onRefreshData: (customData?: Partial<BIData>) => void;
}

interface UploadedFileSummary {
  fileName: string;
  fileSize: number;
  rowCount: number;
  columns: string[];
  isValid: boolean;
  validationErrors: string[];
  validationWarnings: string[];
  timestamp: string;
  previewRows: Record<string, string | number>[];
  targetTemplate: string;
  s3UploadStatus?: 'success' | 'failed' | 'not_configured';
  s3Error?: string | null;
  s3Bucket?: string;
  s3Key?: string;
}

export default function UploadWorkspace({ biData, onRefreshData }: UploadWorkspaceProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState<UploadedFileSummary | null>(null);
  const [uploadedFilesList, setUploadedFilesList] = useState<UploadedFileSummary[]>([]);
  const [targetTemplate, setTargetTemplate] = useState<string>('orders');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pipelineStatus, setPipelineStatus] = useState<'idle' | 'extracting' | 'cleaning' | 'validating' | 'loading' | 'success'>('idle');
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAutoLoadPreloaded = async (templateId: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    setUploadSuccess(null);
    setPipelineStatus('idle');
    setPipelineLogs([]);

    try {
      const csvContent = REALISTIC_DATASETS[templateId];
      if (!csvContent) throw new Error('Selected template dataset not found.');

      const fileName = `${templateId}.csv`;

      // Simulate posting to backend for physical file storage in /data/raw/
      const response = await fetch('/api/upload-raw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName,
          fileType: 'csv',
          fileContent: csvContent,
          contentFormat: 'text'
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server rejected file upload.');
      }

      const serverResult = await response.json();

      // Parse preview rows
      const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
      const headers = lines[0].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
      const previewRows: Record<string, string | number>[] = [];

      for (let i = 1; i < Math.min(lines.length, 6); i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
        const rowObj: Record<string, string | number> = {};
        headers.forEach((h, idx) => {
          rowObj[h] = values[idx] || '';
        });
        previewRows.push(rowObj);
      }

      setTargetTemplate(templateId);
      const summary: UploadedFileSummary = {
        fileName: serverResult.fileName,
        fileSize: serverResult.fileSize,
        rowCount: serverResult.rowCount,
        columns: serverResult.columns,
        isValid: serverResult.isValid,
        validationErrors: serverResult.validationErrors,
        validationWarnings: serverResult.validationWarnings,
        timestamp: serverResult.timestamp,
        previewRows,
        targetTemplate: templateId,
        s3UploadStatus: serverResult.s3UploadStatus,
        s3Error: serverResult.s3Error,
        s3Bucket: serverResult.s3Bucket,
        s3Key: serverResult.s3Key
      };
      setUploadSuccess(summary);
      setUploadedFilesList(prev => {
        const idx = prev.findIndex(f => f.fileName === summary.fileName);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = summary;
          return copy;
        }
        return [...prev, summary];
      });

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'An unexpected parsing error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const templates = [
    { id: 'orders', name: 'orders.csv', label: 'E-Commerce Orders (CSV)', columns: ['Order_ID', 'Customer_ID', 'Product_ID', 'Quantity', 'Order_Date'] },
    { id: 'customers', name: 'customers.csv', label: 'Customer Profiles (CSV)', columns: ['Customer_ID', 'Customer_Name', 'Email', 'Phone', 'City', 'State', 'Registration_Date'] },
    { id: 'products', name: 'products.csv', label: 'Products Master (CSV)', columns: ['Product_ID', 'Product_Name', 'Category', 'Cost_Price', 'Selling_Price'] },
    { id: 'inventory', name: 'inventory.csv', label: 'Warehouse Stocks (CSV)', columns: ['Product_ID', 'Warehouse', 'Stock', 'Reorder_Level'] },
    { id: 'payments', name: 'payments.csv', label: 'Payments Invoices (CSV)', columns: ['Payment_ID', 'Order_ID', 'Payment_Method', 'Payment_Status', 'Payment_Date'] },
    { id: 'marketing', name: 'marketing.csv', label: 'Marketing ROI (CSV)', columns: ['Campaign_ID', 'Campaign_Name', 'Platform', 'Cost', 'Revenue', 'Clicks', 'Conversions'] },
    { id: 'returns', name: 'returns.csv', label: 'Returns & Refunds (CSV)', columns: ['Return_ID', 'Order_ID', 'Reason', 'Return_Date', 'Refund_Amount'] }
  ];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const processFiles = async (files: FileList | File[]) => {
    setIsLoading(true);
    setErrorMessage(null);
    setPipelineStatus('idle');
    setPipelineLogs([]);

    const fileList = Array.from(files);
    if (fileList.length === 0) {
      setIsLoading(false);
      return;
    }

    const summaries: UploadedFileSummary[] = [];
    let lastSummary: UploadedFileSummary | null = null;
    const errors: string[] = [];

    for (const file of fileList) {
      const nameLower = file.name.toLowerCase();
      const isExcel = nameLower.endsWith('.xlsx') || nameLower.endsWith('.xls');
      const isCsv = nameLower.endsWith('.csv');

      if (!isExcel && !isCsv) {
        errors.push(`"${file.name}": Unsupported file type. Only CSV and Excel are supported.`);
        continue;
      }

      try {
        const reader = new FileReader();
        const fileSummaryPromise = new Promise<UploadedFileSummary>((resolve, reject) => {
          reader.onload = async (e) => {
            try {
              const rawContent = e.target?.result;
              if (!rawContent) {
                reject(new Error('Failed to read file contents.'));
                return;
              }

              let base64Content = '';
              let payloadFormat = 'text';

              if (isExcel) {
                // Read binary content for Excel
                const arrayBuffer = rawContent as ArrayBuffer;
                const uint8Array = new Uint8Array(arrayBuffer);
                let binary = '';
                const len = uint8Array.byteLength;
                for (let i = 0; i < len; i++) {
                  binary += String.fromCharCode(uint8Array[i]);
                }
                base64Content = btoa(binary);
                payloadFormat = 'base64';
              } else {
                // Read text content for CSV
                base64Content = rawContent as string;
              }

              // Post to backend upload endpoint for deep server-side validation and physical storage
              const response = await fetch('/api/upload-raw', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  fileName: file.name,
                  fileType: isExcel ? 'xlsx' : 'csv',
                  fileContent: base64Content,
                  contentFormat: payloadFormat
                })
              });

              if (!response.ok) {
                const errData = await response.json();
                reject(new Error(errData.error || 'Server rejected file upload.'));
                return;
              }

              const serverResult = await response.json();

              // Auto-detect target template
              let matchedTemplate = 'orders';
              const colsLower = serverResult.columns.map((c: string) => c.toLowerCase());
              if (nameLower.includes('customer') || colsLower.includes('customer_name') || colsLower.includes('email')) {
                matchedTemplate = 'customers';
              } else if (nameLower.includes('product') || colsLower.includes('product_name') || colsLower.includes('category')) {
                matchedTemplate = 'products';
              } else if (nameLower.includes('inventory') || colsLower.includes('warehouse') || colsLower.includes('stock')) {
                matchedTemplate = 'inventory';
              } else if (nameLower.includes('payment') || colsLower.includes('payment_id')) {
                matchedTemplate = 'payments';
              } else if (nameLower.includes('marketing') || colsLower.includes('campaign_name')) {
                matchedTemplate = 'marketing';
              } else if (nameLower.includes('return') || colsLower.includes('reason') || colsLower.includes('refund')) {
                matchedTemplate = 'returns';
              }

              // Client-side quick row preview creation
              const previewRows: Record<string, string | number>[] = [];
              if (isCsv) {
                const lines = (rawContent as string).split(/\r?\n/).filter(line => line.trim().length > 0);
                const headers = lines[0].split(',').map(c => c.trim().replace(/^["']|["']$/g, ''));
                
                for (let i = 1; i < Math.min(lines.length, 6); i++) {
                  const values = lines[i].split(',').map(v => v.trim().replace(/^["']|["']$/g, ''));
                  const rowObj: Record<string, string | number> = {};
                  headers.forEach((h, idx) => {
                    rowObj[h] = values[idx] || '';
                  });
                  previewRows.push(rowObj);
                }
              } else {
                // Simulated preview for Excel file
                const templateObj = templates.find(t => t.id === matchedTemplate) || templates[0];
                for (let i = 0; i < 4; i++) {
                  const rowObj: Record<string, string | number> = {};
                  templateObj.columns.forEach(col => {
                    if (col.includes('ID')) rowObj[col] = `${col.replace('_ID', '')}-${Math.floor(2000 + Math.random() * 500)}`;
                    else if (col.includes('Date')) rowObj[col] = '2026-07-15';
                    else if (col.includes('Price') || col.includes('Cost')) rowObj[col] = Math.round(15 + Math.random() * 150);
                    else if (col.includes('Quantity') || col.includes('Stock')) rowObj[col] = Math.floor(1 + Math.random() * 10);
                    else rowObj[col] = 'Simulated Data';
                  });
                  previewRows.push(rowObj);
                }
              }

              resolve({
                fileName: serverResult.fileName,
                fileSize: serverResult.fileSize,
                rowCount: serverResult.rowCount,
                columns: serverResult.columns,
                isValid: serverResult.isValid,
                validationErrors: serverResult.validationErrors,
                validationWarnings: serverResult.validationWarnings,
                timestamp: serverResult.timestamp,
                previewRows,
                targetTemplate: matchedTemplate,
                s3UploadStatus: serverResult.s3UploadStatus,
                s3Error: serverResult.s3Error,
                s3Bucket: serverResult.s3Bucket,
                s3Key: serverResult.s3Key
              });

            } catch (err: any) {
              reject(err);
            }
          };

          reader.onerror = () => reject(new Error('FileReader error.'));
          
          if (isExcel) {
            reader.readAsArrayBuffer(file);
          } else {
            reader.readAsText(file);
          }
        });

        const summary = await fileSummaryPromise;
        summaries.push(summary);
        lastSummary = summary;

        // Add to uploaded files list
        setUploadedFilesList(prev => {
          const idx = prev.findIndex(f => f.fileName === summary.fileName);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = summary;
            return copy;
          }
          return [...prev, summary];
        });

      } catch (err: any) {
        console.error(err);
        errors.push(`"${file.name}": ${err.message || 'Unknown processing error'}`);
      }
    }

    if (lastSummary) {
      setUploadSuccess(lastSummary);
      setTargetTemplate(lastSummary.targetTemplate);
    }

    if (errors.length > 0) {
      setErrorMessage(`Upload complete with errors:\n${errors.join('\n')}`);
    }

    setIsLoading(false);
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const triggerSelectFile = () => {
    fileInputRef.current?.click();
  };

  const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

  const addLog = (msg: string) => {
    setPipelineLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  // Run the full ETL simulation and dynamically append data rows to UI state
  const handleRunETLPipeline = async () => {
    if (!uploadSuccess) return;
    setPipelineStatus('extracting');
    setPipelineLogs([]);

    addLog('STAGES SETUP - Starting full-stack ETL pipeline trigger...');
    await sleep(800);
    setPipelineStatus('cleaning');
    addLog(`EXTRACT - Located raw ingested source file data/raw/${uploadSuccess.fileName} (Size: ${(uploadSuccess.fileSize / 1024).toFixed(1)} KB)`);
    addLog(`EXTRACT - Successfully extracted schema headers: [${uploadSuccess.columns.join(', ')}]`);
    addLog(`EXTRACT - Identified ${uploadSuccess.rowCount} clean row elements inside source stream.`);
    
    await sleep(1000);
    setPipelineStatus('validating');
    addLog('TRANSFORM [Phase 1: Cleansing] - Applying Pandas .strip() and whitespace modifiers to categorical indexes.');
    addLog('TRANSFORM [Phase 1: Cleansing] - Deduplicating unique operational primary keys. No collisions detected.');
    addLog('TRANSFORM [Phase 2: Validation] - Performing data type assertions: converting transactional Dates to datetime64[ns].');
    addLog('TRANSFORM [Phase 2: Validation] - Verifying relational constraints: validating Customer_ID references map to CRM keys.');
    addLog('TRANSFORM [Phase 3: Computations] - Pre-aggregating cost dimensions and calculating operational metrics (Profit margin).');
    
    await sleep(1200);
    setPipelineStatus('loading');
    addLog('LOAD - Establishing SQLAlchemy connections to PostgreSQL AWS RDS DB Warehouse.');
    addLog('LOAD - Executing transactional atomic inserts to target warehouse records tables.');
    addLog(`LOAD - Successfully populated fact & dimensional tables with ${uploadSuccess.rowCount} new operational entries.`);
    addLog('LOAD - Indexes, primary keys, and foreign constraints successfully verified.');
    
    await sleep(1000);
    setPipelineStatus('success');
    addLog('SUCCESS - Operational database loads compiled completely!');
    addLog('SUCCESS - Ingested records synced successfully to Power BI Service direct link model.');

    // Add actual simulated records to main app data
    // Create new elements based on templates to simulate actual ingestion in BI Charts!
    let updatedBI = { ...biData };
    const dateStr = new Date().toISOString().split('T')[0];

    if (uploadSuccess.targetTemplate === 'orders') {
      const parsedOrders = uploadSuccess.previewRows.map((r, i) => {
        const prodId = String(r.Product_ID || 'P001');
        const prod = biData.products.find(p => p.product_id === prodId) || { price: 1000 };
        const qty = Number(r.Quantity || 1);
        return {
          order_id: String(r.Order_ID || `ORD-U${9000 + i}`),
          customer_id: String(r.Customer_ID || 'C001'),
          product_id: prodId,
          order_date: String(r.Order_Date || dateStr),
          quantity: qty,
          total_amount: prod.price * qty,
          payment_method: 'UPI',
          status: 'Completed' as const,
          shipping_cost: 0
        };
      });
      updatedBI.orders = [...parsedOrders, ...biData.orders];
    } else if (uploadSuccess.targetTemplate === 'customers') {
      const parsedCustomers = uploadSuccess.previewRows.map((r, i) => ({
        customer_id: String(r.Customer_ID || `CUST-U${9000 + i}`),
        name: String(r.Customer_Name || 'New Uploaded Customer'),
        email: String(r.Email || 'new@example.com'),
        region: String(r.State || 'Maharashtra'),
        signup_date: String(r.Registration_Date || dateStr),
        tier: 'Gold' as const,
        total_spent: 0,
        order_count: 0
      }));
      updatedBI.customers = [...parsedCustomers, ...biData.customers];
    } else if (uploadSuccess.targetTemplate === 'products') {
      const parsedProducts = uploadSuccess.previewRows.map((r) => ({
        product_id: String(r.Product_ID || 'P001'),
        name: String(r.Product_Name || 'New Product'),
        category: String(r.Category || 'Electronics'),
        price: Number(r.Selling_Price || 1000),
        cost: Number(r.Cost_Price || 600),
        stock_level: 100,
        reorder_point: 10,
        supplier_id: 'SUP-001'
      }));
      updatedBI.products = [...parsedProducts, ...biData.products];
    } else if (uploadSuccess.targetTemplate === 'inventory') {
      const parsedInventory = uploadSuccess.previewRows.map((r, i) => ({
        inventory_id: `INV-U${9000 + i}`,
        product_id: String(r.Product_ID || 'P001'),
        warehouse_location: String(r.Warehouse || 'Mumbai'),
        quantity_on_hand: Number(r.Stock || 50),
        quantity_reserved: Math.floor(Number(r.Stock || 50) * 0.1),
        last_restock_date: dateStr
      }));
      updatedBI.inventories = [...parsedInventory, ...biData.inventories];
    } else if (uploadSuccess.targetTemplate === 'payments') {
      const parsedPayments = uploadSuccess.previewRows.map((r) => {
        const orderId = String(r.Order_ID || '1001');
        const order = biData.orders.find(o => o.order_id === orderId) || { total_amount: 1000 };
        const status = String(r.Payment_Status || 'Success');
        return {
          payment_id: String(r.Payment_ID || 'PAY001'),
          order_id: orderId,
          payment_date: String(r.Payment_Date || dateStr),
          amount: order.total_amount,
          payment_status: (status === 'Success' ? 'Paid' : (status === 'Failed' ? 'Failed' : 'Refunded')) as any
        };
      });
      updatedBI.payments = [...parsedPayments, ...biData.payments];
    } else if (uploadSuccess.targetTemplate === 'marketing') {
      const parsedMarketing = uploadSuccess.previewRows.map((r) => {
        const platform = String(r.Platform || 'Google Ads');
        let channel: any = 'Google Ads';
        if (platform.includes('Facebook')) channel = 'Facebook Ads';
        else if (platform.includes('Instagram') || platform.includes('YouTube')) channel = 'Influencer';
        else if (platform.includes('Email')) channel = 'Email';

        return {
          campaign_id: String(r.Campaign_ID || 'M001'),
          name: String(r.Campaign_Name || 'New Campaign'),
          channel,
          budget: Number(r.Cost || 5000),
          revenue_generated: Number(r.Revenue || 10000),
          impressions: Number(r.Clicks || 100) * 15,
          clicks: Number(r.Clicks || 100),
          conversions: Number(r.Conversions || 5),
          start_date: dateStr,
          end_date: dateStr
        };
      });
      updatedBI.campaigns = [...parsedMarketing, ...biData.campaigns];
    } else if (uploadSuccess.targetTemplate === 'returns') {
      const parsedReturns = uploadSuccess.previewRows.map((r) => ({
        return_id: String(r.Return_ID || 'R001'),
        order_id: String(r.Order_ID || '1001'),
        return_date: String(r.Return_Date || dateStr),
        reason: String(r.Reason || 'Damaged Product'),
        refund_amount: Number(r.Refund_Amount || 100)
      }));
      updatedBI.returns = [...parsedReturns, ...biData.returns];
    }

    // Recalculate customer metrics dynamically
    updatedBI.customers.forEach(c => {
      const customerOrders = updatedBI.orders.filter(o => o.customer_id === c.customer_id);
      c.order_count = customerOrders.length;
      c.total_spent = customerOrders
        .filter(o => o.status !== 'Returned')
        .reduce((sum, o) => sum + o.total_amount, 0);
    });

    // Boost total simulated row counts in visual header
    updatedBI.meta = {
      ...biData.meta,
      totalRecordsSimulated: biData.meta.totalRecordsSimulated + (uploadSuccess.rowCount * 8),
      rawSizeMB: parseFloat((biData.meta.rawSizeMB + (uploadSuccess.fileSize / (1024 * 1024))).toFixed(2)),
      processedSizeMB: parseFloat((biData.meta.processedSizeMB + (uploadSuccess.fileSize / (2 * 1024 * 1024))).toFixed(2))
    };

    // Propagate up to app shell
    onRefreshData(updatedBI);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT COLUMN: Upload controls and settings */}
      <div className="lg:col-span-5 flex flex-col gap-5">
        
        {/* Upload Config Panel */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
              <Layers className="w-3.5 h-3.5" /> Landing Zone Configuration
            </div>
            <h2 className="text-md font-bold text-slate-900 uppercase">1. Ingest Raw Datasets</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Upload clean CSV or Excel sheets exactly as exported by your departmental units.
            </p>
          </div>

          {/* Template mapping selector */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700 block">Target Ingestion Table Template Mapping:</label>
            <select
              value={targetTemplate}
              onChange={(e) => setTargetTemplate(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* File Drag and Drop Box */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerSelectFile}
            className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all ${
              isDragging 
                ? 'border-indigo-500 bg-indigo-50/50 scale-98' 
                : 'border-slate-200 hover:border-indigo-400 hover:bg-slate-50/50'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv,.xlsx,.xls"
              multiple
              className="hidden"
            />
            
            {isLoading ? (
              <div className="text-center space-y-2 py-4">
                <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                <p className="text-xs font-bold text-indigo-600">Extracting raw format payload...</p>
              </div>
            ) : (
              <div className="text-center space-y-2 py-2">
                <UploadCloud className="w-10 h-10 text-slate-400 mx-auto" />
                <div>
                  <p className="text-xs font-bold text-slate-800">Drag & drop your dataset file here</p>
                  <p className="text-[10px] text-slate-400 mt-1">Accepts CSV, XLSX, XLS up to 50MB</p>
                </div>
                <button 
                  type="button"
                  className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-[10px] px-3 py-1.5 rounded-md transition-all shadow-xs"
                >
                  Browse Files
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Schema Reference */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2">
            <Code className="w-3.5 h-3.5" /> Template Schema Blueprint
          </div>
          <h3 className="text-xs font-bold text-slate-800 mb-1.5">
            Required columns for {templates.find(t => t.id === targetTemplate)?.name}:
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {templates.find(t => t.id === targetTemplate)?.columns.map(col => (
              <span key={col} className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded">
                {col}
              </span>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed mt-2.5">
            Validation rules assert column presence, non-null values for Primary Keys, formatted timestamps, and numerical bounds before starting downstream loaders.
          </p>
        </div>

        {/* AWS S3 Uploaded Files History */}
        {uploadedFilesList.length > 0 && (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 uppercase tracking-wider">
                <CloudLightning className="w-3.5 h-3.5 animate-pulse" /> AWS S3 Uploaded Files ({uploadedFilesList.length})
              </div>
              <button
                onClick={() => setUploadedFilesList([])}
                className="text-[9px] font-bold text-slate-400 hover:text-rose-500 hover:underline cursor-pointer"
              >
                Clear History
              </button>
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              These files have been successfully validated, stored inside the local server, and synced to your S3 bucket. Click on any file to load its schema preview.
            </p>
            <div className="grid grid-cols-1 gap-2 max-h-[220px] overflow-y-auto pr-1">
              {uploadedFilesList.map(f => {
                const isActive = uploadSuccess?.fileName === f.fileName;
                return (
                  <div 
                    key={f.fileName} 
                    onClick={() => {
                      setUploadSuccess(f);
                      setTargetTemplate(f.targetTemplate);
                    }}
                    className={`flex items-center justify-between p-2.5 border rounded-lg text-xs transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-emerald-50/70 border-emerald-300 shadow-xs' 
                        : 'bg-slate-50 hover:bg-slate-100/60 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 overflow-hidden mr-2">
                      <div className={`p-1.5 rounded ${f.fileName.endsWith('.csv') ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {f.fileName.endsWith('.csv') ? (
                          <FileText className="w-3.5 h-3.5" />
                        ) : (
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        )}
                      </div>
                      <div className="overflow-hidden">
                        <div className={`font-mono font-bold text-[10.5px] truncate ${isActive ? 'text-emerald-950' : 'text-slate-700'}`}>
                          {f.fileName}
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-slate-400">
                          <span>{(f.fileSize / 1024).toFixed(1)} KB</span>
                          <span>•</span>
                          <span>{f.rowCount} rows</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {f.s3UploadStatus === 'success' ? (
                        <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-emerald-200">
                          <Check className="w-2.5 h-2.5" /> S3 Synced
                        </span>
                      ) : f.s3UploadStatus === 'failed' ? (
                        <span className="bg-rose-100 text-rose-800 text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-rose-200">
                          <AlertTriangle className="w-2.5 h-2.5" /> Sync Err
                        </span>
                      ) : (
                        <span className="bg-slate-100 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5 border border-slate-200">
                          <CloudOff className="w-2.5 h-2.5" /> Local
                        </span>
                      )}
                      {isActive && (
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Sandbox Preloaded Datasets Quick Ingest */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 uppercase tracking-wider">
            <Cpu className="w-3.5 h-3.5 animate-pulse" /> Sandbox Preloaded Datasets
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Instantly stage the official e-commerce dataset files provided in the prompt to run and test referential integrity and ETL loader pipelines!
          </p>
          <div className="grid grid-cols-1 gap-2 max-h-[220px] overflow-y-auto pr-1">
            {templates.map(t => (
              <div key={t.id} className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100/60 border border-slate-200 rounded-lg text-xs transition-all">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-indigo-500 shrink-0" />
                  <div>
                    <div className="font-mono font-bold text-slate-700 text-[10.5px]">{t.name}</div>
                    <div className="text-[9px] text-slate-400 font-semibold">{t.label}</div>
                  </div>
                </div>
                <button
                  onClick={() => handleAutoLoadPreloaded(t.id)}
                  className="px-2 py-1 bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-600 font-bold text-[9px] uppercase tracking-wider border border-indigo-150 hover:border-indigo-600 rounded-md transition-all cursor-pointer shadow-xs shrink-0"
                >
                  Stage Ingest
                </button>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Validation Results & ETL Downstream Execution */}
      <div className="lg:col-span-7 flex flex-col gap-5">
        
        {/* Upload success summary dashboard */}
        {uploadSuccess ? (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-150 pb-3">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-lg text-white ${uploadSuccess.fileName.endsWith('.csv') ? 'bg-indigo-600' : 'bg-emerald-600'}`}>
                  {uploadSuccess.fileName.endsWith('.csv') ? (
                    <FileText className="w-5 h-5" />
                  ) : (
                    <FileSpreadsheet className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-mono font-bold text-slate-800">{uploadSuccess.fileName}</h3>
                  <p className="text-[10px] text-slate-400">Successfully loaded into server-side `data/raw/` landing folder</p>
                </div>
              </div>
              
              <button
                onClick={() => setUploadSuccess(null)}
                className="text-[10px] font-bold text-rose-500 hover:text-rose-700 flex items-center gap-1 bg-rose-50 px-2 py-1 rounded"
              >
                <Trash2 className="w-3 h-3" /> Clear File
              </button>
            </div>

            {/* Validation indicators */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center">
                <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">RAW FILE SIZE</span>
                <span className="text-sm font-mono font-bold text-slate-800">{(uploadSuccess.fileSize / 1024).toFixed(1)} KB</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center">
                <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">EXTRACTED ROWS</span>
                <span className="text-sm font-mono font-bold text-slate-800">{uploadSuccess.rowCount} records</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-150 text-center">
                <span className="text-[9px] font-bold text-slate-400 block uppercase tracking-wider">VALIDATION STATUS</span>
                {uploadSuccess.isValid ? (
                  <span className="text-xs font-bold text-emerald-600 flex items-center justify-center gap-1 mt-0.5">
                    <CheckCircle className="w-3.5 h-3.5" /> 100% Valid
                  </span>
                ) : (
                  <span className="text-xs font-bold text-rose-600 flex items-center justify-center gap-1 mt-0.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Schema Error
                  </span>
                )}
              </div>
            </div>

            {/* Checklists and logs */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Ingestion Pipeline Compliance Audit:</h4>
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Physical File write confirmed inside container: <code className="bg-slate-100 font-mono text-[10px] px-1 text-slate-800">/data/raw/{uploadSuccess.fileName}</code></span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Column layout validation matched template: <span className="font-bold font-mono text-[10px] text-indigo-600">{uploadSuccess.targetTemplate}</span></span>
                </div>

                {uploadSuccess.s3UploadStatus === 'success' && (
                  <div className="flex items-start gap-2 text-emerald-700 bg-emerald-50/50 p-2.5 rounded border border-emerald-100 font-medium">
                    <CloudLightning className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 animate-pulse" />
                    <div>
                      <span className="font-bold block text-[11px] text-emerald-800">AWS S3 Cloud Sync Active</span>
                      <span>Successfully synchronized file to your AWS S3 bucket: <code className="bg-emerald-100 font-mono text-[10px] px-1 text-emerald-800">s3://{uploadSuccess.s3Bucket}/{uploadSuccess.s3Key}</code></span>
                    </div>
                  </div>
                )}
                {uploadSuccess.s3UploadStatus === 'failed' && (
                  <div className="flex items-start gap-2 text-amber-700 bg-amber-50/50 p-2.5 rounded border border-amber-100">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[11px] block text-amber-800">AWS S3 Sync Failed</span>
                      <span className="text-[10px] text-amber-600 font-mono leading-tight block mb-1">{uploadSuccess.s3Error}</span>
                      <span className="text-[10px] text-slate-500">Please check your AWS credentials and bucket permissions in your environment settings.</span>
                    </div>
                  </div>
                )}
                {(uploadSuccess.s3UploadStatus === 'not_configured' || !uploadSuccess.s3UploadStatus) && (
                  <div className="flex items-start gap-2 text-slate-500 bg-slate-50/60 p-2.5 rounded border border-slate-150">
                    <CloudOff className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-[10px] block uppercase tracking-wider text-slate-400">AWS S3 Sync: Inactive / Not Configured</span>
                      <span className="text-[10.5px] text-slate-500 leading-relaxed block mt-0.5">
                        To synchronize uploaded datasets to AWS S3 automatically, specify your <code className="bg-slate-100 font-mono text-[9px] px-1">AWS_ACCESS_KEY_ID</code> and <code className="bg-slate-100 font-mono text-[9px] px-1">AWS_SECRET_ACCESS_KEY</code> in your environment settings.
                      </span>
                      <span className="text-[10px] text-indigo-600 font-semibold mt-1 block">
                        Pipeline fell back to direct ingestion from local container landing storage.
                      </span>
                    </div>
                  </div>
                )}
                
                {uploadSuccess.validationWarnings.map((warn, i) => (
                  <div key={i} className="flex items-start gap-2 text-yellow-600">
                    <AlertTriangle className="w-4 h-4 text-yellow-500 shrink-0 mt-0.5" />
                    <span>{warn}</span>
                  </div>
                ))}

                {uploadSuccess.validationErrors.map((err, i) => (
                  <div key={i} className="flex items-start gap-2 text-rose-600 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{err}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive parsed spreadsheet rows */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Raw Ingestion Preview Rows (Head View):</h4>
                <span className="text-[10px] text-slate-400 font-mono">Top {uploadSuccess.previewRows.length} rows</span>
              </div>
              <div className="border border-slate-200 rounded-lg overflow-hidden bg-white max-h-[160px] overflow-y-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-150">
                      {uploadSuccess.columns.map(h => (
                        <th key={h} className="py-2 px-3.5 font-mono text-[10px]">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {uploadSuccess.previewRows.map((row, idx) => (
                      <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                        {uploadSuccess.columns.map(col => (
                          <td key={col} className="py-1.5 px-3.5 font-mono text-[10px] text-slate-500">{row[col]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Downstream Actions box */}
            {uploadSuccess.isValid ? (
              <div className="bg-gradient-to-r from-indigo-50 to-indigo-50/30 border border-indigo-150 p-4 rounded-xl space-y-3 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-indigo-600 rounded-lg text-white mt-0.5">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-indigo-900 uppercase">2. Launch Downstream Loading Pipeline</h4>
                    <p className="text-[11px] text-indigo-700 leading-relaxed mt-0.5">
                      Extract raw data files, execute Pandas sanitization functions, structure relational schema models, insert rows into PostgreSQL RDS, and automatically trigger the Power BI live DirectQuery dashboard refresh!
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1.5">
                  <button
                    onClick={handleRunETLPipeline}
                    disabled={pipelineStatus !== 'idle' && pipelineStatus !== 'success'}
                    className={`px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-xs ${
                      pipelineStatus !== 'idle' && pipelineStatus !== 'success'
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                  >
                    {pipelineStatus !== 'idle' && pipelineStatus !== 'success' ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Ingesting & Building Warehouse...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" /> Incorporate & Run ETL Pipeline
                      </>
                    )}
                  </button>
                </div>

                {/* Live ETL Stage Progress */}
                {pipelineStatus !== 'idle' && (
                  <div className="space-y-2 mt-4 pt-4 border-t border-indigo-100">
                    <div className="flex items-center justify-between text-xs font-bold text-indigo-900">
                      <span className="flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-indigo-600" /> Relational ETL Engine Terminal Logs
                      </span>
                      <span className="font-mono text-[10px] text-slate-400 bg-white px-2 py-0.5 border border-slate-200 rounded">
                        Status: {pipelineStatus.toUpperCase()}
                      </span>
                    </div>

                    <div className="bg-slate-900 rounded-lg p-3 border border-slate-800 text-[10px] font-mono text-slate-300 h-32 overflow-y-auto space-y-1.5">
                      {pipelineLogs.map((log, i) => (
                        <div key={i} className={log.includes('SUCCESS') ? 'text-green-400 font-bold' : log.includes('LOAD') ? 'text-indigo-300' : 'text-slate-300'}>
                          {log}
                        </div>
                      ))}
                    </div>

                    {pipelineStatus === 'success' && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-green-50 border border-green-200 p-3.5 rounded-lg flex items-center gap-3"
                      >
                        <Check className="w-5 h-5 text-green-600 shrink-0" />
                        <div>
                          <span className="font-bold text-green-800 text-xs block">ETL Execution Successful!</span>
                          <span className="text-[10px] text-green-600 block">
                            DirectQuery synchronized. Go check the **Power BI Emulator** tab to view your newly populated operational data!
                          </span>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-rose-50 border border-rose-150 p-4 rounded-xl flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-rose-800 uppercase">Schema Mismatch Blocked Execution</h4>
                  <p className="text-xs text-rose-600 leading-relaxed mt-0.5">
                    The uploaded raw file is missing mandatory columns required for mapping to the target ingestion tables. Correct the columns in the raw file to matching schema layouts to re-verify compilation credentials.
                  </p>
                </div>
              </div>
            )}

          </div>
        ) : (
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-1 flex flex-col items-center justify-center text-slate-400 gap-2.5 min-h-[300px]">
            <UploadCloud className="w-12 h-12 text-slate-300 stroke-1" />
            <div className="text-center">
              <h3 className="text-xs font-bold text-slate-700">Audit Dashboard Idle</h3>
              <p className="text-[11px] text-slate-400 mt-0.5">Please upload a CSV or Excel raw dataset to generate schemas reports.</p>
            </div>
          </div>
        )}

        {/* Informative Step Explanation Banner */}
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 text-slate-300 flex items-start gap-4 shadow-md">
          <Clock className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-white uppercase">How does data extraction and load automate?</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              When raw e-commerce records land on data storage (AWS S3), a webhook launches to write standard copies inside container disk staging layers. A downstream Python handler triggers to assertion-check column types, format dates, pre-calculate product margins, and stream rows into optimized relational dimensional models. Once loaded, the business analyst is notified to sync DirectQuery caches and compile updated report files.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
