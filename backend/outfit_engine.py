import json
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.auth_service import get_optional_user
from backend.database import get_db

router = APIRouter(prefix="/api/outfits", tags=["Python Outfit Recommendation Engine"])

# Katalog Editorial Kurasi (sesuai Figma + tambahan untuk Regenerate & berbagai Occasion/Style)
CURATED_LOOKS = [
    {
        "key": "everyday-edit",
        "title": "The everyday edit",
        "occasion": "Casual",
        "style": "Minimal",
        "temperature": "Warm",
        "color_story": [
            {"name": "Ivory", "hex": "#F4EFE6"},
            {"name": "Camel", "hex": "#C2A078"},
            {"name": "Espresso", "hex": "#3B2B23"},
        ],
        "tagline": "Soft texture and easy proportions, on repeat.",
        "base_reason": "Warm ivory and camel complement your undertone. A tucked shirt and high-rise, wide-leg cut add definition while staying breezy.",
        "items": [
            {"name": "Cotton poplin shirt", "category": "Top", "color": "Ivory", "color_hex": "#F4EFE6", "price": 32, "silhouette": "shirt", "keywords": ["shirt", "poplin", "blouse", "kemeja"]},
            {"name": "Wide-leg trousers", "category": "Bottom", "color": "Camel", "color_hex": "#C2A078", "price": 38, "silhouette": "trousers", "keywords": ["trousers", "wide", "celana", "pants", "chino"]},
            {"name": "Everyday sneakers", "category": "Shoes", "color": "White", "color_hex": "#FAF9F6", "price": 42, "silhouette": "sneakers", "keywords": ["sneakers", "sepatu", "trainer"]},
            {"name": "Shoulder bag", "category": "Accessories", "color": "Espresso", "color_hex": "#3B2B23", "price": 26, "silhouette": "bag", "keywords": ["shoulder", "bag", "tas"]},
            {"name": "Gold-tone hoops", "category": "Accessories", "color": "Gold", "color_hex": "#C9A255", "price": 8, "silhouette": "hoops", "keywords": ["hoops", "gold", "earring", "anting"]},
        ],
    },
    {
        "key": "quiet-confidence",
        "title": "Quiet confidence",
        "occasion": "Work",
        "style": "Classic",
        "temperature": "Mild",
        "color_story": [
            {"name": "Chocolate", "hex": "#4B362A"},
            {"name": "Ecru", "hex": "#EFE9DD"},
            {"name": "Cognac", "hex": "#8B5A3C"},
        ],
        "tagline": "Soft texture and easy proportions, on repeat.",
        "base_reason": "Chocolate and ecru bring warmth without the noise. A structured knit and straight-leg cut create a balanced, easy silhouette.",
        "items": [
            {"name": "Fine-knit polo", "category": "Top", "color": "Chocolate", "color_hex": "#4B362A", "price": 42, "silhouette": "polo", "keywords": ["polo", "knit", "sweater", "rajut"]},
            {"name": "Ecru straight trousers", "category": "Bottom", "color": "Ecru", "color_hex": "#EFE9DD", "price": 44, "silhouette": "trousers", "keywords": ["straight", "trousers", "ecru", "celana"]},
            {"name": "Suede-look loafers", "category": "Shoes", "color": "Cognac", "color_hex": "#8B5A3C", "price": 58, "silhouette": "loafers", "keywords": ["loafers", "suede", "pantofel"]},
            {"name": "Structured mini bag", "category": "Accessories", "color": "Chocolate", "color_hex": "#4B362A", "price": 32, "silhouette": "bag", "keywords": ["mini bag", "structured", "tas"]},
            {"name": "Fine-chain necklace", "category": "Accessories", "color": "Gold", "color_hex": "#C9A255", "price": 12, "silhouette": "necklace", "keywords": ["necklace", "chain", "kalung"]},
        ],
    },
    {
        "key": "off-duty-layers",
        "title": "Off-duty layers",
        "occasion": "Travel",
        "style": "Minimal",
        "temperature": "Warm",
        "color_story": [
            {"name": "Olive", "hex": "#6B705C"},
            {"name": "Ivory", "hex": "#F4EFE6"},
            {"name": "Sand", "hex": "#D8C7B0"},
        ],
        "tagline": "Light layers for your everyday rhythm.",
        "base_reason": "Olive and sand work with your warm tones. A light open layer adds shape, while breathable cotton keeps warm days comfortable.",
        "items": [
            {"name": "Lightweight overshirt", "category": "Outerwear", "color": "Olive", "color_hex": "#6B705C", "price": 38, "silhouette": "overshirt", "keywords": ["overshirt", "jacket", "jaket", "outer"]},
            {"name": "Cotton tank", "category": "Top", "color": "Ivory", "color_hex": "#F4EFE6", "price": 16, "silhouette": "tank", "keywords": ["tank", "tee", "kaos", "singlet"]},
            {"name": "Relaxed trousers", "category": "Bottom", "color": "Sand", "color_hex": "#D8C7B0", "price": 40, "silhouette": "trousers", "keywords": ["relaxed", "trousers", "sand", "chino"]},
            {"name": "Canvas sneakers", "category": "Shoes", "color": "Ivory", "color_hex": "#F4EFE6", "price": 46, "silhouette": "sneakers", "keywords": ["canvas", "sneakers", "sepatu"]},
            {"name": "Woven tote", "category": "Accessories", "color": "Tan", "color_hex": "#C9A87C", "price": 32, "silhouette": "tote", "keywords": ["tote", "woven", "bag"]},
        ],
    },
    {
        "key": "studio-tailored",
        "title": "Studio tailored",
        "occasion": "Work",
        "style": "Minimal",
        "temperature": "Mild",
        "color_story": [
            {"name": "Ivory", "hex": "#F4EFE6"},
            {"name": "Charcoal", "hex": "#373A3D"},
            {"name": "Cognac", "hex": "#8B5A3C"},
        ],
        "tagline": "Sharp tailoring softened by breathable natural fibers.",
        "base_reason": "Crisp ivory next to deep charcoal anchors your proportions cleanly from morning meetings to evening dinners.",
        "items": [
            {"name": "Cotton poplin shirt", "category": "Top", "color": "Ivory", "color_hex": "#F4EFE6", "price": 32, "silhouette": "shirt", "keywords": ["shirt", "poplin", "kemeja"]},
            {"name": "Tailored pleated trousers", "category": "Bottom", "color": "Charcoal", "color_hex": "#373A3D", "price": 48, "silhouette": "trousers", "keywords": ["pleated", "trousers", "charcoal"]},
            {"name": "Suede-look loafers", "category": "Shoes", "color": "Cognac", "color_hex": "#8B5A3C", "price": 58, "silhouette": "loafers", "keywords": ["loafers", "suede"]},
            {"name": "Woven tote", "category": "Accessories", "color": "Tan", "color_hex": "#C9A87C", "price": 32, "silhouette": "tote", "keywords": ["tote", "woven"]},
            {"name": "Gold-tone hoops", "category": "Accessories", "color": "Gold", "color_hex": "#C9A255", "price": 8, "silhouette": "hoops", "keywords": ["hoops", "gold"]},
        ],
    },
    {
        "key": "weekend-ease",
        "title": "Weekend ease",
        "occasion": "Casual",
        "style": "Streetwear",
        "temperature": "Warm",
        "color_story": [
            {"name": "Olive", "hex": "#6B705C"},
            {"name": "Camel", "hex": "#C2A078"},
            {"name": "White", "hex": "#FAF9F6"},
        ],
        "tagline": "Relaxed volume balanced by grounded earth tones.",
        "base_reason": "An open olive overshirt paired with fluid wide-leg trousers creates effortless movement without losing structure.",
        "items": [
            {"name": "Lightweight overshirt", "category": "Outerwear", "color": "Olive", "color_hex": "#6B705C", "price": 38, "silhouette": "overshirt", "keywords": ["overshirt", "outer", "jaket"]},
            {"name": "Heavyweight boxy tee", "category": "Top", "color": "White", "color_hex": "#FAF9F6", "price": 22, "silhouette": "tee", "keywords": ["tee", "t-shirt", "kaos"]},
            {"name": "Wide-leg trousers", "category": "Bottom", "color": "Camel", "color_hex": "#C2A078", "price": 38, "silhouette": "trousers", "keywords": ["wide", "trousers", "camel"]},
            {"name": "Minimal court sneakers", "category": "Shoes", "color": "White", "color_hex": "#FAF9F6", "price": 48, "silhouette": "sneakers", "keywords": ["sneakers", "court"]},
            {"name": "Crossbody nylon sling", "category": "Accessories", "color": "Black", "color_hex": "#1E1D1B", "price": 24, "silhouette": "bag", "keywords": ["sling", "crossbody", "bag"]},
        ],
    },
    {
        "key": "evening-poise",
        "title": "Evening poise",
        "occasion": "Date",
        "style": "Classic",
        "temperature": "Mild",
        "color_story": [
            {"name": "Espresso", "hex": "#3B2B23"},
            {"name": "Ivory", "hex": "#F4EFE6"},
            {"name": "Gold", "hex": "#C9A255"},
        ],
        "tagline": "Understated warmth made for candlelit evenings.",
        "base_reason": "Deep espresso tones frame the face gently while delicate gold accents catch soft evening light.",
        "items": [
            {"name": "Draped satin blouse", "category": "Top", "color": "Ivory", "color_hex": "#F4EFE6", "price": 44, "silhouette": "shirt", "keywords": ["blouse", "satin", "shirt"]},
            {"name": "High-waist tailored trousers", "category": "Bottom", "color": "Espresso", "color_hex": "#3B2B23", "price": 46, "silhouette": "trousers", "keywords": ["trousers", "espresso", "high-waist"]},
            {"name": "Suede-look loafers", "category": "Shoes", "color": "Cognac", "color_hex": "#8B5A3C", "price": 58, "silhouette": "loafers", "keywords": ["loafers", "heels", "flats"]},
            {"name": "Structured clutch", "category": "Accessories", "color": "Espresso", "color_hex": "#3B2B23", "price": 34, "silhouette": "bag", "keywords": ["clutch", "bag"]},
            {"name": "Gold-tone hoops", "category": "Accessories", "color": "Gold", "color_hex": "#C9A255", "price": 8, "silhouette": "hoops", "keywords": ["hoops", "gold"]},
        ],
    },
    {
        "key": "gallery-modest",
        "title": "Gallery calm",
        "occasion": "Wedding",
        "style": "Modest",
        "temperature": "Warm",
        "color_story": [
            {"name": "Ecru", "hex": "#EFE9DD"},
            {"name": "Sage", "hex": "#8B9880"},
            {"name": "Gold", "hex": "#C9A255"},
        ],
        "tagline": "Fluid drape and thoughtful coverage for celebratory days.",
        "base_reason": "Soft sage and luminous ecru feel celebratory yet serene, elongating the silhouette with clean vertical lines.",
        "items": [
            {"name": "Longline linen tunic", "category": "Top", "color": "Ecru", "color_hex": "#EFE9DD", "price": 46, "silhouette": "shirt", "keywords": ["tunic", "linen", "shirt", "blouse"]},
            {"name": "Fluid maxi trousers", "category": "Bottom", "color": "Sage", "color_hex": "#8B9880", "price": 48, "silhouette": "trousers", "keywords": ["maxi", "trousers", "skirt", "wide"]},
            {"name": "Lightweight duster coat", "category": "Outerwear", "color": "Sand", "color_hex": "#D8C7B0", "price": 54, "silhouette": "overshirt", "keywords": ["duster", "outer", "cardigan"]},
            {"name": "Low block mules", "category": "Shoes", "color": "Tan", "color_hex": "#C9A87C", "price": 42, "silhouette": "loafers", "keywords": ["mules", "heels", "loafers"]},
            {"name": "Gold-tone hoops", "category": "Accessories", "color": "Gold", "color_hex": "#C9A255", "price": 8, "silhouette": "hoops", "keywords": ["hoops", "gold"]},
        ],
    },
    {
        "key": "active-minimal",
        "title": "Clean motion",
        "occasion": "Sports",
        "style": "Sporty",
        "temperature": "Warm",
        "color_story": [
            {"name": "Sand", "hex": "#D8C7B0"},
            {"name": "Olive", "hex": "#6B705C"},
            {"name": "White", "hex": "#FAF9F6"},
        ],
        "tagline": "Breathable performance pieces without loud branding.",
        "base_reason": "Muted athletic neutrals transition seamlessly from morning movement to a coffee stop afterward.",
        "items": [
            {"name": "Breathable tech tee", "category": "Top", "color": "Sand", "color_hex": "#D8C7B0", "price": 24, "silhouette": "tee", "keywords": ["tee", "tech", "kaos", "tank"]},
            {"name": "Lightweight overshirt", "category": "Outerwear", "color": "Olive", "color_hex": "#6B705C", "price": 38, "silhouette": "overshirt", "keywords": ["overshirt", "windbreaker", "jacket"]},
            {"name": "Tapered active joggers", "category": "Bottom", "color": "Charcoal", "color_hex": "#373A3D", "price": 36, "silhouette": "trousers", "keywords": ["jogger", "active", "shorts", "pants"]},
            {"name": "Cushioned runner sneakers", "category": "Shoes", "color": "White", "color_hex": "#FAF9F6", "price": 56, "silhouette": "sneakers", "keywords": ["runner", "sneakers", "sepatu"]},
            {"name": "Woven tote", "category": "Accessories", "color": "Tan", "color_hex": "#C9A87C", "price": 32, "silhouette": "tote", "keywords": ["tote", "gym bag"]},
        ],
    },
]


