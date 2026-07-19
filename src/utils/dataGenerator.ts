import { Customer, Product, Order, Inventory, MarketingCampaign, Supplier, Payment, Return } from '../types';

export interface BIData {
  customers: Customer[];
  products: Product[];
  orders: Order[];
  inventories: Inventory[];
  campaigns: MarketingCampaign[];
  suppliers: Supplier[];
  payments: Payment[];
  returns: Return[];
  meta: {
    totalRecordsSimulated: number;
    rawSizeMB: number;
    processedSizeMB: number;
    etlRuntimeSec: number;
  };
}

export function generateBIData(generateMock: boolean = false): BIData {
  if (!generateMock) {
    return {
      customers: [],
      products: [],
      orders: [],
      inventories: [],
      campaigns: [],
      suppliers: [],
      payments: [],
      returns: [],
      meta: {
        totalRecordsSimulated: 0,
        rawSizeMB: 0,
        processedSizeMB: 0,
        etlRuntimeSec: 0
      }
    };
  }

  // 1. Static Realistic Suppliers
  const suppliers: Supplier[] = [
    { supplier_id: 'SUP-001', name: 'Bharat Electronics Ltd', contact: 'contact@bharatel.in', rating: 4.8, country: 'India' },
    { supplier_id: 'SUP-002', name: 'Apex Furniture Hub', contact: 'sales@apexfurniture.com', rating: 4.5, country: 'India' },
    { supplier_id: 'SUP-003', name: 'Alpha Accessories Corp', contact: 'support@alphaaccessories.com', rating: 4.2, country: 'Singapore' }
  ];

  // 2. Products - from products.csv
  const products: Product[] = [
    { product_id: 'P001', name: 'Laptop', category: 'Electronics', price: 50000, cost: 42000, stock_level: 45, reorder_point: 10, supplier_id: 'SUP-001' },
    { product_id: 'P002', name: 'Smartphone', category: 'Electronics', price: 25000, cost: 18000, stock_level: 60, reorder_point: 15, supplier_id: 'SUP-001' },
    { product_id: 'P003', name: 'Keyboard', category: 'Accessories', price: 1200, cost: 700, stock_level: 120, reorder_point: 30, supplier_id: 'SUP-003' },
    { product_id: 'P004', name: 'Mouse', category: 'Accessories', price: 900, cost: 400, stock_level: 180, reorder_point: 50, supplier_id: 'SUP-003' },
    { product_id: 'P005', name: 'Office Chair', category: 'Furniture', price: 6000, cost: 3500, stock_level: 25, reorder_point: 10, supplier_id: 'SUP-002' }
  ];

  // 3. Customers - from customers.csv
  const customers: Customer[] = [
    { customer_id: 'C001', name: 'Rahul Sharma', email: 'rahul@gmail.com', region: 'Maharashtra', signup_date: '2025-01-10', tier: 'Platinum', total_spent: 51200, order_count: 2 },
    { customer_id: 'C002', name: 'Anjali Verma', email: 'anjali@gmail.com', region: 'Maharashtra', signup_date: '2025-02-15', tier: 'Gold', total_spent: 75000, order_count: 2 },
    { customer_id: 'C003', name: 'Amit Singh', email: 'amit@gmail.com', region: 'Delhi', signup_date: '2025-03-18', tier: 'Silver', total_spent: 7500, order_count: 2 },
    { customer_id: 'C004', name: 'Priya Patel', email: 'priya@gmail.com', region: 'Gujarat', signup_date: '2025-04-20', tier: 'Bronze', total_spent: 25000, order_count: 1 },
    { customer_id: 'C005', name: 'Rohan Mehta', email: 'rohan@gmail.com', region: 'Karnataka', signup_date: '2025-05-05', tier: 'Gold', total_spent: 6000, order_count: 1 }
  ];

  // 4. Orders - from orders.csv (linked to products and customers)
  // We calculate total_amount as Quantity * Product's Selling Price
  const orders: Order[] = [
    { order_id: '1001', customer_id: 'C001', product_id: 'P001', order_date: '2026-07-01', quantity: 1, total_amount: 50000, payment_method: 'Credit Card', status: 'Completed', shipping_cost: 0 },
    { order_id: '1002', customer_id: 'C002', product_id: 'P002', order_date: '2026-07-02', quantity: 2, total_amount: 50000, payment_method: 'UPI', status: 'Completed', shipping_cost: 0 },
    { order_id: '1003', customer_id: 'C003', product_id: 'P004', order_date: '2026-07-02', quantity: 3, total_amount: 2700, payment_method: 'Cash on Delivery', status: 'Returned', shipping_cost: 0 },
    { order_id: '1004', customer_id: 'C001', product_id: 'P003', order_date: '2026-07-03', quantity: 2, total_amount: 2400, payment_method: 'Debit Card', status: 'Completed', shipping_cost: 0 },
    { order_id: '1005', customer_id: 'C005', product_id: 'P005', order_date: '2026-07-04', quantity: 1, total_amount: 6000, payment_method: 'UPI', status: 'Returned', shipping_cost: 0 },
    { order_id: '1006', customer_id: 'C004', product_id: 'P002', order_date: '2026-07-05', quantity: 1, total_amount: 25000, payment_method: 'Credit Card', status: 'Pending', shipping_cost: 0 },
    { order_id: '1007', customer_id: 'C002', product_id: 'P001', order_date: '2026-07-06', quantity: 1, total_amount: 50000, payment_method: 'Net Banking', status: 'Completed', shipping_cost: 0 },
    { order_id: '1008', customer_id: 'C003', product_id: 'P003', order_date: '2026-07-06', quantity: 4, total_amount: 4800, payment_method: 'UPI', status: 'Completed', shipping_cost: 0 }
  ];

  // 5. Inventories - from inventory.csv
  const inventories: Inventory[] = [
    { inventory_id: 'INV-001', product_id: 'P001', warehouse_location: 'Mumbai', quantity_on_hand: 45, quantity_reserved: 4, last_restock_date: '2026-07-01' },
    { inventory_id: 'INV-002', product_id: 'P002', warehouse_location: 'Pune', quantity_on_hand: 60, quantity_reserved: 6, last_restock_date: '2026-07-02' },
    { inventory_id: 'INV-003', product_id: 'P003', warehouse_location: 'Delhi', quantity_on_hand: 120, quantity_reserved: 12, last_restock_date: '2026-07-03' },
    { inventory_id: 'INV-004', product_id: 'P004', warehouse_location: 'Bengaluru', quantity_on_hand: 180, quantity_reserved: 18, last_restock_date: '2026-07-04' },
    { inventory_id: 'INV-005', product_id: 'P005', warehouse_location: 'Ahmedabad', quantity_on_hand: 25, quantity_reserved: 2, last_restock_date: '2026-07-05' }
  ];

  // 6. Marketing Campaigns - from marketing.csv
  // Platforms: Google Ads -> Google Ads, Instagram -> Influencer, Facebook -> Facebook Ads, Email -> Email, YouTube -> Influencer
  const campaigns: MarketingCampaign[] = [
    { campaign_id: 'M001', name: 'Summer Sale', channel: 'Google Ads', budget: 25000, revenue_generated: 125000, impressions: 240000, clicks: 12000, conversions: 520, start_date: '2026-06-01', end_date: '2026-06-15' },
    { campaign_id: 'M002', name: 'Instagram Fest', channel: 'Influencer', budget: 18000, revenue_generated: 92000, impressions: 170000, clicks: 8500, conversions: 410, start_date: '2026-06-10', end_date: '2026-06-25' },
    { campaign_id: 'M003', name: 'Facebook Promo', channel: 'Facebook Ads', budget: 12000, revenue_generated: 70000, impressions: 124000, clicks: 6200, conversions: 290, start_date: '2026-06-15', end_date: '2026-06-22' },
    { campaign_id: 'M004', name: 'Email Blast', channel: 'Email', budget: 5000, revenue_generated: 35000, impressions: 50000, clicks: 4200, conversions: 180, start_date: '2026-07-01', end_date: '2026-07-05' },
    { campaign_id: 'M005', name: 'Influencer Campaign', channel: 'Influencer', budget: 30000, revenue_generated: 165000, impressions: 360000, clicks: 18000, conversions: 760, start_date: '2026-07-05', end_date: '2026-07-15' }
  ];

  // 7. Payments - from payments.csv
  const payments: Payment[] = [
    { payment_id: 'PAY001', order_id: '1001', payment_date: '2026-07-01', amount: 50000, payment_status: 'Paid' },
    { payment_id: 'PAY002', order_id: '1002', payment_date: '2026-07-02', amount: 50000, payment_status: 'Paid' },
    { payment_id: 'PAY003', order_id: '1003', payment_date: '2026-07-02', amount: 2700, payment_status: 'Failed' }, // Cash on Delivery Pending
    { payment_id: 'PAY004', order_id: '1004', payment_date: '2026-07-03', amount: 2400, payment_status: 'Paid' },
    { payment_id: 'PAY005', order_id: '1005', payment_date: '2026-07-04', amount: 6000, payment_status: 'Refunded' }, // Mapped to Return
    { payment_id: 'PAY006', order_id: '1006', payment_date: '2026-07-05', amount: 25000, payment_status: 'Failed' },
    { payment_id: 'PAY007', order_id: '1007', payment_date: '2026-07-06', amount: 50000, payment_status: 'Paid' },
    { payment_id: 'PAY008', order_id: '1008', payment_date: '2026-07-06', amount: 4800, payment_status: 'Paid' }
  ];

  // 8. Returns - from returns.csv
  const returns: Return[] = [
    { return_id: 'R001', order_id: '1003', return_date: '2026-07-05', reason: 'Damaged Product', refund_amount: 2700 },
    { return_id: 'R002', order_id: '1005', return_date: '2026-07-07', reason: 'Wrong Product', refund_amount: 6000 }
  ];

  // Re-calculate aggregations dynamically to match perfectly
  customers.forEach(c => {
    const customerOrders = orders.filter(o => o.customer_id === c.customer_id);
    c.order_count = customerOrders.length;
    c.total_spent = customerOrders
      .filter(o => o.status !== 'Returned')
      .reduce((sum, o) => sum + o.total_amount, 0);
  });

  return {
    customers,
    products,
    orders,
    inventories,
    campaigns,
    suppliers,
    payments,
    returns,
    meta: {
      totalRecordsSimulated: 38,
      rawSizeMB: 0.05,
      processedSizeMB: 0.02,
      etlRuntimeSec: 0.45
    }
  };
}

export function generateEmptyBIData(): BIData {
  return {
    customers: [],
    products: [],
    orders: [],
    inventories: [],
    campaigns: [],
    suppliers: [],
    payments: [],
    returns: [],
    meta: {
      totalRecordsSimulated: 0,
      rawSizeMB: 0,
      processedSizeMB: 0,
      etlRuntimeSec: 0
    }
  };
}
