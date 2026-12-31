"""SQLite storage. On Vercel only /tmp is writable and it is wiped between instances, so treat it as scratch there.
Feedback is the one thing worth keeping online: when DATABASE_URL is set (Neon does this) it goes to Postgres instead."""
import json
import os
import sqlite3

HOSTED = bool(os.getenv("VERCEL"))
PATH = os.getenv("TREKSAFE_DB") or ("/tmp/treksafe.db" if HOSTED else os.path.join(os.path.dirname(os.path.abspath(__file__)), "treksafe.db"))
SCHEMA = """
create table if not exists treks(id text primary key,name text,level text,region text,per_day int,permits int,max_alt int,site text,photo text,blurb text);
create table if not exists stops(trek_id text,day int,place text,altitude int);
create table if not exists chat_log(id integer primary key,ts text default current_timestamp,lang text,question text,answer text,sources text);
create table if not exists plans(id integer primary key,ts text default current_timestamp,trek_id text,data text);
create table if not exists feedback(id integer primary key,ts text default current_timestamp,rating int,comment text);
"""


def conn():
    c = sqlite3.connect(PATH)
    c.row_factory = sqlite3.Row
    return c


def init(treks):
    """Create the tables and refresh the trek facts from data/treks.json, so an edit there always shows up."""
    c = conn()
    c.executescript(SCHEMA)
    c.execute("delete from stops")
    for k, t in treks.items():
        c.execute("insert or replace into treks values(?,?,?,?,?,?,?,?,?,?)", (k, t["name"], t["level"], t["region"], t["per_day"], t["permits"],
                  max(a for _, a in t["stops"]), t["site"], f"/photos/{k}.jpg", t["blurb"]))
        c.executemany("insert into stops values(?,?,?,?)", [(k, i, n, a) for i, (n, a) in enumerate(t["stops"] + t["back"], 1)])
    c.commit()
    c.close()


def log(table, **kw):
    """Insert one row. Table and column names come from this codebase, never from a request."""
    c = conn()
    values = [json.dumps(v, ensure_ascii=False) if isinstance(v, (list, dict)) else v for v in kw.values()]
    cur = c.execute(f"insert into {table}({','.join(kw)}) values({','.join('?' * len(kw))})", values)
    c.commit()
    c.close()
    return cur.lastrowid


def online():
    """The hosted Postgres address, if one is connected. Read each time, so tests and new settings apply."""
    return os.getenv("DATABASE_URL", "")


def save_feedback(rating, comment):
    """Returns the row id. Raises if the online database does not answer, so a visitor is never thanked for a lost rating."""
    if not online(): return log("feedback", rating=rating, comment=comment)
    import psycopg  # only the hosted version installs and needs it
    # Neon's pooled address does not keep prepared statements. Postgres text cannot hold a NUL character.
    with psycopg.connect(online(), connect_timeout=10, prepare_threshold=None, client_encoding="utf8") as c:
        c.execute("create table if not exists feedback(id bigint generated always as identity primary key, ts timestamptz not null default now(), rating int not null, comment text not null)")
        return c.execute("insert into feedback(rating, comment) values(%s, %s) returning id", (rating, comment.replace("\0", ""))).fetchone()[0]


def recent(n=20):
    c = conn()
    rows = [dict(r) for r in c.execute("select ts,lang,question,answer from chat_log order by id desc limit ?", (n,))]
    c.close()
    return rows
