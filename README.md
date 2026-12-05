# skenain — Personal Style & Smart Wardrobe Web App

Aplikasi web personal styling berbasis **Python (FastAPI + SQLite)** sebagai *main system*, dipadukan dengan frontend editorial minimalis (**HTML5, CSS3 modular, Vanilla JS, Bespoke SVG Studio**).

## Cara Menjalankan Proyek

```bash
pip install -r requirements.txt
uvicorn app:app --reload
```
Buka browser di `http://127.0.0.1:8000`.

### Menjalankan Unit Test Python
```bash
python -m unittest tests/test_api.py
```

## Pembagian Kode & GitHub Commit untuk 3 Orang (Seimbang ~33% / Orang & Nol Konflik)

Setiap anggota mengerjakan **backend Python + CSS + JavaScript** pada file yang sepenuhnya terpisah agar tidak terjadi *merge conflict* saat Pull Request:

| Anggota | Branch GitHub | Fokus Fitur | Daftar File Milik Anggota |
| :--- | :--- | :--- | :--- |
| **Orang 1** | `feat/core-auth-quiz` | Entrypoint FastAPI, SQLite DB, Auth + Google OAuth, Landing Page & 6-Step Style Quiz | `app.py`, `requirements.txt`, `backend/__init__.py`, `backend/database.py`, `backend/auth_service.py`, `frontend/index.html`, `frontend/css/base_auth_quiz.css`, `frontend/js/api.js`, `frontend/js/auth_quiz.js` |
| **Orang 2** | `feat/profile-wardrobe-svg` | Style Profile API, Digital Wardrobe CRUD + Photo Upload, Style Space UI & Bespoke SVG Studio | `backend/profile_service.py`, `backend/wardrobe_service.py`, `frontend/css/space_wardrobe.css`, `frontend/js/svg_studio.js`, `frontend/js/wardrobe_space.js` |
| **Orang 3** | `feat/outfit-engine-library` | Python Outfit Recommendation Engine (matching lemari user), Saved Outfits API, Personal Edit, Detail & Automated Tests | `backend/outfit_engine.py`, `backend/saved_service.py`, `frontend/css/outfits_detail.css`, `frontend/js/outfits_view.js`, `tests/test_api.py`, `README.md` |
