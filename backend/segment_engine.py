from typing import List, Dict
from sqlmodel import Session, select, func
from models import Customer, Order
from datetime import datetime, timedelta

def execute_segment_query(session: Session, filters: Dict) -> List[Customer]:
    """
    Executes a segment query based on structured filters.
    Supported filters:
      - min_spend, max_spend: total spend across all orders
      - min_orders: minimum number of orders
      - last_order_days_gt: customers whose last order was more than N days ago (lapsed)
      - last_order_days_lt: customers whose last order was within the last N days (recent)
    """
    statement = select(Customer)
    use_orders_join = any(k in filters for k in ["min_spend", "max_spend", "min_orders", "last_order_days_gt", "last_order_days_lt"])
    
    if use_orders_join:
        subquery = (
            select(
                Order.customer_id,
                func.sum(Order.amount).label("total_spend"),
                func.count(Order.id).label("order_count"),
                func.max(Order.created_at).label("last_order_date"),
            )
            .group_by(Order.customer_id)
            .subquery()
        )
        statement = statement.join(subquery, Customer.id == subquery.c.customer_id)
        
        if "min_spend" in filters:
            statement = statement.where(subquery.c.total_spend >= filters["min_spend"])
        if "max_spend" in filters:
            statement = statement.where(subquery.c.total_spend <= filters["max_spend"])
        if "min_orders" in filters:
            statement = statement.where(subquery.c.order_count >= filters["min_orders"])
        if "last_order_days_gt" in filters:
            cutoff = datetime.utcnow() - timedelta(days=filters["last_order_days_gt"])
            statement = statement.where(subquery.c.last_order_date < cutoff)
        if "last_order_days_lt" in filters:
            cutoff = datetime.utcnow() - timedelta(days=filters["last_order_days_lt"])
            statement = statement.where(subquery.c.last_order_date >= cutoff)
        
    return session.exec(statement).all()
