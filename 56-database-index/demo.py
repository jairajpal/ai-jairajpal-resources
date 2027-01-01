"""10 lakh made-up users: email search with and without an index. Only Python, nothing to install.
Run: python3 demo.py"""
import os, sqlite3, statistics, tempfile, time

N = 1_000_000
ms = lambda s: f"{s * 1000:,.3f} ms"


def timed(f, runs=9):
    out = []
    for _ in range(runs):
        t = time.perf_counter(); f(); out.append(time.perf_counter() - t)
    return statistics.median(out)


with tempfile.TemporaryDirectory() as folder:
    path = os.path.join(folder, "users.db")
    db = sqlite3.connect(path)
    db.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, email TEXT)")
    db.executemany("INSERT INTO users VALUES (?, ?, ?)", ((i, f"User {i}", f"user{i * 7919 % N}@example.com") for i in range(N)))
    db.commit()

    query = "SELECT * FROM users WHERE email = ?"
    email = (f"user{N // 2}@example.com",)
    search = lambda: db.execute(query, email).fetchall()
    plan = lambda: db.execute("EXPLAIN QUERY PLAN " + query, email).fetchone()[3]
    size = lambda: os.path.getsize(path) / 1e6

    def insert(start):
        t = time.perf_counter()
        db.executemany("INSERT INTO users VALUES (?, ?, ?)", ((i, f"User {i}", f"new{i * 7919 % 99991}-{i}@example.com") for i in range(start, start + 50_000)))
        db.commit()
        return time.perf_counter() - t

    assert len(search()) == 1
    before = (plan(), timed(search), size(), insert(2 * N))
    db.execute("DELETE FROM users WHERE id >= ?", (2 * N,)); db.commit()
    db.execute("CREATE INDEX idx_users_email ON users (email)"); db.commit()
    assert len(search()) == 1
    after = (plan(), timed(search), size(), insert(3 * N))
    db.close()

for name, r in (("INDEX KE BINA", before), ("INDEX KE SAATH", after)):
    print(f"\n{name}\n  plan:           {r[0]}\n  email search:   {ms(r[1])}\n  database size:  {r[2]:.0f} MB\n  50,000 inserts: {ms(r[3])}")
