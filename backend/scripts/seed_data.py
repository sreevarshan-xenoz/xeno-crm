"""
Seeds the database with realistic Indian D2C consumer data.
Generates 100 customers with 500+ orders across 6 product categories.
"""
import uuid
import random
from datetime import datetime, timedelta
from sqlmodel import Session, create_engine
from database import init_db
from models import Customer, Order
import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///xeno_crm.db")
engine = create_engine(DATABASE_URL)

# ── Realistic Indian first & last names ─────────────────────────────

FIRST_NAMES = [
    "Aarav", "Vihaan", "Aditya", "Sai", "Arjun", "Reyansh", "Ayaan", "Shaurya",
    "Dhruv", "Ishaan", "Aryan", "Shaan", "Rohan", "Kabir", "Krishna",
    "Ishani", "Ananya", "Myra", "Saanvi", "Kiara", "Aadhya", "Anika",
    "Diya", "Prisha", "Avni", "Aanya", "Navya", "Ira", "Riya", "Shanaya",
    "Priya", "Neha", "Pooja", "Anita", "Sunita", "Rekha", "Kavita", "Sarita",
    "Rajesh", "Suresh", "Mahesh", "Ramesh", "Amit", "Vikas", "Anil", "Sanjay",
    "Vijay", "Deepak", "Ajay", "Manoj"
]

LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Singh", "Kumar", "Reddy", "Gupta", "Joshi",
    "Deshmukh", "Iyer", "Nair", "Menon", "Rao", "Das", "Pillai", "Choudhury",
    "Mukherjee", "Banerjee", "Bose", "Sen", "Roy", "Saha", "Ghosh", "Bhat",
    "Acharya", "Naidu", "Shetty", "Hegde", "Kamath", "Pai", "Thakur", "Yadav"
]

CITIES = [
    "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata",
    "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Surat", "Chandigarh",
    "Nagpur", "Indore", "Coimbatore", "Kochi", "Bhubaneswar", "Goa"
]

# ── Product catalog ─────────────────────────────────────────────────

CATEGORIES = {
    "Fashion": {
        "items": [
            "Cotton Kurti", "Saree", "Men's Polo T-Shirt", "Women's Maxi Dress",
            "Denim Jacket", "Khadi Scarf", "Leather Wallet", "Handloom Stole",
            "Jutti", "Men's Linen Shirt", "Kids' Party Wear", "Traditional Suit"
        ],
        "price_range": (399, 3499),
    },
    "Electronics": {
        "items": [
            "Wireless Earbuds", "Smart Watch", "Phone Case", "USB-C Hub",
            "Bluetooth Speaker", "Fast Charger", "Laptop Stand",
            "Mechanical Keyboard", "Webcam", "Power Bank"
        ],
        "price_range": (299, 5999),
    },
    "Home & Kitchen": {
        "items": [
            "Ceramic Coffee Mug", "Bamboo Cutting Board", "Glass Storage Set",
            "Cotton Bedsheet", "Scented Candle Set", "Plant Pot",
            "Kitchen Tongs Set", "Cushion Cover", "Wall Art Print",
            "Copper Tumbler"
        ],
        "price_range": (199, 2999),
    },
    "Beauty & Personal Care": {
        "items": [
            "Vitamin C Face Serum", "Aloe Vera Gel", "Sunscreen SPF 50",
            "Natural Lip Balm", "Hair Oil", "Body Lotion",
            "Face Wash", "Eye Cream", "Perfume Gift Set", "Face Mask Pack"
        ],
        "price_range": (149, 2499),
    },
    "Food & Beverages": {
        "items": [
            "Artisan Coffee Beans", "Organic Honey", "Green Tea Collection",
            "Mixed Nuts Pack", "Protein Bar Box", "Dark Chocolate",
            "Masala Chai Pack", "Cold Brew Bottle", "Granola Jar", "Millet Mix"
        ],
        "price_range": (99, 1499),
    },
    "Sports & Fitness": {
        "items": [
            "Yoga Mat", "Resistance Bands Set", "Water Bottle",
            "Jump Rope", "Gym Bag", "Foam Roller",
            "Cycling Gloves", "Tennis Ball Pack", "Swimming Goggles", "Dumbbells Set"
        ],
        "price_range": (249, 4499),
    },
}

LOYALTY_TIERS = ["Gold", "Silver", "Bronze"]
LOYALTY_WEIGHTS = [0.15, 0.35, 0.50]  # 15% Gold, 35% Silver, 50% Bronze


def random_date(days_back: int = 180) -> datetime:
    """Generate a random date within the last N days, with recency bias.
    
    - 80% chance: uniform random within the last `days_back` days
    - 20% chance: spread up to 2x `days_back` (older orders)
    """
    if random.random() < 0.8:
        return datetime.utcnow() - timedelta(days=random.randint(0, max(1, days_back)))
    # Older orders — spread between days_back and 2x days_back
    return datetime.utcnow() - timedelta(days=random.randint(days_back, days_back * 2))