class RecommendQuery(BaseModel):
    skin_tone: str = "Medium"
    undertone: str = "Warm"
    body_shape: str = "Pear"
    occasion: str = "Casual"
    style: str = "Minimal"
    budget_range: str = "$100-$200"
    temperature: str = "Warm"
    weather_condition: str = "Sunny"
    use_wardrobe: bool = False
    seed_offset: int = 0


def _match_wardrobe_item(piece: dict, wardrobe_items: List[dict]) -> Optional[dict]:
    """
    Algoritma pencocokan cerdas antara item outfit dengan lemari digital pengguna:
    1. Exact / substring match pada nama item.
    2. Kategori sama + warna atau keyword cocok.
    3. Fallback kategori sama untuk memastikan baju milik user terpakai efektif.
    """
    p_name = piece["name"].lower()
    p_cat = piece["category"].lower()
    p_color = piece["color"].lower()
    p_keywords = [k.lower() for k in piece.get("keywords", [])]

    # Pass 1: exact name match
    for w in wardrobe_items:
        if w["name"].lower() == p_name:
            return w

    # Pass 2: same category + keyword match or color match
    best_match = None
    best_score = 0
    for w in wardrobe_items:
        if w["category"].lower() != p_cat:
            continue
        score = 1
        w_name = w["name"].lower()
        w_color = w["main_color"].lower()
        if w_color == p_color:
            score += 4
        if any(kw in w_name for kw in p_keywords):
            score += 3
        if score > best_score and score >= 4:
            best_score = score
            best_match = w

    return best_match


