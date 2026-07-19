"""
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
