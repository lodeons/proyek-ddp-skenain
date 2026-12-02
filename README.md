# skenain

Aplikasi web personal styling dan manajemen lemari digital berbasis Python (FastAPI + SQLite) dengan antarmuka HTML, CSS, dan JavaScript.

## Fitur Utama

- Autentikasi akun dan kuis preferensi gaya
- Pengaturan profil gaya dan lemari digital
- Rekomendasi outfit berbasis profil dan koleksi pakaian pengguna
- Penyimpanan daftar outfit favorit

## Cara Menjalankan

```bash
pip install -r requirements.txt
uvicorn app:app --reload --port 8001
```

Buka browser di `http://127.0.0.1:8000`.

## Pengujian

```bash
python -m unittest tests/test_api.py
```