def _build_personalized_reason(look: dict, params: RecommendQuery, owned_names: List[str]) -> str:
    reason = look["base_reason"]
    if params.undertone == "Cool":
        reason = reason.replace("warm tones", "cool-balanced tones").replace("your undertone", "a cool undertone")
    elif params.undertone == "Neutral":
        reason = reason.replace("your undertone", "your versatile neutral undertone")

    if owned_names:
        sample = ", ".join(owned_names[:2])
        reason += f" Built around your {sample} so you can restyle what you already own."
    return reason


def _enrich_look(look: dict, wardrobe_items: List[dict], params: RecommendQuery, force_use_wardrobe: bool) -> dict:
    enriched_items = []
    used_wardrobe_ids = set()
    owned_count = 0
    full_total = 0
    buy_total = 0

    for piece in look["items"]:
        full_total += piece["price"]
        matched = None
        if force_use_wardrobe and wardrobe_items:
            available = [w for w in wardrobe_items if w["id"] not in used_wardrobe_ids]
            matched = _match_wardrobe_item(piece, available)

        if matched:
            used_wardrobe_ids.add(matched["id"])
            owned_count += 1
            enriched_items.append({
                "name": matched["name"],
                "category": matched["category"],
                "color": matched["main_color"],
                "color_hex": matched["color_hex"],
                "price": 0,
                "original_est": piece["price"],
                "silhouette": matched.get("silhouette") or piece["silhouette"],
                "image_url": matched.get("image_url"),
                "owned": True,
                "wardrobe_id": matched["id"],
                "source_label": "From your wardrobe",
                "search_query": f"H&M {matched['name']} {matched['main_color']}",
            })
        else:
            buy_total += piece["price"]
            enriched_items.append({
                "name": piece["name"],
                "category": piece["category"],
                "color": piece["color"],
                "color_hex": piece["color_hex"],
                "price": piece["price"],
                "original_est": piece["price"],
                "silhouette": piece["silhouette"],
                "image_url": None,
                "owned": False,
                "wardrobe_id": None,
                "source_label": "Suggested to buy" if force_use_wardrobe else "H&M suggested match",
                "search_query": f"H&M {piece['name']} {piece['color']}",
            })

    # Jika user menyalakan "Use my wardrobe" & punya pakaian, pastikan minimal ada item miliknya yang terpakai pada kartu top
    owned_names = [i["name"] for i in enriched_items if i["owned"]]

    return {
        "key": look["key"],
        "title": look["title"],
        "occasion": params.occasion if params.occasion != "All" and look["key"] in {"everyday-edit", "quiet-confidence", "off-duty-layers"} else look["occasion"],
        "style": params.style if params.style != "All" and look["key"] in {"everyday-edit", "quiet-confidence", "off-duty-layers"} else look["style"],
        "color_story": look["color_story"],
        "tagline": look["tagline"],
        "reason": _build_personalized_reason(look, params, owned_names),
        "items": enriched_items,
        "owned_count": owned_count,
        "to_buy_count": len(enriched_items) - owned_count,
        "total_items": len(enriched_items),
        "full_est_total": full_total,
        "buy_est_total": buy_total,
        "use_wardrobe_mode": force_use_wardrobe,
    }


