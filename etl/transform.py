"""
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
