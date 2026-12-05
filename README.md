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
