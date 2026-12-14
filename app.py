import threading
from flask import Flask, jsonify, request, send_from_directory
from game_logic import Game

app = Flask(__name__, static_folder="static", static_url_path="/static")
game, lock = Game(), threading.Lock()


def act(fn, *a):
    with lock:
        game.events = []
        ok, msg = fn(*a)
        return jsonify(ok=ok, msg=msg, state=game.state())


@app.get("/")
def index():
    return send_from_directory("static", "index.html")


@app.get("/api/state")
def state():
    with lock:
        return jsonify(ok=True, msg="", state={**game.state(), "events": []})


@app.post("/api/new")
def new():
    return act(lambda: (game.reset() or (True, "新遊戲")))


@app.post("/api/draw")
def draw():
    return act(game.draw)


@app.post("/api/place")
def place():
    d = request.get_json(force=True, silent=True) or {}
    try:
        return act(game.place, int(d["x"]), int(d["y"]), int(d.get("rot", 0)))
    except (KeyError, ValueError, TypeError):
        return jsonify(ok=False, msg="參數錯誤"), 400


@app.post("/api/meeple")
def meeple():
    d = request.get_json(force=True, silent=True) or {}
    return act(game.meeple, bool(d.get("put")))


@app.post("/api/discard")
def discard():
    return act(game.discard)


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
