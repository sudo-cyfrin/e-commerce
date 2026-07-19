export interface Customer {
  customer_id: string;
  name: string;
  email: string;
  region: string;
  signup_date: string;
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
  total_spent: number;
  order_count: number;
}

export interface Product {
  product_id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock_level: number;
  reorder_point: number;
  supplier_id: string;
}

export interface Order {
  order_id: string;
  customer_id: string;
  product_id: string;
  order_date: string;
  quantity: number;
  total_amount: number;
  payment_method: string;
  status: 'Completed' | 'Shipped' | 'Pending' | 'Returned';
  shipping_cost: number;
}

export interface Inventory {
  inventory_id: string;
  product_id: string;
  warehouse_location: string;
  quantity_on_hand: number;
  quantity_reserved: number;
  last_restock_date: string;
}

export interface MarketingCampaign {
  campaign_id: string;
  name: string;
  channel: 'Google Ads' | 'Facebook Ads' | 'Email' | 'Influencer' | 'SEO';
  budget: number;
  revenue_generated: number;
  impressions: number;
  clicks: number;
  conversions: number;
  start_date: string;
  end_date: string;
}

export interface Supplier {
  supplier_id: string;
  name: string;
  contact: string;
  rating: number;
  country: string;
}

export interface Payment {
  payment_id: string;
  order_id: string;
  payment_date: string;
  amount: number;
  payment_status: 'Paid' | 'Failed' | 'Refunded';
}

export interface Return {
  return_id: string;
  order_id: string;
  return_date: string;
  reason: string;
  refund_amount: number;
}

export interface SqlQuery {
  id: string;
  title: string;
  description: string;
  sql: string;
  expectedColumns: string[];
}
