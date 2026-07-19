import React, { useState, useMemo } from 'react';
import { 
  Search, ShieldAlert, CheckCircle2, ShoppingCart, Users, Tag, Package, 
  HelpCircle, CreditCard, RefreshCw, ChevronLeft, ChevronRight, Download, Filter 
} from 'lucide-react';
import { BIData } from '../utils/dataGenerator';

interface DataExplorerProps {
  biData: BIData;
}

type ExplorerTable = 'customers' | 'products' | 'orders' | 'suppliers' | 'payments' | 'returns';

export default function DataExplorer({ biData }: DataExplorerProps) {
  const [activeTable, setActiveTable] = useState<ExplorerTable>('orders');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  // Selected table helper mapping
  const tableConfig = useMemo(() => {
    switch (activeTable) {
      case 'orders':
        return {
          title: 'public.orders',
          icon: <ShoppingCart className="w-4 h-4 text-blue-500" />,
          headers: ['Order ID', 'Customer ID', 'Product ID', 'Date', 'Qty', 'Amount', 'Method', 'Status'],
          fields: ['order_id', 'customer_id', 'product_id', 'order_date', 'quantity', 'total_amount', 'payment_method', 'status']
        };
      case 'customers':
        return {
          title: 'public.customers',
          icon: <Users className="w-4 h-4 text-emerald-500" />,
          headers: ['Customer ID', 'Full Name', 'Email', 'Region', 'Signup Date', 'Tier', 'Spent ($)'],
          fields: ['customer_id', 'name', 'email', 'region', 'signup_date', 'tier', 'total_spent']
        };
      case 'products':
        return {
          title: 'public.products',
          icon: <Package className="w-4 h-4 text-orange-500" />,
          headers: ['Product ID', 'Product Name', 'Category', 'Price', 'Cost', 'Stock Level', 'Reorder Point'],
          fields: ['product_id', 'name', 'category', 'price', 'cost', 'stock_level', 'reorder_point']
        };
      case 'suppliers':
        return {
          title: 'public.suppliers',
          icon: <RefreshCw className="w-4 h-4 text-purple-500" />,
          headers: ['Supplier ID', 'Supplier Name', 'Email / Contact', 'Rating', 'Country'],
          fields: ['supplier_id', 'name', 'contact', 'rating', 'country']
        };
      case 'payments':
        return {
          title: 'public.payments',
          icon: <CreditCard className="w-4 h-4 text-teal-500" />,
          headers: ['Payment ID', 'Order ID', 'Payment Date', 'Amount Paid ($)', 'Status'],
          fields: ['payment_id', 'order_id', 'payment_date', 'amount', 'payment_status']
        };
      case 'returns':
        return {
          title: 'public.returns',
          icon: <ShieldAlert className="w-4 h-4 text-rose-500" />,
          headers: ['Return ID', 'Order ID', 'Return Date', 'Return Reason', 'Refunded ($)'],
          fields: ['return_id', 'order_id', 'return_date', 'reason', 'refund_amount']
        };
    }
  }, [activeTable]);

  // Extract correct table data
  const rawTableData = useMemo(() => {
    return biData[activeTable] || [];
  }, [biData, activeTable]);

  // Handle Search Filtering
  const filteredTableData = useMemo(() => {
    setCurrentPage(1); // Reset page on filter change
    if (!searchQuery) return rawTableData;

    const query = searchQuery.toLowerCase();
    return rawTableData.filter((item: any) => {
      return Object.values(item).some(val => 
        String(val).toLowerCase().includes(query)
      );
    });
  }, [rawTableData, searchQuery]);

  // Paginated elements
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTableData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTableData, currentPage]);

  const totalPages = Math.ceil(filteredTableData.length / itemsPerPage) || 1;

  // Formatting helper
  const renderCell = (field: string, val: any) => {
    if (val === null || val === undefined) return <span className="text-gray-400 italic">NULL</span>;
    
    if (field === 'status' || field === 'payment_status') {
      const isOk = val === 'Completed' || val === 'Shipped' || val === 'Paid';
      const isWarn = val === 'Pending';
      return (
        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
          isOk ? 'bg-green-100 text-green-700' :
          isWarn ? 'bg-amber-100 text-amber-700' :
          'bg-rose-100 text-rose-700'
        }`}>
          {val}
        </span>
      );
    }

    if (field === 'tier') {
      return (
        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
          val === 'Platinum' ? 'bg-purple-100 text-purple-700' :
          val === 'Gold' ? 'bg-amber-100 text-amber-700' :
          val === 'Silver' ? 'bg-blue-100 text-blue-700' :
          'bg-gray-100 text-gray-700'
        }`}>
          {val}
        </span>
      );
    }

    if (field === 'total_spent' || field === 'price' || field === 'cost' || field === 'amount' || field === 'refund_amount') {
      return <span className="font-mono font-semibold text-gray-900">${val.toFixed(2)}</span>;
    }

    if (typeof val === 'number') {
      return <span className="font-mono">{val}</span>;
    }

    return <span>{String(val)}</span>;
  };

  // CSV export logic for table explorer
  const handleExportTable = () => {
    if (filteredTableData.length === 0) return;
    
    const headers = Object.keys(filteredTableData[0]);
    const csvRows = [headers.join(',')];

    filteredTableData.forEach((row: any) => {
      const values = headers.map(header => {
        const escaped = ('' + row[header]).replace(/"/g, '\\"');
        return `"${escaped}"`;
      });
      csvRows.push(values.join(','));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ecommerce_Table_${activeTable}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
      
      {/* Table Navigation Header */}
      <div className="bg-gray-50 border-b border-gray-200 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        
        {/* Table list selection tab pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['orders', 'customers', 'products', 'suppliers', 'payments', 'returns'] as ExplorerTable[]).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTable(tab);
                setSearchQuery('');
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition flex items-center gap-1.5 ${
                activeTable === tab
                  ? 'bg-blue-600 text-white shadow-sm font-bold'
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search & Export Actions */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={`Search table...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-white border border-gray-300 rounded-lg pl-9.5 pr-4 py-2 text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button
            onClick={handleExportTable}
            className="flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-gray-700 rounded-lg transition shrink-0"
          >
            <Download className="w-3.5 h-3.5 text-gray-500" /> Export CSV
          </button>
        </div>

      </div>

      {/* RENDER TABLE CONTAINER */}
      <div className="flex-1 overflow-x-auto min-h-[300px]">
        {filteredTableData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Filter className="w-10 h-10 stroke-1 mb-2 text-gray-300" />
            <p className="text-xs">No records matched your search term "{searchQuery}"</p>
          </div>
        ) : (
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-gray-50 border-b border-gray-200 text-gray-500 font-bold uppercase tracking-wider text-[10px] font-mono select-none">
              <tr>
                {tableConfig.headers.map(header => (
                  <th key={header} className="py-3 px-5">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-150 text-gray-700">
              {paginatedData.map((row: any, idx) => (
                <tr key={idx} className="hover:bg-blue-50/10 transition">
                  {tableConfig.fields.map(field => (
                    <td key={field} className="py-2.5 px-5 font-medium max-w-xs truncate">
                      {renderCell(field, row[field])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* PAGINATION CONTROL BAR */}
      <div className="bg-gray-50 border-t border-gray-200 px-5 py-3.5 flex items-center justify-between text-xs">
        <span className="text-gray-500 font-medium">
          Showing <span className="font-bold text-gray-900">{filteredTableData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</span> to{' '}
          <span className="font-bold text-gray-900">
            {Math.min(currentPage * itemsPerPage, filteredTableData.length)}
          </span>{' '}
          of <span className="font-bold text-gray-900">{filteredTableData.length}</span> entries
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="p-1.5 border border-gray-300 hover:bg-gray-150 disabled:opacity-40 disabled:hover:bg-transparent rounded transition text-gray-600"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          
          <span className="font-mono font-bold text-gray-700">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="p-1.5 border border-gray-300 hover:bg-gray-150 disabled:opacity-40 disabled:hover:bg-transparent rounded transition text-gray-600"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

    </div>
  );
}
