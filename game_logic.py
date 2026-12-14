"""校園版卡卡頌：規則模組（沿用原 Python 程式的邊緣/切口規則，棋盤改為 6x4）。"""
import random

BUILDINGS = ["紅樓", "誠正大樓", "文薈樓", "中山館", "麗文書局"]
W, H, START, L = 6, 4, (2, 1), "土地"
DIRS = [("top", (0, -1), "bottom"), ("right", (1, 0), "left"),
        ("bottom", (0, 1), "top"), ("left", (-1, 0), "right")]


def E(t, r, b, l):
    return {"top": t, "right": r, "bottom": b, "left": l}


def make_tiles():
    tiles = []
    for n in BUILDINGS:
        c1, c2 = n + "_切1", n + "_切2"
        if n == "誠正大樓":
            es = [E(L, c1, L, L), E(L, L, c2, c1), E(c2, L, L, L)]
        else:
            es = [E(L, c1, c2, L), E(L, L, L, c1), E(c2, L, L, L)]
        for i, e in enumerate(es):
            tiles.append({"type": "building", "name": n, "number": i + 1, "edges": e})
    for i in range(9):
        tiles.append({"type": "land", "name": L, "number": i + 1, "edges": E(L, L, L, L)})
    for i, t in enumerate(tiles):
        t["id"] = i
    return tiles


def rot_edges(e, turns):
    """順時針每次 90 度（與原程式 rotate_tile 相同）。"""
    for _ in range(turns % 4):
        e = {"top": e["left"], "right": e["top"], "bottom": e["right"], "left": e["bottom"]}
    return e


def can_place(board, c, tile, rot):
    x, y = c
    if not (0 <= x < W and 0 <= y < H):
        return False, "超出 6×4 棋盤範圍。"
    if c in board:
        return False, "該位置已經有板塊。"
    e = rot_edges(tile["edges"], rot)
    has = same = False
    for side, (dx, dy), opp in DIRS:
        nb = board.get((x + dx, y + dy))
        if nb is None:
            continue
        has = True
        if e[side] != nb["edges"][opp]:
            return False, f"與相鄰板塊 ({x+dx},{y+dy}) 的接壤邊緣不同。"
        if (tile["type"] == "building" and e[side] != L
                and nb["type"] == "building" and nb["name"] == tile["name"]):
            same = True
    if not has:
        return False, "必須與已放置板塊上下左右相鄰。"
    if (tile["type"] == "building" and not same and
            any(t["type"] == "building" and t["name"] == tile["name"] for t in board.values())):
        return False, f"場上已有「{tile['name']}」，必須由切口直接接上。"
    return True, "可放置"


def valid_all(board, tile):
    return {r: [[x, y] for y in range(H) for x in range(W) if can_place(board, (x, y), tile, r)[0]]
            for r in range(4)}


class Game:
    def __init__(self):
        self.reset()

    def reset(self):
        deck = make_tiles()
        random.shuffle(deck)
        st = deck.pop(0)
        self.board = {START: {**st, "rot": 0, "meeples": []}}
        self.deck = deck
        self.players = [{"symbol": s, "meeples": 6, "score": 0, "buildings": []} for s in "①②"]
        self.cur, self.round, self.phase = 0, 1, "draw"
        self.hand, self.valid, self.last = None, None, None
        self.over, self.winner, self.flags, self.events, self.msg = False, None, [], [], ""

    # ---- 動作 ----
    def draw(self):
        if self.over or self.phase != "draw":
            return False, "現在不能抽牌。"
        if not self.deck:
            self._finish()
            return True, "牌堆已空，遊戲結束。"
        self.hand = self.deck.pop(0)
        self.valid = valid_all(self.board, self.hand)
        self.phase = "place"
        self.events.append({"t": "draw", "tile": self.hand})
        if self.stuck():
            self.events.append({"t": "stuck"})
        return True, "已抽牌"

    def stuck(self):
        return self.phase == "place" and not any(self.valid[r] for r in self.valid)

    def place(self, x, y, rot):
        if self.phase != "place":
            return False, "現在不能放置板塊。"
        rot %= 4
        ok, msg = can_place(self.board, (x, y), self.hand, rot)
        if not ok:
            return False, msg
        t = {**self.hand, "edges": rot_edges(self.hand["edges"], rot), "rot": rot, "meeples": []}
        self.board[(x, y)] = t
        self.events.append({"t": "place", "x": x, "y": y, "rot": rot, "tile": t})
        self.hand, self.valid, self.last = None, None, (x, y)
        if t["type"] == "building" and self.players[self.cur]["meeples"] > 0:
            self.phase = "meeple"
            return True, "可選擇是否放置米寶"
        self._end_turn()
        return True, "已放置"

    def meeple(self, put):
        if self.phase != "meeple":
            return False, "現在不能放置米寶。"
        p, t = self.players[self.cur], self.board[self.last]
        if put:
            if t["type"] != "building" or t["meeples"] or p["meeples"] <= 0:
                return False, "不符合放置米寶條件。"
            t["meeples"].append(self.cur)
            p["meeples"] -= 1
            self.events.append({"t": "meeple", "x": self.last[0], "y": self.last[1], "p": self.cur})
            if p["meeples"] == 0:
                self.events.append({"t": "out", "p": self.cur})
        self._end_turn()
        return True, "已結束回合"

    def discard(self):
        if self.phase != "place":
            return False, "現在不能放棄。"
        if not self.stuck():
            return False, "仍有合法位置，不能放棄。"
        self.events.append({"t": "discard"})
        self.hand = self.valid = None
        self._end_turn()
        return True, "已放棄此牌"

    # ---- 回合與終局 ----
    def check_over(self):
        return (not self.deck or all(p["meeples"] == 0 for p in self.players)
                or len(self.board) >= W * H)

    def _end_turn(self):
        if self.check_over():
            self._finish()
        else:
            self.cur, self.round, self.phase = 1 - self.cur, self.round + 1, "draw"

    def score(self):
        for b in BUILDINGS:
            cnt, tiles = [0, 0], []
            for (x, y), t in sorted(self.board.items()):
                if t["type"] == "building" and t["name"] == b:
                    for m in t["meeples"]:
                        cnt[m] += 1
                        tiles.append((x, y, m))
            if cnt[0] == cnt[1]:
                continue
            o = 0 if cnt[0] > cnt[1] else 1
            self.players[o]["score"] += 3
            self.players[o]["buildings"].append(b)
            x, y, _ = next(tt for tt in tiles if tt[2] == o)
            self.flags.append({"x": x, "y": y, "p": o, "name": b})

    def _finish(self):
        self.over, self.phase, self.hand = True, "over", None
        self.score()
        a, b = self.players
        ka, kb = (a["score"], len(a["buildings"])), (b["score"], len(b["buildings"]))
        self.winner = None if ka == kb else (0 if ka > kb else 1)
        self.events.append({"t": "end", "flags": self.flags, "winner": self.winner})

    def state(self):
        return {"w": W, "h": H, "deck": len(self.deck), "players": self.players, "cur": self.cur,
                "round": self.round, "phase": self.phase, "hand": self.hand, "valid": self.valid,
                "stuck": self.stuck(), "over": self.over, "winner": self.winner, "flags": self.flags,
                "last": self.last, "events": self.events,
                "board": [{"x": x, "y": y, **t} for (x, y), t in self.board.items()]}
