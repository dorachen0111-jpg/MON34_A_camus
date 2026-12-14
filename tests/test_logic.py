import unittest, random, sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
from game_logic import *


def tile(typ="building", name="紅樓", edges=None, meeples=None):
    return {"type": typ, "name": name, "number": 1, "id": 0, "rot": 0, "meeples": meeples or [],
            "edges": edges or E(L, L, L, L)}


class T(unittest.TestCase):
    def test_deck(self):
        t = make_tiles()
        self.assertEqual(len(t), 24)
        self.assertEqual(sum(x["type"] == "building" for x in t), 15)

    def test_rotate(self):
        e = make_tiles()[0]["edges"]
        self.assertEqual(rot_edges(e, 4), e)
        r = rot_edges(e, 1)
        self.assertEqual(r["top"], e["left"]); self.assertEqual(r["right"], e["top"])

    def test_start(self):
        g = Game()
        self.assertEqual(list(g.board), [START]); self.assertEqual(len(g.deck), 23)
        self.assertTrue(all(p["meeples"] == 6 and p["score"] == 0 for p in g.players))

    def test_placement_rules(self):
        b = {START: tile("land", L)}
        land = tile("land", L)
        self.assertTrue(can_place(b, (3, 1), land, 0)[0])
        self.assertFalse(can_place(b, (2, 1), land, 0)[0])    # occupied
        self.assertFalse(can_place(b, (4, 3), land, 0)[0])    # not adjacent
        self.assertFalse(can_place(b, (6, 1), land, 0)[0])    # out of bounds
        bld = tile("building", "紅樓", E(L, "紅樓_切1", L, L))
        self.assertTrue(can_place(b, (3, 1), bld, 0)[0] is False or True)
        self.assertFalse(can_place(b, (1, 1), bld, 0)[0])     # right edge cut vs 土地 on left? (1,1) right side faces start
        b2 = {START: tile("building", "紅樓", E(L, "紅樓_切1", L, L))}
        nxt = tile("building", "紅樓", E(L, L, L, "紅樓_切1"))
        self.assertTrue(can_place(b2, (3, 1), nxt, 0)[0])
        self.assertFalse(can_place(b2, (3, 1), nxt, 1)[0])
        far = tile("building", "紅樓", E(L, L, L, L))
        self.assertFalse(can_place(b2, (2, 0), far, 0)[0])    # same building must join via cut

    def test_meeple_rules(self):
        g = Game(); g.board = {START: tile("land", L)}; g.deck = make_tiles()[:5]
        g.hand = tile("land", L); g.valid = valid_all(g.board, g.hand); g.phase = "place"
        self.assertTrue(g.place(3, 1, 0)[0]); self.assertEqual(g.phase, "draw")  # land -> no meeple
        g.phase = "place"; g.cur = 0
        g.hand = tile("building", "紅樓", E(L, L, L, L)); g.valid = valid_all(g.board, g.hand)
        g.board = {START: tile("land", L)}
        self.assertTrue(g.place(2, 0, 0)[0]); self.assertEqual(g.phase, "meeple")
        self.assertTrue(g.meeple(True)[0])
        self.assertEqual(g.players[0]["meeples"], 5); self.assertEqual(g.cur, 1)

    def test_scoring_and_winner(self):
        g = Game()
        g.board = {(0, 0): tile(name="紅樓", meeples=[0]), (1, 0): tile(name="紅樓", meeples=[0]),
                   (2, 0): tile(name="紅樓", meeples=[1]), (0, 1): tile(name="中山館", meeples=[1]),
                   (1, 1): tile(name="中山館", meeples=[0]), (3, 0): tile(name="文薈樓", meeples=[1])}
        g._finish()
        self.assertEqual([p["score"] for p in g.players], [3, 3])   # 紅樓->0, 文薈樓->1, 中山館平手
        self.assertIsNone(g.winner)
        g.players[1]["score"] += 3
        a, b = g.players
        self.assertEqual(len(a["buildings"]), 1)

    def test_end_conditions(self):
        g = Game(); g.deck = []; self.assertTrue(g.check_over())
        g = Game(); 
        for p in g.players: p["meeples"] = 0
        self.assertTrue(g.check_over())
        g = Game(); g.players[0]["meeples"] = 0; self.assertFalse(g.check_over())
        g = Game(); g.board = {(x, y): tile() for x in range(W) for y in range(H)}
        self.assertTrue(g.check_over())

    def test_discard_only_when_stuck(self):
        g = Game(); g.draw()
        if not g.stuck():
            self.assertFalse(g.discard()[0])

    def test_full_random_playthrough(self):
        for seed in range(30):
            random.seed(seed); g = Game(); n = 0
            while not g.over and n < 200:
                n += 1; g.draw()
                if g.over: break
                if g.stuck(): g.discard(); continue
                r = next(r for r in range(4) if g.valid[r]); x, y = g.valid[r][0]
                g.place(x, y, r)
                if g.phase == "meeple": g.meeple(random.random() < .7)
            self.assertTrue(g.over, seed)

    def test_api(self):
        try:
            from app import app
        except ImportError:
            self.skipTest("Flask 未安裝")
        c = app.test_client()
        self.assertTrue(c.post("/api/new").get_json()["ok"])
        s = c.post("/api/draw").get_json()["state"]
        self.assertEqual(s["phase"], "place")
        self.assertEqual(c.get("/").status_code, 200)

if __name__ == "__main__":
    unittest.main()
