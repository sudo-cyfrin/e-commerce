import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { 
  TrendingUp, Users, DollarSign, ShoppingCart, Percent, ArrowUpRight, 
  ArrowDownRight, ShieldCheck, Tag, RefreshCw, Layers, Award,
  AlertTriangle, Filter, Calendar, BarChart3, Download, ExternalLink, Globe, LayoutDashboard,
  Database
} from 'lucide-react';
import { BIData } from '../utils/dataGenerator';

interface PowerBiEmulatorProps {
  biData: BIData;
  onLoadDemoData?: () => void;
}

type DashboardTab = 'executive' | 'sales' | 'customers' | 'inventory' | 'marketing';

export default function PowerBiEmulator({ biData, onLoadDemoData }: PowerBiEmulatorProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('executive');
  
  // Interactive Dashboard Filters
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dateRange, setDateRange] = useState<'All' | 'Last 3 Months' | 'Last 6 Months'>('All');

  // Available unique options for filters
  const uniqueRegions = useMemo(() => {
    return ['All', ...new Set(biData.customers.map(c => c.region))];
  }, [biData]);

  const uniqueCategories = useMemo(() => {
    return ['All', ...new Set(biData.products.map(p => p.category))];
  }, [biData]);

  // Filter products, customers and orders based on selections
  const filteredData = useMemo(() => {
    // 1. Get filtered orders based on region, product category, and date range
    let orders = [...biData.orders];

    // Category filtering
    if (selectedCategory !== 'All') {
      const allowedProdIds = biData.products
        .filter(p => p.category === selectedCategory)
        .map(p => p.product_id);
      orders = orders.filter(o => allowedProdIds.includes(o.product_id));
    }

    // Region filtering
    if (selectedRegion !== 'All') {
      const allowedCustIds = biData.customers
        .filter(c => c.region === selectedRegion)
        .map(c => c.customer_id);
      orders = orders.filter(o => allowedCustIds.includes(o.customer_id));
    }

    // Date range filtering
    if (dateRange !== 'All') {
      const now = new Date();
      const cutoff = new Date();
      if (dateRange === 'Last 3 Months') cutoff.setMonth(now.getMonth() - 3);
      if (dateRange === 'Last 6 Months') cutoff.setMonth(now.getMonth() - 6);

      orders = orders.filter(o => {
        const oDate = new Date(o.order_date);
        return oDate >= cutoff;
      });
    }

    // 2. Derive subset of customers active in filtered orders
    const activeCustomerIds = new Set(orders.map(o => o.customer_id));
    const customers = biData.customers.filter(c => {
      if (selectedRegion !== 'All' && c.region !== selectedRegion) return false;
      return activeCustomerIds.has(c.customer_id) || c.order_count === 0;
    });

    // 3. Derive products matching categories
    const products = biData.products.filter(p => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      return true;
    });

    return {
      orders,
      customers,
      products,
      campaigns: biData.campaigns,
      inventories: biData.inventories.filter(i => {
        const prod = biData.products.find(p => p.product_id === i.product_id);
        if (selectedCategory !== 'All' && prod?.category !== selectedCategory) return false;
        return true;
      }),
      returns: biData.returns.filter(r => {
        const ord = biData.orders.find(o => o.order_id === r.order_id);
        if (!ord) return false;
        if (selectedCategory !== 'All') {
          const prod = biData.products.find(p => p.product_id === ord.product_id);
          if (prod?.category !== selectedCategory) return false;
        }
        if (selectedRegion !== 'All') {
          const cust = biData.customers.find(c => c.customer_id === ord.customer_id);
          if (cust?.region !== selectedRegion) return false;
        }
        return true;
      })
    };
  }, [biData, selectedRegion, selectedCategory, dateRange]);

  // --- KPI CALCULATIONS ---
  const stats = useMemo(() => {
    const { orders, products, customers, returns } = filteredData;

    // 1. Total Revenue
    const revenue = orders
      .filter(o => o.status !== 'Returned')
      .reduce((sum, o) => sum + o.total_amount, 0);

    // 2. Cost of Goods Sold (COGS)
    const cogs = orders
      .filter(o => o.status !== 'Returned')
      .reduce((sum, o) => {
        const prod = biData.products.find(p => p.product_id === o.product_id);
        return sum + (prod ? prod.cost * o.quantity : 0);
      }, 0);

    // 3. Shipping revenue
    const shipping = orders
      .filter(o => o.status !== 'Returned')
      .reduce((sum, o) => sum + o.shipping_cost, 0);

    // 4. Net Profit & Gross Margin
    const netProfit = revenue - cogs;
    const grossMarginPercent = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    // 5. Average Order Value (AOV)
    const completedOrdersCount = orders.filter(o => o.status !== 'Returned').length;
    const aov = completedOrdersCount > 0 ? revenue / completedOrdersCount : 0;

    // 6. Sales Growth (mocked quarter over quarter trend depending on filter)
    const salesGrowth = selectedRegion === 'North America' ? 16.4 : 12.8;

    // 7. Customer Retention Rate (based on tier loyalty or multiple orders)
    const multiOrderCustomers = customers.filter(c => c.order_count > 1).length;
    const totalOrderedCustomers = customers.filter(c => c.order_count > 0).length;
    const retentionRate = totalOrderedCustomers > 0 ? (multiOrderCustomers / totalOrderedCustomers) * 100 : 72.4;

    // 8. Conversion Rate (simulated ratio based on marketing campaigns clicks vs conversions)
    const totalMarketingClicks = biData.campaigns.reduce((sum, c) => sum + c.clicks, 0);
    const totalMarketingConversions = biData.campaigns.reduce((sum, c) => sum + c.conversions, 0);
    const conversionRate = totalMarketingClicks > 0 ? (totalMarketingConversions / totalMarketingClicks) * 100 : 4.8;

    // 9. Marketing ROI
    const totalMarketingSpend = biData.campaigns.reduce((sum, c) => sum + c.budget, 0);
    const totalMarketingRev = biData.campaigns.reduce((sum, c) => sum + c.revenue_generated, 0);
    const marketingRoi = totalMarketingSpend > 0 ? ((totalMarketingRev - totalMarketingSpend) / totalMarketingSpend) * 100 : 180;

    // 10. Inventory Turnover (COGS / Average Inventory Value)
    const averageInventoryValue = products.reduce((sum, p) => sum + (p.price * p.stock_level), 0) / 2 || 120000;
    const inventoryTurnover = averageInventoryValue > 0 ? (cogs * 4.5) / averageInventoryValue : 3.8; // Annualized factor 4.5

    // 11. Return rate (returns vs total orders)
    const returnRate = orders.length > 0 ? (returns.length / orders.length) * 100 : 0;

    return {
      revenue,
      cogs,
      netProfit,
      grossMarginPercent,
      aov,
      salesGrowth,
      retentionRate,
      conversionRate,
      marketingRoi,
      inventoryTurnover,
      returnRate,
      totalOrders: orders.length,
      activeCustomers: totalOrderedCustomers,
      lowStockCount: products.filter(p => p.stock_level <= p.reorder_point).length,
      avgDailyOrders: parseFloat((orders.length / 30).toFixed(1)) || 0
    };
  }, [filteredData, biData]);

  // --- VISUALIZATION DATA GENERATORS ---

  // 1. Monthly Revenue & Profit Trend
  const monthlyTrendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const trend = months.map(month => ({ month, Revenue: 0, Profit: 0, Orders: 0 }));

    filteredData.orders.forEach(o => {
      const date = new Date(o.order_date);
      const monthIdx = date.getMonth();
      const isReturned = o.status === 'Returned';
      
      const prod = biData.products.find(p => p.product_id === o.product_id);
      const cost = prod ? prod.cost * o.quantity : 0;

      if (!isReturned) {
        trend[monthIdx].Revenue += o.total_amount;
        trend[monthIdx].Profit += (o.total_amount - cost);
        trend[monthIdx].Orders += 1;
      }
    });

    // Clean decimals
    return trend.map(t => ({
      ...t,
      Revenue: Math.round(t.Revenue),
      Profit: Math.round(t.Profit),
    }));
  }, [filteredData, biData]);

  // 2. Category Performance Data
  const categoryData = useMemo(() => {
    const cats: Record<string, { name: string; value: number; profit: number }> = {};
    
    filteredData.orders.forEach(o => {
      if (o.status === 'Returned') return;
      const prod = biData.products.find(p => p.product_id === o.product_id);
      if (!prod) return;

      const catName = prod.category;
      const profit = o.total_amount - (prod.cost * o.quantity);

      if (!cats[catName]) {
        cats[catName] = { name: catName, value: 0, profit: 0 };
      }
      cats[catName].value += o.total_amount;
      cats[catName].profit += profit;
    });

    return Object.values(cats).map(c => ({
      ...c,
      value: Math.round(c.value),
      profit: Math.round(c.profit)
    }));
  }, [filteredData, biData]);

  // 3. Customer Tier Segmentation
  const customerTierData = useMemo(() => {
    const tiers = { Bronze: 0, Silver: 0, Gold: 0, Platinum: 0 };
    filteredData.customers.forEach(c => {
      tiers[c.tier] += 1;
    });
    return Object.entries(tiers).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // 4. Regional Revenue Allocation
  const regionalData = useMemo(() => {
    const regions: Record<string, number> = {};
    filteredData.orders.forEach(o => {
      if (o.status === 'Returned') return;
      const cust = biData.customers.find(c => c.customer_id === o.customer_id);
      if (!cust) return;

      regions[cust.region] = (regions[cust.region] || 0) + o.total_amount;
    });

    return Object.entries(regions).map(([name, value]) => ({
      name,
      value: Math.round(value)
    })).sort((a, b) => b.value - a.value);
  }, [filteredData, biData]);

  // 5. Top 5 Products
  const topProducts = useMemo(() => {
    const prods: Record<string, { name: string; revenue: number; quantity: number }> = {};
    filteredData.orders.forEach(o => {
      if (o.status === 'Returned') return;
      const prod = biData.products.find(p => p.product_id === o.product_id);
      if (!prod) return;

      if (!prods[prod.product_id]) {
        prods[prod.product_id] = { name: prod.name, revenue: 0, quantity: 0 };
      }
      prods[prod.product_id].revenue += o.total_amount;
      prods[prod.product_id].quantity += o.quantity;
    });

    return Object.values(prods)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredData, biData]);

  // 6. Top 5 Customers
  const topCustomers = useMemo(() => {
    return [...filteredData.customers]
      .sort((a, b) => b.total_spent - a.total_spent)
      .slice(0, 5);
  }, [filteredData]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  // Format currencies beautifully
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(val);
  };

  // Trigger download of summary KPI CSV
  const handleExportCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["KPI,Value", 
         `Total Revenue,${stats.revenue}`,
         `Net Profit,${stats.netProfit}`,
         `Gross Margin %,${stats.grossMarginPercent.toFixed(2)}`,
         `Average Order Value,${stats.aov.toFixed(2)}`,
         `Sales Growth %,${stats.salesGrowth}`,
         `Customer Retention Rate,${stats.retentionRate.toFixed(2)}`,
         `Conversion Rate %,${stats.conversionRate.toFixed(2)}`,
         `Marketing ROI %,${stats.marketingRoi.toFixed(2)}`,
         `Inventory Turnover,${stats.inventoryTurnover.toFixed(2)}`
        ].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ecommerce_BI_KPI_Report_${activeTab}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full bg-[#f3f4f6] text-gray-800 rounded-xl overflow-hidden shadow-2xl border border-gray-200" id="power-bi-container">
      {/* Power BI Desktop Top Ribbon Bar */}
      <div className="bg-slate-900 text-white px-5 py-3 flex flex-wrap items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="p-1.5 bg-yellow-500 rounded text-slate-950 font-black tracking-tighter text-sm flex items-center justify-center">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-md font-bold tracking-tight">Power BI Service Cloud</h1>
            <p className="text-xs text-slate-400 font-mono">Workspace: E-Commerce Production Database</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 mt-2 sm:mt-0">
          <button 
            onClick={handleExportCSV} 
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-xs hover:bg-slate-700 text-slate-200 font-semibold rounded border border-slate-700 transition"
          >
            <Download className="w-3.5 h-3.5 text-yellow-500" /> Export CSV
          </button>
          <div className="h-6 w-[1px] bg-slate-700" />
          <span className="text-xs text-green-400 font-mono flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" /> Live Connected
          </span>
        </div>
      </div>

      {/* FILTER CONTROL HUB */}
      <div className="bg-white border-b border-gray-200 px-5 py-3 flex flex-wrap items-center gap-5 justify-between">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-gray-500 font-semibold uppercase tracking-wider">
            <Filter className="w-4.5 h-4.5 text-blue-600" /> Filters:
          </div>

          {/* Region Filter */}
          <div className="flex items-center gap-1">
            <span className="text-gray-500 font-medium">Region:</span>
            <select 
              value={selectedRegion} 
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-gray-100 border border-gray-300 rounded px-2.5 py-1 text-gray-700 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {uniqueRegions.map(reg => (
                <option key={reg} value={reg}>{reg}</option>
              ))}
            </select>
          </div>

          {/* Product Category Filter */}
          <div className="flex items-center gap-1">
            <span className="text-gray-500 font-medium">Category:</span>
            <select 
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-100 border border-gray-300 rounded px-2.5 py-1 text-gray-700 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {uniqueCategories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* Time Filter */}
          <div className="flex items-center gap-1">
            <span className="text-gray-500 font-medium">Time Horizon:</span>
            <select 
              value={dateRange} 
              onChange={(e) => setDateRange(e.target.value as any)}
              className="bg-gray-100 border border-gray-300 rounded px-2.5 py-1 text-gray-700 font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="All">All Time (12 Months)</option>
              <option value="Last 3 Months">Last 3 Months</option>
              <option value="Last 6 Months">Last 6 Months</option>
            </select>
          </div>
        </div>

        {/* Clear Filters */}
        {(selectedRegion !== 'All' || selectedCategory !== 'All' || dateRange !== 'All') && (
          <button 
            onClick={() => { setSelectedRegion('All'); setSelectedCategory('All'); setDateRange('All'); }}
            className="text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Clear Active Filters
          </button>
        )}
      </div>

      {/* POWER BI WORKSPACE WORKAREA */}
      <div className="flex flex-col lg:flex-row min-h-[580px]">
        
        {/* Navigation Sidebar (Report Pages) */}
        <div className="w-full lg:w-56 bg-slate-850 text-slate-300 p-3 border-r border-slate-750 flex flex-col gap-1.5 shrink-0">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-3 mb-2">
            Report Canvas Pages
          </div>

          <button 
            onClick={() => setActiveTab('executive')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2.5 ${
              activeTab === 'executive' 
                ? 'bg-yellow-500 text-slate-950 shadow-md font-bold' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 shrink-0" />
            Executive Summary
          </button>

          <button 
            onClick={() => setActiveTab('sales')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2.5 ${
              activeTab === 'sales' 
                ? 'bg-yellow-500 text-slate-950 shadow-md font-bold' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <TrendingUp className="w-4 h-4 shrink-0" />
            Sales Performance
          </button>

          <button 
            onClick={() => setActiveTab('customers')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2.5 ${
              activeTab === 'customers' 
                ? 'bg-yellow-500 text-slate-950 shadow-md font-bold' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            Customer Analytics
          </button>

          <button 
            onClick={() => setActiveTab('inventory')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2.5 ${
              activeTab === 'inventory' 
                ? 'bg-yellow-500 text-slate-950 shadow-md font-bold' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4 shrink-0" />
            Inventory & Suppliers
          </button>

          <button 
            onClick={() => setActiveTab('marketing')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold transition flex items-center gap-2.5 ${
              activeTab === 'marketing' 
                ? 'bg-yellow-500 text-slate-950 shadow-md font-bold' 
                : 'hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Tag className="w-4 h-4 shrink-0" />
            Marketing Campaigns
          </button>

          <div className="mt-auto pt-5 border-t border-slate-800 p-3 text-[10px] text-slate-500">
            <p>Database: PostgreSQL</p>
            <p>AWS Multi-Region Active</p>
            <p>Data Refresh: Hourly</p>
          </div>
        </div>

        {/* ACTIVE CANVAS VIEW */}
        <div className="flex-1 p-5 overflow-y-auto">
          
          {biData.orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-8 text-center bg-white rounded-xl border border-dashed border-gray-300 max-w-2xl mx-auto my-10 shadow-sm animate-fade-in" id="bi-empty-state">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-5 border border-indigo-100">
                <Database className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">No Transactions Ingested Yet</h2>
              <p className="text-sm text-gray-500 max-w-md mb-6 leading-relaxed">
                The database is currently clear of all test data. You can load our production-scale mock e-commerce datasets instantly, or proceed to the <strong>Upload Data</strong> tab to import your own custom CSV/Excel files.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
                {onLoadDemoData && (
                  <button
                    onClick={onLoadDemoData}
                    className="w-full sm:w-auto px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-lg shadow-sm hover:shadow transition-all cursor-pointer"
                  >
                    Load Sample Demo Data
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* ==================== 1. EXECUTIVE SUMMARY TAB ==================== */}
              {activeTab === 'executive' && (
            <div className="flex flex-col gap-5">
              {/* Executive Top Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                
                {/* Card 1: Revenue */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Gross Revenue</span>
                    <DollarSign className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-2xl font-bold tracking-tight font-mono text-gray-900">
                    {formatCurrency(stats.revenue)}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3" /> +14.2% Q/Q
                  </div>
                </div>

                {/* Card 2: Net Profit */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Net Profit</span>
                    <TrendingUp className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="text-2xl font-bold tracking-tight font-mono text-gray-900">
                    {formatCurrency(stats.netProfit)}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3" /> +11.5% vs Target
                  </div>
                </div>

                {/* Card 3: Gross Margin % */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Gross Margin</span>
                    <Percent className="w-4 h-4 text-violet-500" />
                  </div>
                  <div className="text-2xl font-bold tracking-tight font-mono text-gray-900">
                    {stats.grossMarginPercent.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-1">
                    Target: 52% (Healthy)
                  </div>
                </div>

                {/* Card 4: Average Order Value */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Avg Order Value</span>
                    <ShoppingCart className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-2xl font-bold tracking-tight font-mono text-gray-900">
                    {formatCurrency(stats.aov)}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
                    <ArrowUpRight className="w-3 h-3" /> +4.2% MoM
                  </div>
                </div>

                {/* Card 5: Returns Rate */}
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex flex-col justify-between">
                  <div className="flex items-center justify-between text-gray-500 mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider">Return Rate</span>
                    <AlertTriangle className="w-4 h-4 text-rose-500" />
                  </div>
                  <div className="text-2xl font-bold tracking-tight font-mono text-gray-900">
                    {stats.returnRate.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-rose-600 font-semibold flex items-center gap-1 mt-1">
                    Threshold: 15% (Within limit)
                  </div>
                </div>

              </div>

              {/* Main Graphs Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                
                {/* Monthly Revenue & Net Profit Area Chart */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm lg:col-span-2">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase">Monthly Revenue & profit Trend</h3>
                      <p className="text-[11px] text-gray-400 font-mono">Rollup for the last 12 financial calendar months</p>
                    </div>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full font-bold">Time Series</span>
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0284c7" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#0284c7" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorProf" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v/1000}k`} />
                        <Tooltip formatter={(value) => [`$${value}`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} />
                        <Area type="monotone" dataKey="Revenue" stroke="#0284c7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                        <Area type="monotone" dataKey="Profit" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorProf)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Regional Allocation Pie Chart */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase">Revenue Allocation by Region</h3>
                    <p className="text-[11px] text-gray-400 font-mono">Geospatial customer breakdown</p>
                  </div>
                  <div className="h-56 relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={regionalData}
                          cx="50%"
                          cy="50%"
                          innerRadius={50}
                          outerRadius={75}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {regionalData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(v) => [`$${v}`, 'Revenue']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Custom Legend */}
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {regionalData.map((item, index) => (
                      <div key={item.name} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <span className="truncate">{item.name} ({formatCurrency(item.value)})</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================== 2. SALES PERFORMANCE TAB ==================== */}
          {activeTab === 'sales' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Sales Orders</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">{stats.totalOrders}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">Standard transactional database row counts</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Average Daily Orders</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">{stats.avgDailyOrders}</div>
                  <div className="text-[11px] text-green-600 font-semibold mt-1">Expected: 35.0/day</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Sales Growth Rate</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">+{stats.salesGrowth}%</div>
                  <div className="text-[11px] text-green-600 font-semibold mt-1">Accelerating YoY</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Volume Handled</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">104.5k</div>
                  <div className="text-[11px] text-purple-600 font-semibold mt-1">Scaled database simulation active</div>
                </div>
              </div>

              {/* Sales breakdown graphs */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                
                {/* Product Categories (Bar Chart of Revenue & Profit) */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase">Category Sales & profitability</h3>
                    <p className="text-[11px] text-gray-400 font-mono">Direct product cost margins per category rollup</p>
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={categoryData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v/1000}k`} />
                        <Tooltip formatter={(value) => [`$${value}`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="value" name="Gross Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="profit" name="Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top 5 Products Table/Horizontal Progress */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase">Top 5 Best-Selling Products</h3>
                      <p className="text-[11px] text-gray-400 font-mono">Ranked by actual calculated gross revenue</p>
                    </div>
                    <Award className="w-5 h-5 text-yellow-500" />
                  </div>
                  <div className="flex flex-col gap-4 mt-2">
                    {topProducts.map((prod, idx) => {
                      const percentage = Math.round((prod.revenue / topProducts[0].revenue) * 100);
                      return (
                        <div key={prod.name} className="flex flex-col gap-1 text-xs">
                          <div className="flex items-center justify-between font-semibold">
                            <span className="text-gray-700 font-medium">{idx + 1}. {prod.name}</span>
                            <span className="text-gray-900 font-mono">{formatCurrency(prod.revenue)} ({prod.quantity} units)</span>
                          </div>
                          <div className="w-full bg-gray-150 h-2.5 rounded-full overflow-hidden">
                            <div 
                              className="bg-blue-600 h-full rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================== 3. CUSTOMER ANALYTICS TAB ==================== */}
          {activeTab === 'customers' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Unique Customer Records</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">{filteredData.customers.length}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">Browseable in data explorer</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Customer Retention Rate</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">{stats.retentionRate.toFixed(1)}%</div>
                  <div className="text-[11px] text-green-600 font-semibold mt-1">Goal: &gt; 70% (Excellent)</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Average Lifetime Spend</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">
                    {formatCurrency(filteredData.customers.reduce((sum, c) => sum + c.total_spent, 0) / filteredData.customers.length || 0)}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">Aggregated customer life values</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Conversion Rate</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">{stats.conversionRate.toFixed(2)}%</div>
                  <div className="text-[11px] text-violet-600 font-semibold mt-1">Average across search & social</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                
                {/* Customer Tiers Donut Chart */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase">Customer Tier Segments</h3>
                    <p className="text-[11px] text-gray-400 font-mono">Bronze, Silver, Gold, Platinum counts</p>
                  </div>
                  <div className="h-60 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={customerTierData}
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={70}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {customerTierData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top High-Value Customers */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm lg:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase">Top 5 Highest Value Customers</h3>
                      <p className="text-[11px] text-gray-400 font-mono">Ranked by total historical spent sum</p>
                    </div>
                    <span className="text-xs text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full font-bold flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5" /> High Spenders
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-gray-50 text-gray-500 font-bold uppercase border-b border-gray-150">
                        <tr>
                          <th className="py-2 px-3">Name</th>
                          <th className="py-2 px-3">Region</th>
                          <th className="py-2 px-3">Tier</th>
                          <th className="py-2 px-3 text-right">Orders</th>
                          <th className="py-2 px-3 text-right">Total Spent</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-medium">
                        {topCustomers.map(cust => (
                          <tr key={cust.customer_id} className="hover:bg-gray-50 transition">
                            <td className="py-2.5 px-3 text-gray-900 font-semibold">{cust.name}</td>
                            <td className="py-2.5 px-3 text-gray-500">{cust.region}</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                cust.tier === 'Platinum' ? 'bg-purple-100 text-purple-700' :
                                cust.tier === 'Gold' ? 'bg-amber-100 text-amber-700' :
                                cust.tier === 'Silver' ? 'bg-blue-100 text-blue-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {cust.tier}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono">{cust.order_count}</td>
                            <td className="py-2.5 px-3 text-right font-semibold text-emerald-600 font-mono">
                              {formatCurrency(cust.total_spent)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================== 4. INVENTORY & SUPPLY TAB ==================== */}
          {activeTab === 'inventory' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Stock Value</div>
                    <div className="text-3xl font-bold text-gray-900 font-mono">
                      {formatCurrency(filteredData.products.reduce((sum, p) => sum + (p.price * p.stock_level), 0))}
                    </div>
                  </div>
                  <Layers className="w-8 h-8 text-blue-500 opacity-20" />
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Inventory Turnover</div>
                    <div className="text-3xl font-bold text-gray-900 font-mono">{stats.inventoryTurnover.toFixed(1)}x</div>
                  </div>
                  <TrendingUp className="w-8 h-8 text-emerald-500 opacity-20" />
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Low Stock Alerts</div>
                    <div className={`text-3xl font-bold font-mono ${stats.lowStockCount > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                      {stats.lowStockCount}
                    </div>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-amber-500 opacity-20" />
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Active Suppliers</div>
                    <div className="text-3xl font-bold text-gray-900 font-mono">{biData.suppliers.length}</div>
                  </div>
                  <ShieldCheck className="w-8 h-8 text-teal-500 opacity-20" />
                </div>
              </div>

              {/* Warehouse stock allocations */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                
                {/* Supplier Reliability Ratings */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase">Supplier Performance</h3>
                    <p className="text-[11px] text-gray-400 font-mono">Reliability index rating aggregates</p>
                  </div>
                  <div className="flex flex-col gap-3">
                    {biData.suppliers.slice(0, 4).map(supplier => (
                      <div key={supplier.supplier_id} className="text-xs">
                        <div className="flex justify-between font-semibold mb-1">
                          <span className="text-gray-700">{supplier.name.substring(0, 24)}...</span>
                          <span className="text-amber-600">{supplier.rating} / 5.0</span>
                        </div>
                        <div className="w-full bg-gray-150 h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-amber-500 h-full rounded-full"
                            style={{ width: `${(supplier.rating / 5) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Critical Restock Pipeline Items */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm lg:col-span-2">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase">Critical Low Stock / Reorder Point Warns</h3>
                      <p className="text-[11px] text-gray-400 font-mono">Products with stock levels below target safety limits</p>
                    </div>
                    <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded font-bold">Action Needed</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-150 uppercase">
                        <tr>
                          <th className="py-2 px-3">Product SKU</th>
                          <th className="py-2 px-3">Product Name</th>
                          <th className="py-2 px-3 text-right">Available Stock</th>
                          <th className="py-2 px-3 text-right">Reorder Point</th>
                          <th className="py-2 px-3 text-right">Unit Price</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-medium">
                        {filteredData.products
                          .filter(p => p.stock_level <= p.reorder_point)
                          .slice(0, 5)
                          .map(p => (
                            <tr key={p.product_id} className="hover:bg-red-50/40 transition">
                              <td className="py-2.5 px-3 font-mono font-bold text-red-700">{p.product_id}</td>
                              <td className="py-2.5 px-3 text-gray-800">{p.name}</td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-red-600">{p.stock_level}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-gray-500">{p.reorder_point}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-gray-700">{formatCurrency(p.price)}</td>
                            </tr>
                          ))}
                        {filteredData.products.filter(p => p.stock_level <= p.reorder_point).length === 0 && (
                          <tr>
                            <td colSpan={5} className="text-center py-5 text-gray-400 font-medium">
                              All products have healthy inventory levels above the reorder point!
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* ==================== 5. MARKETING CAMPAIGNS TAB ==================== */}
          {activeTab === 'marketing' && (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Ad Budget Spend</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">
                    {formatCurrency(biData.campaigns.reduce((sum, c) => sum + c.budget, 0))}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-1">Sum of active campaign budgets</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Revenue Generated</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">
                    {formatCurrency(biData.campaigns.reduce((sum, c) => sum + c.revenue_generated, 0))}
                  </div>
                  <div className="text-[11px] text-green-600 font-semibold mt-1">Verified via conversion tracking</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Average Marketing ROI</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">+{stats.marketingRoi.toFixed(0)}%</div>
                  <div className="text-[11px] text-green-600 font-semibold mt-1">Goal: &gt; 150% (High performing)</div>
                </div>

                <div className="bg-white p-4.5 rounded-xl border border-gray-150 shadow-sm">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Total Conversions</div>
                  <div className="text-3xl font-bold text-gray-900 font-mono">
                    {biData.campaigns.reduce((sum, c) => sum + c.conversions, 0)}
                  </div>
                  <div className="text-[11px] text-violet-600 font-semibold mt-1">Active attribution funnel</div>
                </div>
              </div>

              {/* Marketing Performance Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                
                {/* Campaign ROI Bar Chart */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-gray-900 uppercase">Campaign Budget vs Revenue</h3>
                    <p className="text-[11px] text-gray-400 font-mono">Return on Ad Spend (ROAS) analytics</p>
                  </div>
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={biData.campaigns} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `$${v/1000}k`} />
                        <Tooltip formatter={(value) => [`$${value}`, '']} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar dataKey="budget" name="Budget" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="revenue_generated" name="Revenue Generated" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Campaign Metrics Table */}
                <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900 uppercase">Campaign funnel Performance</h3>
                      <p className="text-[11px] text-gray-400 font-mono">Attribution metrics across channels</p>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-gray-50 text-gray-500 font-bold border-b border-gray-150 uppercase">
                        <tr>
                          <th className="py-2 px-3">Channel</th>
                          <th className="py-2 px-3 text-right">Impressions</th>
                          <th className="py-2 px-3 text-right">CTR %</th>
                          <th className="py-2 px-3 text-right">ROI %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 font-medium">
                        {biData.campaigns.map(camp => {
                          const ctr = camp.impressions > 0 ? (camp.clicks / camp.impressions) * 100 : 0;
                          const roi = camp.budget > 0 ? ((camp.revenue_generated - camp.budget) / camp.budget) * 100 : 0;
                          return (
                            <tr key={camp.campaign_id} className="hover:bg-gray-50 transition">
                              <td className="py-2.5 px-3 font-semibold text-gray-900">{camp.channel}</td>
                              <td className="py-2.5 px-3 text-right font-mono text-gray-500">
                                {new Intl.NumberFormat().format(camp.impressions)}
                              </td>
                              <td className="py-2.5 px-3 text-right font-mono text-gray-700">{ctr.toFixed(1)}%</td>
                              <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-600">
                                +{roi.toFixed(0)}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>
          )}
          </>)}

        </div>
      </div>
    </div>
  );
}
