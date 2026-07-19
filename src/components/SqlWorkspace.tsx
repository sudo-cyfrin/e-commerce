import React, { useState, useMemo } from 'react';
import { 
  Database, Play, BookOpen, Layers, Terminal, Sparkles, CheckCircle2, 
  HelpCircle, ChevronRight, Copy, AlertCircle, RefreshCw, Code 
} from 'lucide-react';
import { BIData } from '../utils/dataGenerator';

interface SqlWorkspaceProps {
  biData: BIData;
}

interface PredefinedQuery {
  id: string;
  title: string;
  description: string;
  sql: string;
  technique: string;
}

const PREDEFINED_QUERIES: PredefinedQuery[] = [
  {
    id: 'monthly-sales',
    title: 'Monthly Revenue & Growth Rate (Window Functions)',
    description: 'Calculates monthly gross revenue, previous month revenue, and percentage growth rate using PostgreSQL window LAG() functions.',
    technique: 'Window Functions (LAG, OVER), DATE_TRUNC, SUM aggregates',
    sql: `WITH monthly_sales AS (
  SELECT 
    DATE_TRUNC('month', order_date)::DATE as sales_month,
    SUM(total_amount) as current_month_revenue,
    COUNT(order_id) as total_orders
  FROM orders
  WHERE status != 'Returned'
  GROUP BY 1
)
SELECT 
  sales_month,
  current_month_revenue,
  LAG(current_month_revenue, 1) OVER (ORDER BY sales_month) as prev_month_revenue,
  ROUND(
    ((current_month_revenue - LAG(current_month_revenue, 1) OVER (ORDER BY sales_month)) 
    / COALESCE(LAG(current_month_revenue, 1) OVER (ORDER BY sales_month), 1)) * 100, 
    2
  ) as growth_rate_pct,
  total_orders
FROM monthly_sales
ORDER BY sales_month DESC;`
  },
  {
    id: 'top-customers',
    title: 'Top 10 High-Value Customers (CTEs & Joins)',
    description: 'Retrieves the top 10 customers based on total successful order amounts, joining customers and orders, filtering out returned shipments.',
    technique: 'Common Table Expressions (CTEs), INNER JOIN, SUM, rank filters',
    sql: `WITH customer_revenue AS (
  SELECT 
    o.customer_id,
    c.name,
    c.region,
    c.tier,
    SUM(o.total_amount) as total_spent,
    COUNT(o.order_id) as successful_orders
  FROM orders o
  INNER JOIN customers c ON o.customer_id = c.customer_id
  WHERE o.status != 'Returned'
  GROUP BY o.customer_id, c.name, c.region, c.tier
)
SELECT 
  customer_id,
  name,
  region,
  tier,
  ROUND(total_spent::numeric, 2) as total_spent,
  successful_orders
FROM customer_revenue
ORDER BY total_spent DESC
LIMIT 10;`
  },
  {
    id: 'inventory-turnover',
    title: 'Inventory Turnover & Reorder Warnings',
    description: 'Reports product SKUs needing safety reorders, matching available warehouse quantities with suppliers.',
    technique: 'Conditional CASE statement, Joins, mathematical thresholds',
    sql: `SELECT 
  p.product_id,
  p.name as product_name,
  p.category,
  p.stock_level,
  p.reorder_point,
  s.name as supplier_name,
  s.country as supplier_origin,
  CASE 
    WHEN p.stock_level = 0 THEN 'OUT OF STOCK (CRITICAL)'
    WHEN p.stock_level <= p.reorder_point THEN 'REORDER REQUIRED'
    ELSE 'HEALTHY'
  END as inventory_status
FROM products p
LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
WHERE p.stock_level <= p.reorder_point
ORDER BY p.stock_level ASC;`
  },
  {
    id: 'returns-by-category',
    title: 'Returns Rate Analysis by Product Category',
    description: 'Quantifies return counts against gross ordered units to identify potential quality issues or defective item batches.',
    technique: 'CASE WHEN aggregation, percentage margins, Group By',
    sql: `SELECT 
  p.category,
  COUNT(o.order_id) as total_orders,
  SUM(CASE WHEN o.status = 'Returned' THEN 1 ELSE 0 END) as returned_orders,
  ROUND(
    (SUM(CASE WHEN o.status = 'Returned' THEN 1 ELSE 0 END)::DECIMAL / COUNT(o.order_id)) * 100, 
    2
  ) as return_rate_pct,
  SUM(CASE WHEN o.status = 'Returned' THEN o.total_amount ELSE 0 END) as total_refunded_amount
FROM orders o
INNER JOIN products p ON o.product_id = p.product_id
GROUP BY p.category
ORDER BY return_rate_pct DESC;`
  }
];

