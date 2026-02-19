# -*- coding: utf-8 -*-
import os
import random
from flask import Flask, render_template, request, jsonify

from config.foods import (
    DIET_FOODS,
    DIET_CATEGORY_MAP,
    DIET_CALORIE_BY_CATEGORY,
    DIET_CALORIE_OVERRIDE,
    INDULGE_FOODS,
    INDULGE_CALORIE_RANGE,
    INDULGE_CALORIE_HUMOR,
)

app = Flask(__name__)


def _random_calorie(low, high, step=10):
    """在 [low, high] 内按 step 取随机值。"""
    n = (high - low) // step + 1
    return low + random.randint(0, n - 1) * step


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/draw", methods=["GET"])
def draw():
    mode = (request.args.get("mode") or "diet").strip().lower()
    if mode not in ("diet", "indulge"):
        mode = "diet"

    if mode == "diet":
        name = random.choice(list(DIET_FOODS.keys()))
        info = DIET_FOODS[name]
        category = DIET_CATEGORY_MAP.get(name)
        low, high = DIET_CALORIE_OVERRIDE.get(
            name, DIET_CALORIE_BY_CATEGORY.get(category, (300, 450))
        )
        calories = _random_calorie(low, high)
        return jsonify({
            "name": name,
            "mode": "diet",
            "calories": calories,
            "calorie_note": None,
            "搭配": info["搭配"],
            "注意事项": info["注意事项"],
        })

    # indulge
    name = random.choice(list(INDULGE_FOODS.keys()))
    info = INDULGE_FOODS[name]
    low, high = INDULGE_CALORIE_RANGE
    calories = _random_calorie(low, high)
    calorie_note = random.choice(INDULGE_CALORIE_HUMOR)
    return jsonify({
        "name": name,
        "mode": "indulge",
        "calories": calories,
        "calorie_note": calorie_note,
        "搭配": info["搭配"],
        "快乐提示": info["快乐提示"],
    })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    url = f"http://127.0.0.1:{port}/"
    print("=" * 50)
    print("外卖扭蛋机 已启动")
    print("请在浏览器打开:", url)
    print("=" * 50)
    app.run(host="0.0.0.0", port=port, debug=True)