def pick_category_with_bias(metadata: dict) -> tuple:
    """
    Pick a product category based on the customer's metadata and some randomness.
    Returns (category_name, item_dict, price)
    """
    # Weight categories
    weights = [0.30, 0.15, 0.20, 0.15, 0.12, 0.08]  # Fashion most common
    cat_names = list(CATEGORIES.keys())
    category = random.choices(cat_names, weights=weights, k=1)[0]

    cat_info = CATEGORIES[category]
    item_name = random.choice(cat_info["items"])
    amount = round(random.uniform(*cat_info["price_range"]), -1)  # Round to nearest 10

    items = {
        "product": item_name,
        "category": category,
    }

    # Sometimes add a variant/color/size
    if random.random() < 0.3 and category == "Fashion":
        items["size"] = random.choice(["S", "M", "L", "XL"])
        items["color"] = random.choice(["Red", "Blue", "Black", "Green", "White"])
    elif random.random() < 0.2 and category == "Home & Kitchen":
        items["variant"] = random.choice(["Small", "Medium", "Large"])

    return category, items, amount


def seed_data():
    """Main seed function — generates customers and orders."""
    init_db()
    with Session(engine) as session:
        # ── 1. Create Customers ─────────────────────────────────────
        customers = []
        num_customers = 100
        used_emails = set()

        print(f"Creating {num_customers} customers...")

        for i in range(num_customers):
            # Generate a unique name by combining first + last
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)

            # Handle name collisions
            name = f"{first} {last}"
            if name in used_emails:  # rough uniqueness check
                name = f"{first} {last} {i}"

            email_name = name.lower().replace(" ", ".")
            email = f"{email_name}@{random.choice(['gmail.com', 'outlook.com', 'yahoo.com', 'rediffmail.com', 'proton.me'])}"

            # Ensure unique email
            while email in used_emails:
                email = f"{email_name}{random.randint(1,999)}@{random.choice(['gmail.com', 'outlook.com', 'yahoo.com'])}"
            used_emails.add(email)

            # Realistic Indian phone number (10-digit starting with 6-9)
            phone = f"+91{random.randint(6000000000, 9999999999)}"

            # Weighted loyalty tier
            tier = random.choices(LOYALTY_TIERS, weights=LOYALTY_WEIGHTS, k=1)[0]

            # Determine signup channel and city
            city = random.choice(CITIES)
            signup_channel = random.choices(
                ["Instagram", "Facebook", "Google Search", "WhatsApp", "Friend Referral", "Email"],
                weights=[0.35, 0.15, 0.20, 0.15, 0.10, 0.05],
                k=1
            )[0]

            # Bronze customers more likely to be recent signups
            if tier == "Bronze":
                created_at = datetime.utcnow() - timedelta(days=random.randint(0, 45))
            elif tier == "Silver":
                created_at = datetime.utcnow() - timedelta(days=random.randint(15, 120))
            else:  # Gold — loyal customers, older accounts
                created_at = datetime.utcnow() - timedelta(days=random.randint(60, 365))

            customer = Customer(
                name=name,
                email=email,
                phone=phone,
                extra={
                    "loyalty_tier": tier,
                    "city": city,
                    "signup_channel": signup_channel,
                    "age_group": random.choice(["18-24", "25-34", "35-44", "45-60"]),
                },
                created_at=created_at,
            )
            session.add(customer)
            customers.append(customer)

        session.commit()
        print(f"  ✓ {num_customers} customers created")

        # ── 2. Create Orders ────────────────────────────────────────
        total_orders = 0

        for customer in customers:
            tier = customer.extra.get("loyalty_tier", "Bronze")

            # Gold customers buy more frequently and more recently
            if tier == "Gold":
                num_orders = random.randint(5, 15)
                recency_bias = 60  # most orders in last 60 days
            elif tier == "Silver":
                num_orders = random.randint(2, 10)
                recency_bias = 90
            else:  # Bronze
                num_orders = random.randint(1, 6)
                recency_bias = 120

            for _ in range(num_orders):
                # Pick items
                category, items, amount = pick_category_with_bias(customer.extra)

                # Silver/Gold customers sometimes buy multiples of same item
                if tier in ("Gold", "Silver") and random.random() < 0.15:
                    qty = random.randint(2, 4)
                    amount *= qty
                    items["quantity"] = qty

                # Create order at a random date
                order = Order(
                    customer_id=customer.id,
                    amount=amount,
                    items=items,
                    created_at=random_date(recency_bias),
                )
                session.add(order)
                total_orders += 1

        session.commit()
        print(f"  ✓ {total_orders} orders created")

        # ── 3. Summary ──────────────────────────────────────────────
        tier_counts = {}
        for c in customers:
            t = c.extra.get("loyalty_tier", "Bronze")
            tier_counts[t] = tier_counts.get(t, 0) + 1

        print(f"\n── Seed Summary ──")
        print(f"  Customers: {len(customers)}")
        for tier, count in sorted(tier_counts.items()):
            print(f"    {tier}: {count}")
        print(f"  Orders: {total_orders:,}")
        print(f"  Categories: {', '.join(CATEGORIES.keys())}")
        print(f"  Avg orders/customer: {total_orders / len(customers):.1f}")


if __name__ == "__main__":
    seed_data()
