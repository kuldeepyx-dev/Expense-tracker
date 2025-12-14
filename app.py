from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3

DB_PATH = "database.db"

app = Flask(__name__)
CORS(app)  # allow frontend (HTML/JS) to talk to this backend


def get_conn():
    return sqlite3.connect(DB_PATH)


@app.route("/")
def home():
    return "Backend working!"


# ---------- ADD EXPENSE ----------
@app.route("/add", methods=["POST"])
def add_expense():
    data = request.get_json()

    con = get_conn()
    cur = con.cursor()
    cur.execute(
        "INSERT INTO expenses (date, amount, category, note) VALUES (?, ?, ?, ?)",
        (data["date"], float(data["amount"]), data["category"], data["note"])
    )
    con.commit()
    con.close()

    return jsonify({"status": "ok"})


# ---------- GET EXPENSES FOR ONE DAY ----------
@app.route("/day/<date>")
def get_day(date):
    con = get_conn()
    cur = con.cursor()
    cur.execute(
        "SELECT amount, category, note FROM expenses WHERE date = ?",
        (date,)
    )
    rows = cur.fetchall()
    con.close()
    return jsonify(rows)


# ---------- GET EXPENSES FOR ONE MONTH ----------
@app.route("/monthly/<month>")
def get_month(month):
    # month must be '01', '02', ..., '12'
    con = get_conn()
    cur = con.cursor()
    cur.execute(
        "SELECT * FROM expenses WHERE substr(date, 6, 2) = ?",
        (month.zfill(2),)
    )
    rows = cur.fetchall()
    con.close()
    return jsonify(rows)


if __name__ == "__main__":
    app.run(debug=True)
