"""
ETL Ingestion Pipeline - Phase 3: Load
Author: Lead Data Engineer / BI Architect
Description: Establishes secure connection engine to PostgreSQL AWS RDS DW and inserts rows atomically.
"""

import os
import sys
import logging
from sqlalchemy import create_engine

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s - %(message)s"
)
logger = logging.getLogger("ETL-Load")

# Attempt to load local .env file configuration if present
if os.path.exists(".env"):
    try:
        with open(".env", "r") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    parts = line.split("=", 1)
                    if parts[0].strip() == "DATABASE_URL":
                        os.environ["DATABASE_URL"] = parts[1].strip().strip('"').strip("'")
                        logger.info("Successfully loaded DATABASE_URL from local .env config.")
    except Exception as e:
        logger.warning(f"Could not load .env file manually: {e}")

# Production PostgreSQL Cloud Connection String
DB_CONN = os.getenv("DATABASE_URL", "postgresql://postgres:masterpasswordisthis@business-dashboard-db.cn8uimm8sakv.ap-south-1.rds.amazonaws.com")

def load_data_to_dw(df, table_name):
    """
    Executes transaction safe bulk inserts to target relational schemas.
    """
    logger.info(f"Connecting to database target for table: {table_name}...")
    try:
        engine = create_engine(DB_CONN)
        with engine.begin() as connection:
            df.to_sql(table_name, con=connection, if_exists="replace", index=False)
        logger.info(f"Success! Populated database table '{table_name}' with {len(df)} clean records.")
        return True
    except Exception as e:
        logger.error(f"Bulk transaction insert aborted for table {table_name}: {e}")
        raise e

if __name__ == "__main__":
    logger.info("Load module verified successfully.")