export default function SqlWorkspace({ biData }: SqlWorkspaceProps) {
  const [selectedQueryId, setSelectedQueryId] = useState<string>('monthly-sales');
  const [queryText, setQueryText] = useState<string>(PREDEFINED_QUERIES[0].sql);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [queryResult, setQueryResult] = useState<any[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // AI Explanation parameters
  const [aiExplanation, setAiExplanation] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Schema sidebar database tables definition
  const tablesMetadata = [
    { name: 'customers', cols: ['customer_id (PK)', 'name', 'email', 'region', 'signup_date', 'tier'] },
    { name: 'products', cols: ['product_id (PK)', 'name', 'category', 'price', 'cost', 'stock_level', 'reorder_point', 'supplier_id (FK)'] },
    { name: 'orders', cols: ['order_id (PK)', 'customer_id (FK)', 'product_id (FK)', 'order_date', 'quantity', 'total_amount', 'payment_method', 'status', 'shipping_cost'] },
    { name: 'suppliers', cols: ['supplier_id (PK)', 'name', 'contact', 'rating', 'country'] },
    { name: 'returns', cols: ['return_id (PK)', 'order_id (FK)', 'return_date', 'reason', 'refund_amount'] }
  ];

  // Map predefined query selection to query Text and reset results
  const handleQuerySelect = (id: string) => {
    setSelectedQueryId(id);
    const query = PREDEFINED_QUERIES.find(q => q.id === id);
    if (query) {
      setQueryText(query.sql);
      setQueryResult(null);
      setErrorMsg(null);
      setAiExplanation('');
    }
  };

  // Run selected query against client-side datasets
  const handleRunQuery = () => {
    setIsLoading(true);
    setErrorMsg(null);
    
    setTimeout(() => {
      try {
        let results: any[] = [];
        
        // Dynamic mock evaluation based on selected ID
        if (selectedQueryId === 'monthly-sales') {
          // Accumulate orders by month
          const months: Record<string, { Revenue: number; Orders: number }> = {};
          biData.orders.forEach(o => {
            if (o.status === 'Returned') return;
            const date = new Date(o.order_date);
            const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!months[key]) months[key] = { Revenue: 0, Orders: 0 };
            months[key].Revenue += o.total_amount;
            months[key].Orders += 1;
          });

          const sortedMonths = Object.entries(months).sort((a, b) => b[0].localeCompare(a[0]));
          results = sortedMonths.map(([month, stats], idx) => {
            const nextIdx = idx + 1;
            const nextMonthValue = nextIdx < sortedMonths.length ? sortedMonths[nextIdx][1].Revenue : 0;
            const growthRate = nextMonthValue > 0 ? ((stats.Revenue - nextMonthValue) / nextMonthValue) * 100 : 0;
            
            return {
              sales_month: `${month}-01`,
              current_month_revenue: parseFloat(stats.Revenue.toFixed(2)),
              prev_month_revenue: nextMonthValue > 0 ? parseFloat(nextMonthValue.toFixed(2)) : null,
              growth_rate_pct: nextMonthValue > 0 ? parseFloat(growthRate.toFixed(2)) : 0,
              total_orders: stats.Orders
            };
          });
        } 
        else if (selectedQueryId === 'top-customers') {
          results = [...biData.customers]
            .sort((a, b) => b.total_spent - a.total_spent)
            .slice(0, 10)
            .map(c => ({
              customer_id: c.customer_id,
              name: c.name,
              region: c.region,
              tier: c.tier,
              total_spent: c.total_spent,
              successful_orders: c.order_count
            }));
        } 
        else if (selectedQueryId === 'inventory-turnover') {
          results = biData.products
            .filter(p => p.stock_level <= p.reorder_point)
            .map(p => {
              const supplier = biData.suppliers.find(s => s.supplier_id === p.supplier_id);
              return {
                product_id: p.product_id,
                product_name: p.name,
                category: p.category,
                stock_level: p.stock_level,
                reorder_point: p.reorder_point,
                supplier_name: supplier?.name || 'N/A',
                supplier_origin: supplier?.country || 'N/A',
                inventory_status: p.stock_level === 0 ? 'OUT OF STOCK (CRITICAL)' : 'REORDER REQUIRED'
              };
            });
        } 
        else if (selectedQueryId === 'returns-by-category') {
          const categoryStats: Record<string, { total: number; returns: number; refund: number }> = {};
          
          biData.orders.forEach(o => {
            const prod = biData.products.find(p => p.product_id === o.product_id);
            if (!prod) return;
            
            if (!categoryStats[prod.category]) {
              categoryStats[prod.category] = { total: 0, returns: 0, refund: 0 };
            }
            categoryStats[prod.category].total += 1;
            
            if (o.status === 'Returned') {
              categoryStats[prod.category].returns += 1;
              categoryStats[prod.category].refund += o.total_amount;
            }
          });

          results = Object.entries(categoryStats).map(([cat, stat]) => ({
            category: cat,
            total_orders: stat.total,
            returned_orders: stat.returns,
            return_rate_pct: parseFloat(((stat.returns / stat.total) * 100).toFixed(2)),
            total_refunded_amount: parseFloat(stat.refund.toFixed(2))
          })).sort((a, b) => b.return_rate_pct - a.return_rate_pct);
        }

        setQueryResult(results);
      } catch (err: any) {
        setErrorMsg(`Syntax Error: ${err.message || 'Database execution parse error.'}`);
      } finally {
        setIsLoading(false);
      }
    }, 600);
  };

  // Explains the active SQL query by sending to Gemini API
  const handleExplainQuery = async () => {
    setIsAiLoading(true);
    setAiExplanation('');
    
    try {
      const activeQuery = PREDEFINED_QUERIES.find(q => q.id === selectedQueryId);
      const res = await fetch('/api/explain-query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sql: queryText,
          technique: activeQuery?.technique || 'General PostgreSQL Query'
        })
      });
      
      const data = await res.json();
      if (data.explanation) {
        setAiExplanation(data.explanation);
      } else {
        setAiExplanation('Error: Could not retrieve explanation from AI Studio service. Please check your credentials.');
      }
    } catch (e: any) {
      setAiExplanation(`Failed to communicate with Gemini API: ${e.message}`);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
      
      {/* SCHEMA EXPLORER SIDEBAR */}
      <div className="xl:col-span-3 bg-white p-4.5 rounded-xl border border-gray-200 shadow-sm flex flex-col h-full">
        <div className="flex items-center gap-2 mb-4">
          <Database className="w-5 h-5 text-blue-600" />
          <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Postgres DB Schema</h2>
        </div>

        <p className="text-[11px] text-gray-500 mb-4 leading-relaxed">
          Operational OLTP schema synchronized for transaction tracking. Re-indexed for fast analytical reports.
        </p>

        <div className="flex-1 overflow-y-auto space-y-3.5 max-h-[480px]">
          {tablesMetadata.map(table => (
            <div key={table.name} className="border border-gray-150 rounded-lg p-3 bg-gray-50/50">
              <div className="flex items-center gap-1.5 mb-2">
                <Layers className="w-3.5 h-3.5 text-slate-500" />
                <span className="text-xs font-bold text-gray-800 font-mono">public.{table.name}</span>
              </div>
              <div className="grid grid-cols-1 gap-1 pl-5">
                {table.cols.map(col => (
                  <div key={col} className="text-[10px] font-mono text-gray-500 flex items-center justify-between">
                    <span>{col.split(' ')[0]}</span>
                    {col.includes('PK') && <span className="text-[8px] bg-blue-100 text-blue-700 font-bold px-1 rounded">PK</span>}
                    {col.includes('FK') && <span className="text-[8px] bg-amber-100 text-amber-700 font-bold px-1 rounded">FK</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SQL CONSOLE & WORKSPACE */}
      <div className="xl:col-span-9 flex flex-col gap-5">
        
        {/* SELECT PREDEFINED REPORT */}
        <div className="bg-white p-4.5 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-blue-600" />
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Precompiled SQL Analytics Scripts</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PREDEFINED_QUERIES.map(q => (
              <button
                key={q.id}
                onClick={() => handleQuerySelect(q.id)}
                className={`p-3 text-left rounded-lg text-xs border transition ${
                  selectedQueryId === q.id 
                    ? 'border-blue-500 bg-blue-50/30 font-semibold text-blue-900' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700'
                }`}
              >
                <div className="font-bold flex items-center gap-1">
                  <ChevronRight className="w-3.5 h-3.5 text-blue-500" /> {q.title.split(' (')[0]}
                </div>
                <div className="text-[10px] text-gray-500 mt-1 truncate">{q.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* INTERACTIVE SQL CODE CONSOLE */}
        <div className="bg-slate-900 rounded-xl border border-slate-750 shadow-xl overflow-hidden flex flex-col">
          <div className="bg-slate-850 px-4 py-2.5 border-b border-slate-750 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-sky-400" />
              <span className="text-xs font-mono font-bold text-slate-300">PostgreSQL Query Editor (v15.2)</span>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={handleRunQuery}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 text-xs text-white font-bold rounded-lg transition shadow-md"
              >
                {isLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 text-green-300 fill-current" />}
                Execute SQL
              </button>
              <button 
                onClick={handleExplainQuery}
                disabled={isAiLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-700 hover:bg-purple-600 disabled:bg-slate-800 text-xs text-white font-bold rounded-lg transition shadow-md"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                Explain Query Plan
              </button>
            </div>
          </div>

          {/* EDITABLE TEXTAREA */}
          <div className="relative">
            <textarea
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              className="w-full h-44 bg-slate-950 text-emerald-400 font-mono text-xs p-4 focus:outline-none focus:ring-0 resize-none border-b border-slate-800 leading-relaxed"
              spellCheck="false"
            />
            <div className="absolute bottom-2.5 right-3 text-[10px] font-mono text-slate-500 select-none">
              SQL ANSI standard compliant
            </div>
          </div>

          {/* PRETTY DATABASE RESULTS GRID */}
          <div className="p-4 bg-white text-gray-800 min-h-[160px] max-h-[300px] overflow-auto">
            {errorMsg && (
              <div className="bg-rose-50 text-rose-800 p-4 rounded-lg border border-rose-150 flex items-start gap-2 text-xs">
                <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Execution Failed:</span>
                  <p className="mt-1 font-mono text-[11px] bg-rose-100 p-2 rounded">{errorMsg}</p>
                </div>
              </div>
            )}

            {!queryResult && !errorMsg && !isLoading && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-400 gap-2">
                <Code className="w-8 h-8 text-gray-300" />
                <p className="text-xs">Execute the active query to display transaction tables results...</p>
              </div>
            )}

            {isLoading && (
              <div className="flex flex-col items-center justify-center py-8 text-gray-400 gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-blue-500" />
                <p className="text-xs font-medium">Running relational query scan...</p>
              </div>
            )}

            {queryResult && !isLoading && !errorMsg && (
              <div className="flex flex-col">
                <div className="flex items-center justify-between mb-3 text-xs">
                  <span className="text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Query Executed Success
                  </span>
                  <span className="text-gray-400 font-mono text-[10px]">Returned {queryResult.length} rows</span>
                </div>
                <div className="overflow-x-auto border border-gray-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-200 uppercase font-mono text-[10px]">
                      <tr>
                        {Object.keys(queryResult[0]).map(key => (
                          <th key={key} className="py-2.5 px-3.5">{key}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-150 font-mono text-[11px] text-gray-700 font-medium">
                      {queryResult.map((row, idx) => (
                        <tr key={idx} className="hover:bg-blue-50/20 transition">
                          {Object.values(row).map((val: any, vIdx) => (
                            <td key={vIdx} className="py-2 px-3.5 max-w-xs truncate">
                              {val === null ? (
                                <span className="text-gray-400 italic">NULL</span>
                              ) : typeof val === 'number' && !Number.isInteger(val) ? (
                                val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              ) : typeof val === 'number' ? (
                                val.toLocaleString()
                              ) : (
                                String(val)
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI EXPLANATION SECTION (GEMINI MODEL DRIVEN) */}
        {(isAiLoading || aiExplanation) && (
          <div className="bg-purple-50 rounded-xl border border-purple-150 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-5 h-5 text-purple-600 animate-pulse" />
              <h4 className="text-xs font-bold text-purple-950 uppercase tracking-wider">AI Optimizer Query plan explanation</h4>
            </div>

            {isAiLoading ? (
              <div className="flex items-center gap-3 py-4 text-purple-700">
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span className="text-xs font-medium font-mono">Gemini analyzer mapping execution nodes, index plans, and join hierarchies...</span>
              </div>
            ) : (
              <div className="text-xs text-purple-900 leading-relaxed space-y-2 font-sans bg-white p-4 rounded-lg border border-purple-100 whitespace-pre-wrap max-h-60 overflow-y-auto">
                {aiExplanation}
              </div>
            )}
          </div>
        )}

      </div>

    </div>
  );
}
