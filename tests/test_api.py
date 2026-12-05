"""
[ORANG 3] tests/test_api.py — End-to-End Verification untuk Main Python System skenain.
Jalankan: python -m unittest tests/test_api.py
"""
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import init_db, get_db, seed_starter_data
from backend.auth_service import hash_password, verify_password, create_session
from backend.outfit_engine import RecommendQuery, recommend_outfits


class TestSkenainPythonCore(unittest.TestCase):
    def setUp(self):
        init_db()

    def test_password_hashing(self):
        hashed = hash_password("secret123")
        self.assertTrue(verify_password("secret123", hashed))
        self.assertFalse(verify_password("wrongpass", hashed))

    def test_recommendation_uses_user_wardrobe(self):
        with get_db() as conn:
            conn.execute("DELETE FROM users WHERE email = 'unit@skenain.test'")
            cur = conn.execute(
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                ("Unit Tester", "unit@skenain.test", hash_password("tester123")),
            )
            uid = cur.lastrowid
        seed_starter_data(uid)
        token = create_session(uid)
        self.assertTrue(len(token) > 10)

        user_dict = {"id": uid, "name": "Unit Tester", "email": "unit@skenain.test"}
        res_guest = recommend_outfits(RecommendQuery(use_wardrobe=False), user=None)
        res_owned = recommend_outfits(RecommendQuery(use_wardrobe=True), user=user_dict)

        self.assertEqual(len(res_guest["outfits"]), 3)
        self.assertEqual(len(res_owned["outfits"]), 3)
        self.assertTrue(res_owned["use_wardrobe_active"])

        # Verifikasi outfit LOOK 01 memakai pakaian dari lemari user dan mengurangi total biaya beli
        look0 = res_owned["outfits"][0]
        self.assertGreater(look0["owned_count"], 0)
        self.assertLess(look0["buy_est_total"], look0["full_est_total"])


if __name__ == "__main__":
    unittest.main()
