import sqlite3, os, json
P = os.getenv("TREKSAFE_DB", os.path.join(os.path.dirname(__file__), "treksafe.db"))
def conn():
    c = sqlite3.connect(P); c.row_factory = sqlite3.Row; return c
def init(seed):
    c = conn(); c.executescript("""
    create table if not exists treks(id text primary key,name text,level text,region text,per_day int,permits int,max_alt int,site text,photo text,blurb text);
    create table if not exists stops(trek_id text,day int,place text,altitude int);
    create table if not exists chat_log(id integer primary key,ts text default current_timestamp,lang text,question text,answer text,sources text);
    create table if not exists plans(id integer primary key,ts text default current_timestamp,trek_id text,data text);
    create table if not exists feedback(id integer primary key,ts text default current_timestamp,rating int,comment text);""")
    if not c.execute("select count(*) from treks").fetchone()[0]:
        for k, t in seed.items():
            c.execute("insert into treks values(?,?,?,?,?,?,?,?,?,?)", (k, t["name"], t["level"], t["region"], t["per_day"], t["permits"], max(a for _, a in t["stops"]), t["site"], f"/photos/{k}.jpg", t["blurb"]))
            c.executemany("insert into stops values(?,?,?,?)", [(k, i, n, a) for i, (n, a) in enumerate(t["stops"], 1)])
    c.commit(); c.close()
def load():
    c = conn(); out = {}
    for r in c.execute("select * from treks"):
        d = dict(r); d["stops"] = [(s["place"], s["altitude"]) for s in c.execute("select * from stops where trek_id=? order by day", (r["id"],))]; out[r["id"]] = d
    c.close(); return out
def log(table, **kw):
    c = conn(); cur = c.execute(f"insert into {table}({','.join(kw)}) values({','.join('?'*len(kw))})", [json.dumps(v) if isinstance(v, (list, dict)) else v for v in kw.values()]); c.commit(); i = cur.lastrowid; c.close(); return i
def one(table, id):
    c = conn(); r = c.execute(f"select * from {table} where id=?", (id,)).fetchone(); c.close(); return dict(r) if r else None
def recent(n=20):
    c = conn(); r = [dict(x) for x in c.execute("select ts,lang,question,answer from chat_log order by id desc limit ?", (n,))]; c.close(); return r
