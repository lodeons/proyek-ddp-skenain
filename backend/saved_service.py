import json
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.auth_service import require_user
from backend.database import get_db

router = APIRouter(prefix="/api/saved", tags=["Saved Outfits Library"])


class SaveOutfitPayload(BaseModel):
    outfit_key: str
    title: str
    occasion: str
    style: str
    color_story: list
    reason: str
    tagline: str = "Soft texture and easy proportions, on repeat."
    items: list


def serialize_saved(row) -> dict:
    d = dict(row)
    items = json.loads(d.pop("items_json", "[]"))
    color_story = json.loads(d.pop("color_story_json", "[]"))
    owned_count = sum(1 for i in items if i.get("owned"))
    buy_total = sum(int(i.get("price", 0)) for i in items if not i.get("owned"))
    full_total = sum(int(i.get("original_est", i.get("price", 0))) for i in items)
    return {
        "id": d["id"],
        "key": d["outfit_key"],
        "title": d["title"],
        "occasion": d["occasion"],
        "style": d["style"],
        "color_story": color_story,
        "reason": d["reason"],
        "tagline": d["tagline"],
        "items": items,
        "saved_date": d["saved_date"],
        "owned_count": owned_count,
        "to_buy_count": len(items) - owned_count,
        "full_est_total": full_total,
        "buy_est_total": buy_total,
    }


@router.get("")
def list_saved_outfits(
    search: Optional[str] = None,
    occasion: Optional[str] = None,
    style: Optional[str] = None,
    color: Optional[str] = None,
    sort: str = "newest",
    user: dict = Depends(require_user),
):
    order = "id DESC" if sort == "newest" else "id ASC"
    with get_db() as conn:
        rows = conn.execute(
            f"SELECT * FROM saved_outfits WHERE user_id = ? ORDER BY {order}",
            (user["id"],),
        ).fetchall()

    outfits = [serialize_saved(r) for r in rows]

    if occasion and occasion != "All":
        outfits = [o for o in outfits if o["occasion"].lower() == occasion.lower()]
    if style and style != "All":
        outfits = [o for o in outfits if o["style"].lower() == style.lower()]
    if color and color != "All":
        c_low = color.lower()
        outfits = [
            o for o in outfits
            if any(c["name"].lower() == c_low for c in o["color_story"])
        ]
    if search:
        q = search.strip().lower()
        outfits = [
            o for o in outfits
            if q in o["title"].lower()
            or q in o["occasion"].lower()
            or q in o["style"].lower()
            or any(q in i["name"].lower() for i in o["items"])
        ]

    return {"count": len(outfits), "outfits": outfits}


@router.post("")
def toggle_save_outfit(payload: SaveOutfitPayload, user: dict = Depends(require_user)):
    saved_date = datetime.now().strftime("%d %b %Y")
    with get_db() as conn:
        existing = conn.execute(
            "SELECT id FROM saved_outfits WHERE user_id = ? AND outfit_key = ?",
            (user["id"], payload.outfit_key),
        ).fetchone()
        if existing:
            conn.execute("DELETE FROM saved_outfits WHERE id = ?", (existing["id"],))
            return {"status": "removed", "outfit_key": payload.outfit_key}

        cur = conn.execute(
            """
            INSERT INTO saved_outfits
            (user_id, outfit_key, title, occasion, style, color_story_json, reason, tagline, items_json, saved_date)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user["id"],
                payload.outfit_key,
                payload.title,
                payload.occasion,
                payload.style,
                json.dumps(payload.color_story),
                payload.reason,
                payload.tagline,
                json.dumps(payload.items),
                saved_date,
            ),
        )
        row = conn.execute("SELECT * FROM saved_outfits WHERE id = ?", (cur.lastrowid,)).fetchone()
    return {"status": "saved", "outfit": serialize_saved(row)}


@router.delete("/{saved_id}")
def delete_saved_outfit(saved_id: int, user: dict = Depends(require_user)):
    with get_db() as conn:
        row = conn.execute(
            "SELECT id FROM saved_outfits WHERE id = ? AND user_id = ?", (saved_id, user["id"])
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Saved outfit not found.")
        conn.execute("DELETE FROM saved_outfits WHERE id = ?", (saved_id,))
    return {"status": "deleted", "id": saved_id}
