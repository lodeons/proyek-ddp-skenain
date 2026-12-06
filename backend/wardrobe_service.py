import json
import os
import shutil
import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile

from backend.auth_service import require_user
from backend.database import get_db

APP_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UPLOAD_DIR = os.path.join(APP_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter(prefix="/api/wardrobe", tags=["Digital Wardrobe"])

COLOR_HEX_MAP = {
    "Ivory": "#F4EFE6",
    "Ecru": "#EFE9DD",
    "White": "#FAF9F6",
    "Camel": "#C2A078",
    "Tan": "#C9A87C",
    "Sand": "#D8C7B0",
    "Cognac": "#8B5A3C",
    "Chocolate": "#4B362A",
    "Espresso": "#3B2B23",
    "Olive": "#6B705C",
    "Sage": "#8B9880",
    "Navy": "#26364D",
    "Charcoal": "#373A3D",
    "Black": "#1E1D1B",
    "Gold": "#C9A255",
    "Denim": "#536B88",
}

DEFAULT_SILHOUETTE = {
    "Top": "shirt",
    "Bottom": "trousers",
    "Outerwear": "overshirt",
    "Shoes": "loafers",
    "Accessories": "tote",
}


def serialize_item(row) -> dict:
    d = dict(row)
    d["tags"] = json.loads(d.pop("tags_json", "[]"))
    return d


def _save_upload(user_id: int, image: Optional[UploadFile]) -> Optional[str]:
    if not image or not image.filename:
        return None
    ext = os.path.splitext(image.filename)[1].lower()
    if ext not in {".jpg", ".jpeg", ".png", ".webp", ".heic"}:
        raise HTTPException(status_code=400, detail="Unsupported image format. Use JPG, PNG, WEBP, or HEIC.")
    filename = f"u{user_id}_{uuid.uuid4().hex[:10]}{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    with open(filepath, "wb") as out:
        shutil.copyfileobj(image.file, out)
    return f"/uploads/{filename}"


@router.get("")
def list_wardrobe(
    category: Optional[str] = None,
    search: Optional[str] = None,
    color: Optional[str] = None,
    tag: Optional[str] = None,
    sort: str = "newest",
    user: dict = Depends(require_user),
):
    order_clause = "created_at DESC, id DESC"
    if sort == "oldest":
        order_clause = "created_at ASC, id ASC"
    elif sort == "name":
        order_clause = "name COLLATE NOCASE ASC"

    with get_db() as conn:
        rows = conn.execute(
            f"SELECT * FROM wardrobe_items WHERE user_id = ? ORDER BY {order_clause}",
            (user["id"],),
        ).fetchall()

    items = [serialize_item(r) for r in rows]

    if category and category != "All":
        items = [i for i in items if i["category"].lower() == category.lower()]
    if color and color != "All":
        items = [i for i in items if i["main_color"].lower() == color.lower()]
    if tag and tag != "All":
        t_low = tag.lower()
        items = [i for i in items if any(t.lower() == t_low for t in i["tags"])]
    if search:
        q = search.strip().lower()
        items = [
            i for i in items
            if q in i["name"].lower()
            or q in i["main_color"].lower()
            or q in i["material"].lower()
            or q in (i["brand"] or "").lower()
            or any(q in t.lower() for t in i["tags"])
        ]

    return {"count": len(items), "items": items}


@router.post("")
async def create_wardrobe_item(
    name: str = Form(...),
    category: str = Form(...),
    main_color: str = Form(...),
    pattern: str = Form("Solid"),
    material: str = Form("Cotton"),
    brand: str = Form(""),
    tags_json: str = Form('["Casual", "Minimal"]'),
    season: str = Form("All season"),
    silhouette: str = Form(""),
    image: Optional[UploadFile] = File(None),
    user: dict = Depends(require_user),
):
    if not name.strip():
        raise HTTPException(status_code=400, detail="Item name is required.")

    try:
        tags = json.loads(tags_json)
        if not isinstance(tags, list):
            tags = ["Casual"]
    except Exception:
        tags = ["Casual"]

    color_hex = COLOR_HEX_MAP.get(main_color, "#D8C7B0")
    chosen_silhouette = silhouette.strip() or DEFAULT_SILHOUETTE.get(category, "shirt")
    image_url = _save_upload(user["id"], image)

    with get_db() as conn:
        cur = conn.execute(
            """
            INSERT INTO wardrobe_items
            (user_id, name, category, main_color, color_hex, pattern, material, brand, tags_json, season, silhouette, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["id"],
                name.strip(),
                category,
                main_color,
                color_hex,
                pattern,
                material,
                brand.strip(),
                json.dumps(tags),
                season,
                chosen_silhouette,
                image_url,
            ),
        )
        row = conn.execute("SELECT * FROM wardrobe_items WHERE id = ?", (cur.lastrowid,)).fetchone()
    return {"status": "created", "item": serialize_item(row)}


@router.put("/{item_id}")
async def update_wardrobe_item(
    item_id: int,
    name: str = Form(...),
    category: str = Form(...),
    main_color: str = Form(...),
    pattern: str = Form("Solid"),
    material: str = Form("Cotton"),
    brand: str = Form(""),
    tags_json: str = Form('["Casual", "Minimal"]'),
    season: str = Form("All season"),
    silhouette: str = Form(""),
    image: Optional[UploadFile] = File(None),
    user: dict = Depends(require_user),
):
    with get_db() as conn:
        existing = conn.execute(
            "SELECT * FROM wardrobe_items WHERE id = ? AND user_id = ?", (item_id, user["id"])
        ).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Wardrobe item not found.")

        try:
            tags = json.loads(tags_json)
            if not isinstance(tags, list):
                tags = ["Casual"]
        except Exception:
            tags = ["Casual"]

        new_image = _save_upload(user["id"], image)
        image_url = new_image if new_image is not None else existing["image_url"]
        color_hex = COLOR_HEX_MAP.get(main_color, existing["color_hex"])
        chosen_silhouette = silhouette.strip() or existing["silhouette"]

        conn.execute(
            """
            UPDATE wardrobe_items SET
                name = ?, category = ?, main_color = ?, color_hex = ?,
                pattern = ?, material = ?, brand = ?, tags_json = ?,
                season = ?, silhouette = ?, image_url = ?
            WHERE id = ? AND user_id = ?
            """,
            (
                name.strip(),
                category,
                main_color,
                color_hex,
                pattern,
                material,
                brand.strip(),
                json.dumps(tags),
                season,
                chosen_silhouette,
                image_url,
                item_id,
                user["id"],
            ),
        )
        row = conn.execute("SELECT * FROM wardrobe_items WHERE id = ?", (item_id,)).fetchone()
    return {"status": "updated", "item": serialize_item(row)}


@router.delete("/{item_id}")
def delete_wardrobe_item(item_id: int, user: dict = Depends(require_user)):
    with get_db() as conn:
        existing = conn.execute(
            "SELECT * FROM wardrobe_items WHERE id = ? AND user_id = ?", (item_id, user["id"])
        ).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Wardrobe item not found.")
        conn.execute("DELETE FROM wardrobe_items WHERE id = ? AND user_id = ?", (item_id, user["id"]))
    return {"status": "deleted", "id": item_id}
