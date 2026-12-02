import json
import os
import sqlite3
from contextlib import contextmanager

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(APP_DIR, "skenain.db")


@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    finally:
        conn.close()


def init_db():
    with get_db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT UNIQUE NOT NULL,
                password_hash TEXT,
                auth_provider TEXT DEFAULT 'local',
                avatar_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS style_profiles (
                user_id INTEGER PRIMARY KEY,
                skin_tone TEXT NOT NULL DEFAULT 'Medium',
                undertone TEXT NOT NULL DEFAULT 'Warm',
                height_cm INTEGER DEFAULT 165,
                weight_kg INTEGER DEFAULT 60,
                body_shape TEXT DEFAULT 'Pear',
                occasion TEXT NOT NULL DEFAULT 'Casual',
                preferred_styles TEXT NOT NULL DEFAULT '["Minimal"]',
                budget_range TEXT NOT NULL DEFAULT 'Rp 1.500.000 - Rp 3.000.000',
                budget_custom INTEGER DEFAULT 3000000,
                location TEXT DEFAULT 'Jakarta, Indonesia',
                temperature TEXT NOT NULL DEFAULT 'Warm',
                weather_condition TEXT NOT NULL DEFAULT 'Sunny',
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS wardrobe_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                main_color TEXT NOT NULL,
                color_hex TEXT NOT NULL,
                pattern TEXT DEFAULT 'Solid',
                material TEXT DEFAULT 'Cotton',
                brand TEXT DEFAULT '',
                tags_json TEXT NOT NULL DEFAULT '["Casual", "Minimal"]',
                season TEXT DEFAULT 'All season',
                silhouette TEXT DEFAULT 'shirt',
                image_url TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS saved_outfits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                outfit_key TEXT NOT NULL,
                title TEXT NOT NULL,
                occasion TEXT NOT NULL,
                style TEXT NOT NULL,
                color_story_json TEXT NOT NULL,
                reason TEXT NOT NULL,
                tagline TEXT DEFAULT 'Soft texture and easy proportions, on repeat.',
                items_json TEXT NOT NULL,
                saved_date TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );
            """
        )


STARTER_WARDROBE = [
    {
        "name": "Cotton poplin shirt",
        "category": "Top",
        "main_color": "Ivory",
        "color_hex": "#F4EFE6",
        "pattern": "Solid",
        "material": "Cotton",
        "brand": "COS",
        "tags": ["Casual", "Minimal"],
        "season": "All season",
        "silhouette": "shirt",
    },
    {
        "name": "Wide-leg trousers",
        "category": "Bottom",
        "main_color": "Camel",
        "color_hex": "#C2A078",
        "pattern": "Solid",
        "material": "Twill",
        "brand": "Uniqlo",
        "tags": ["Everyday", "Classic"],
        "season": "All season",
        "silhouette": "trousers",
    },
    {
        "name": "Suede-look loafers",
        "category": "Shoes",
        "main_color": "Cognac",
        "color_hex": "#8B5A3C",
        "pattern": "Solid",
        "material": "Suede",
        "brand": "Massimo Dutti",
        "tags": ["Casual", "All season"],
        "season": "All season",
        "silhouette": "loafers",
    },
    {
        "name": "Woven tote",
        "category": "Accessories",
        "main_color": "Tan",
        "color_hex": "#C9A87C",
        "pattern": "Textured",
        "material": "Woven",
        "brand": "Mango",
        "tags": ["Work", "Classic"],
        "season": "Warm",
        "silhouette": "tote",
    },
    {
        "name": "Gold-tone hoops",
        "category": "Accessories",
        "main_color": "Gold",
        "color_hex": "#C9A255",
        "pattern": "Solid",
        "material": "Metal",
        "brand": "Mejuri",
        "tags": ["Everyday", "Minimal"],
        "season": "All season",
        "silhouette": "hoops",
    },
    {
        "name": "Lightweight overshirt",
        "category": "Outerwear",
        "main_color": "Olive",
        "color_hex": "#6B705C",
        "pattern": "Solid",
        "material": "Linen blend",
        "brand": "Arket",
        "tags": ["Travel", "Relaxed"],
        "season": "Mild",
        "silhouette": "overshirt",
    },
]


def seed_starter_data(user_id: int):
    with get_db() as conn:
        count = conn.execute(
            "SELECT COUNT(*) AS c FROM wardrobe_items WHERE user_id = ?", (user_id,)
        ).fetchone()["c"]
        if count == 0:
            for item in STARTER_WARDROBE:
                conn.execute(
                    """
                    INSERT INTO wardrobe_items
                    (user_id, name, category, main_color, color_hex, pattern, material, brand, tags_json, season, silhouette)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        user_id,
                        item["name"],
                        item["category"],
                        item["main_color"],
                        item["color_hex"],
                        item["pattern"],
                        item["material"],
                        item["brand"],
                        json.dumps(item["tags"]),
                        item["season"],
                        item["silhouette"],
                    ),
                )
