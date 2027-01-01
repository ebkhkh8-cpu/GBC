#!/usr/bin/env python3
"""Собирает всё в один index.html (открывается с телефона без сервера)."""
import json, pathlib
r = pathlib.Path(__file__).resolve().parent.parent
js = "const WEAPONS=" + json.dumps(json.loads((r/"config/weapons.json").read_text("utf-8")), ensure_ascii=False) + ";\n"
for n in ["gl","maps","physics","fx","goredoll","props","models","vehicles","fear","combat","npcs","rcv4","weapons","game","body","gfx","gods","input","ui"]:
    js += (r/f"src/{n}.js").read_text("utf-8")
(r/"index.html").write_text((r/"tools/shell.html").read_text("utf-8").replace("<!--SCRIPTS-->", f"<script>\n{js}</script>"), "utf-8")
print("OK index.html")