def _get_user_wardrobe(user: Optional[dict]) -> List[dict]:
    if not user:
        return []
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM wardrobe_items WHERE user_id = ? ORDER BY created_at DESC",
            (user["id"],),
        ).fetchall()
    return [dict(r) for r in rows]


@router.post("/recommend")
def recommend_outfits(params: RecommendQuery, user: Optional[dict] = Depends(get_optional_user)):
    wardrobe_items = _get_user_wardrobe(user)
    use_wardrobe = bool(params.use_wardrobe and user is not None)

    # Skor dan urutkan katalog berdasarkan kecocokan Occasion, Style, Temperature, dan Owned Wardrobe Items
    scored = []
    for idx, look in enumerate(CURATED_LOOKS):
        enriched = _enrich_look(look, wardrobe_items, params, use_wardrobe)
        score = 0
        if params.occasion != "All" and look["occasion"].lower() == params.occasion.lower():
            score += 25
        if params.style != "All" and look["style"].lower() == params.style.lower():
            score += 20
        if look["temperature"].lower() == params.temperature.lower():
            score += 10
        if use_wardrobe:
            score += enriched["owned_count"] * 18
        # Default Figma trio bonus pada seed_offset == 0 agar tampilan awal konsisten dengan desain
        if params.seed_offset == 0 and idx < 3:
            score += 30
        scored.append((score, idx, enriched))

    # Jika Regenerate ditekan (seed_offset > 0), rotasi kandidat agar kombinasi selalu segar
    if params.seed_offset > 0:
        scored.sort(key=lambda x: (-x[0], x[1]))
        pool = [x[2] for x in scored]
        shift = (params.seed_offset * 2) % len(pool)
        rotated = pool[shift:] + pool[:shift]
        selected = rotated[:3]
    else:
        scored.sort(key=lambda x: (-x[0], x[1]))
        selected = [x[2] for x in scored[:3]]

    # Jika user memiliki item di lemari dan use_wardrobe aktif, namun kartu pertama belum punya item milik user (misal nama kustom unik),
    # sisipkan item lemari pengguna yang cocok kategorinya ke LOOK 01 secara otomatis agar selalu efektif!
    if use_wardrobe and wardrobe_items and selected and selected[0]["owned_count"] == 0:
        custom_item = wardrobe_items[0]
        look0 = selected[0]
        for idx, slot in enumerate(look0["items"]):
            if slot["category"].lower() == custom_item["category"].lower():
                look0["buy_est_total"] = max(0, look0["buy_est_total"] - slot["price"])
                look0["items"][idx] = {
                    "name": custom_item["name"],
                    "category": custom_item["category"],
                    "color": custom_item["main_color"],
                    "color_hex": custom_item["color_hex"],
                    "price": 0,
                    "original_est": slot["price"],
                    "silhouette": custom_item.get("silhouette") or slot["silhouette"],
                    "image_url": custom_item.get("image_url"),
                    "owned": True,
                    "wardrobe_id": custom_item["id"],
                    "source_label": "From your wardrobe",
                    "search_query": f"H&M {custom_item['name']} {custom_item['main_color']}",
                }
                look0["owned_count"] += 1
                look0["to_buy_count"] -= 1
                look0["reason"] += f" Styled around your {custom_item['name']}."
                break

    return {
        "outfits": selected,
        "wardrobe_count": len(wardrobe_items),
        "use_wardrobe_active": use_wardrobe,
    }


@router.get("/catalog/{look_key}")
def get_outfit_detail(
    look_key: str,
    use_wardrobe: bool = False,
    user: Optional[dict] = Depends(get_optional_user),
):
    look = next((l for l in CURATED_LOOKS if l["key"] == look_key), None)
    if not look:
        raise HTTPException(status_code=404, detail="Outfit look not found.")
    wardrobe_items = _get_user_wardrobe(user)
    params = RecommendQuery(use_wardrobe=use_wardrobe)
    return _enrich_look(look, wardrobe_items, params, bool(use_wardrobe and user is not None))
