import json
from typing import List, Optional

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from backend.auth_service import require_user
from backend.database import get_db

router = APIRouter(prefix="/api/profile", tags=["Style Profile & Quiz"])

COLOR_PALETTES = {
    "Warm": {
        "headline": "Earth warmth & sunlit neutrals",
        "guidance": "Ivory, camel, olive, chocolate, and muted gold bring out your natural warmth without visual noise.",
        "swatches": [
            {"name": "Ivory", "hex": "#F4EFE6"},
            {"name": "Camel", "hex": "#C2A078"},
            {"name": "Olive", "hex": "#6B705C"},
            {"name": "Cognac", "hex": "#8B5A3C"},
            {"name": "Sand", "hex": "#D8C7B0"},
            {"name": "Espresso", "hex": "#3B2B23"},
        ],
    },
    "Cool": {
        "headline": "Crisp contrast & refined cool tones",
        "guidance": "Optic white, slate navy, charcoal, cool taupe, and silver-leaning accents keep your look sharp and composed.",
        "swatches": [
            {"name": "Chalk", "hex": "#F8F8F6"},
            {"name": "Slate Navy", "hex": "#2B3A4E"},
            {"name": "Stone Grey", "hex": "#8C8D8B"},
            {"name": "Plum", "hex": "#5C3D4E"},
            {"name": "Cool Taupe", "hex": "#B8ADA3"},
            {"name": "Charcoal", "hex": "#2F3134"},
        ],
    },
    "Neutral": {
        "headline": "Balanced, understated versatility",
        "guidance": "Ecru, soft sage, warm charcoal, and muted rose adapt effortlessly across both warm and cool pairings.",
        "swatches": [
            {"name": "Ecru", "hex": "#EFE9DD"},
            {"name": "Sage", "hex": "#8B9880"},
            {"name": "Taupe", "hex": "#A89B8C"},
            {"name": "Cocoa", "hex": "#695146"},
            {"name": "Soft Navy", "hex": "#384657"},
            {"name": "Ink", "hex": "#252321"},
        ],
    },
}


class StyleProfilePayload(BaseModel):
    skin_tone: str = "Medium"
    undertone: str = "Warm"
    height_cm: Optional[int] = 165
    weight_kg: Optional[int] = 60
    body_shape: Optional[str] = "Pear"
    occasion: str = "Casual"
    preferred_styles: List[str] = ["Minimal"]
    budget_range: str = "Rp 1.500.000 - Rp 3.000.000"
    budget_custom: Optional[int] = 3000000
    location: Optional[str] = "Jakarta, Indonesia"
    temperature: str = "Warm"
    weather_condition: str = "Sunny"


def serialize_profile(row_dict: dict) -> dict:
    styles = json.loads(row_dict["preferred_styles"]) if row_dict.get("preferred_styles") else ["Minimal"]
    undertone = row_dict.get("undertone", "Warm")
    return {
        "skin_tone": row_dict.get("skin_tone", "Medium"),
        "undertone": undertone,
        "height_cm": row_dict.get("height_cm"),
        "weight_kg": row_dict.get("weight_kg"),
        "body_shape": row_dict.get("body_shape") or "",
        "occasion": row_dict.get("occasion", "Casual"),
        "preferred_styles": styles,
        "budget_range": row_dict.get("budget_range", "Rp 1.500.000 - Rp 3.000.000"),
        "budget_custom": row_dict.get("budget_custom", 3000000),
        "location": row_dict.get("location") or "Jakarta, Indonesia",
        "temperature": row_dict.get("temperature", "Warm"),
        "weather_condition": row_dict.get("weather_condition", "Sunny"),
        "palette": COLOR_PALETTES.get(undertone, COLOR_PALETTES["Neutral"]),
    }


@router.get("")
def get_profile(user: dict = Depends(require_user)):
    with get_db() as conn:
        row = conn.execute(
            "SELECT * FROM style_profiles WHERE user_id = ?", (user["id"],)
        ).fetchone()
    if not row:
        return {"exists": False, "profile": serialize_profile({})}
    return {"exists": True, "profile": serialize_profile(dict(row))}


@router.put("")
def save_profile(payload: StyleProfilePayload, user: dict = Depends(require_user)):
    styles = payload.preferred_styles[:2] if payload.preferred_styles else ["Minimal"]
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO style_profiles (
                user_id, skin_tone, undertone, height_cm, weight_kg, body_shape,
                occasion, preferred_styles, budget_range, budget_custom,
                location, temperature, weather_condition
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                skin_tone = excluded.skin_tone,
                undertone = excluded.undertone,
                height_cm = excluded.height_cm,
                weight_kg = excluded.weight_kg,
                body_shape = excluded.body_shape,
                occasion = excluded.occasion,
                preferred_styles = excluded.preferred_styles,
                budget_range = excluded.budget_range,
                budget_custom = excluded.budget_custom,
                location = excluded.location,
                temperature = excluded.temperature,
                weather_condition = excluded.weather_condition,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                user["id"],
                payload.skin_tone,
                payload.undertone,
                payload.height_cm,
                payload.weight_kg,
                payload.body_shape or "",
                payload.occasion,
                json.dumps(styles),
                payload.budget_range,
                payload.budget_custom,
                payload.location or "",
                payload.temperature,
                payload.weather_condition,
            ),
        )
        row = conn.execute(
            "SELECT * FROM style_profiles WHERE user_id = ?", (user["id"],)
        ).fetchone()
    return {"status": "saved", "profile": serialize_profile(dict(row))}
