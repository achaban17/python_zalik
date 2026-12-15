/* Python-виконавець у Web Worker: Pyodide + sqlite3 поверх sql.js */
let py = null, SQL = null; const DBS = {}; let nid = 1;
const BASE = new URL('./', self.location.href).href;
const SHIM = String.raw`
import json, js, sys, types
class Error(Exception): pass
class DatabaseError(Error): pass
class OperationalError(DatabaseError): pass
class IntegrityError(DatabaseError): pass
class ProgrammingError(DatabaseError): pass
PARSE_DECLTYPES = 1
sqlite_version = "3.x (sql.js)"
def _norm(p):
    if isinstance(p, dict): return {(k if k[:1] in ":@$" else ":" + k): v for k, v in p.items()}
    return list(p)
def _call(fn, *a):
    try: return fn(*a)
    except Exception as e:
        msg = str(e).split("Error: ", 1)[-1]
        if "constraint" in msg.lower() or "UNIQUE" in msg: raise IntegrityError(msg)
        raise OperationalError(msg)
def _dml(sql): return sql.lstrip()[:7].upper() in ("INSERT ", "UPDATE ", "DELETE ", "REPLACE")
class Cursor:
    def __init__(s, con):
        s.connection = con; s._rows = []; s._i = 0; s.rowcount = -1; s.lastrowid = None; s.description = None; s.arraysize = 1
    def execute(s, sql, params=()):
        c = s.connection
        if _dml(sql) and not c._tx:
            _call(js._sqlRun, c._id, "BEGIN", "[]"); c._tx = True
        r = json.loads(_call(js._sqlRun, c._id, sql, json.dumps(_norm(params))))
        s._rows = [tuple(x) for x in r["rows"]]; s._i = 0
        s.description = tuple((n, None, None, None, None, None, None) for n in r["cols"]) if r["cols"] else None
        if _dml(sql): s.rowcount = r["changes"]; s.lastrowid = r["last"]
        else: s.rowcount = -1
        return s
    def executemany(s, sql, seq):
        t = 0
        for p in seq: s.execute(sql, p); t += max(s.rowcount, 0)
        s.rowcount = t; return s
    def executescript(s, script):
        s.connection.commit(); _call(js._sqlScript, s.connection._id, script); return s
    def fetchone(s):
        if s._i >= len(s._rows): return None
        s._i += 1; return s._rows[s._i - 1]
    def fetchmany(s, n=None):
        n = n or s.arraysize; r = s._rows[s._i:s._i + n]; s._i += len(r); return r
    def fetchall(s):
        r = s._rows[s._i:]; s._i = len(s._rows); return r
    def __iter__(s): return iter(s.fetchall())
    def close(s): pass
class Connection:
    def __init__(s, database=":memory:"):
        s._id = js._sqlOpen(); s._tx = False; s.row_factory = None; s.closed = False
    def cursor(s): return Cursor(s)
    def execute(s, sql, params=()): return Cursor(s).execute(sql, params)
    def executemany(s, sql, seq): return Cursor(s).executemany(sql, seq)
    def executescript(s, sc): return Cursor(s).executescript(sc)
    def commit(s):
        if s._tx: _call(js._sqlRun, s._id, "COMMIT", "[]"); s._tx = False
    def rollback(s):
        if s._tx: _call(js._sqlRun, s._id, "ROLLBACK", "[]"); s._tx = False
    def close(s):
        if not s.closed: js._sqlClose(s._id); s.closed = True
    def __enter__(s): return s
    def __exit__(s, t, v, tb):
        if t is None: s.commit()
        else: s.rollback()
        return False
def connect(database=":memory:", *a, **k): return Connection(database)
`;
const HARNESS = String.raw`
import io, json, traceback, contextlib, sys, types
m = types.ModuleType("sqlite3"); exec(_SHIM, m.__dict__); sys.modules["sqlite3"] = m
def __stdin_blocked(*a, **k): raise RuntimeError("input() у цьому середовищі недоступний — використовуйте параметри функції")
def __run(code, calls, exp, limit):
    import builtins
    builtins.input = __stdin_blocked
    out = io.StringIO(); ns = {"__name__": "__main__"}; err = None
    with contextlib.redirect_stdout(out):
        try: exec(compile(code, "<програма>", "exec"), ns)
        except BaseException as e: err = "".join(traceback.format_exception_only(type(e), e)).strip()
        res = []
        for c, x in zip(calls, exp):
            if err is not None: res.append({"ok": False, "got": "—"}); continue
            try:
                g = repr(eval(c, ns)); res.append({"ok": g == x, "got": g})
            except BaseException as e:
                res.append({"ok": False, "got": "Помилка: " + "".join(traceback.format_exception_only(type(e), e)).strip()})
    o = out.getvalue()
    return json.dumps({"out": o[:4000], "err": err, "res": res}, ensure_ascii=False)
`;
async function init() {
  importScripts(BASE + 'pyo/pyodide.js');
  importScripts(BASE + 'lib/sql-wasm.js');
  SQL = await initSqlJs({ locateFile: f => BASE + 'lib/' + f });
  const of = self.fetch.bind(self);
  self.fetch = async (u, o) => {
    const s = (u && u.url) || String(u);
    if (s.endsWith('python_stdlib.zip')) {
      const t = await (await of(BASE + 'pyo/stdlib.b64.txt')).text();
      const bin = Uint8Array.from(atob(t), c => c.charCodeAt(0));
      return new Response(bin, { headers: { 'Content-Type': 'application/zip' } });
    }
    return of(u, o);
  };
  py = await loadPyodide({ indexURL: BASE + 'pyo/' });
  self._sqlOpen = () => { const id = nid++; DBS[id] = new SQL.Database(); return id; };
  self._sqlClose = id => { try { DBS[id].close(); } catch (e) {} delete DBS[id]; };
  self._sqlScript = (id, s) => { DBS[id].exec(s); };
  self._sqlRun = (id, sql, pj) => {
    const db = DBS[id], p = JSON.parse(pj), st = db.prepare(sql);
    try {
      if (Array.isArray(p) ? p.length : Object.keys(p).length) st.bind(p);
      const cols = st.getColumnNames(), rows = [];
      while (st.step()) rows.push(st.get());
      const changes = db.getRowsModified();
      const last = db.exec('select last_insert_rowid()')[0].values[0][0];
      return JSON.stringify({ cols, rows, changes, last });
    } finally { st.free(); }
  };
  py.globals.set('_SHIM', SHIM);
  py.runPython(HARNESS);
}
self.onmessage = async e => {
  const m = e.data;
  try {
    if (m.t === 'init') { await init(); postMessage({ t: 'ready' }); }
    else if (m.t === 'run') {
      const f = py.globals.get('__run');
      const r = f(m.code, py.toPy(m.calls || []), py.toPy(m.exp || []), 0);
      f.destroy();
      postMessage({ t: 'result', id: m.id, data: JSON.parse(r) });
    }
  } catch (err) {
    postMessage({ t: m.t === 'init' ? 'fail' : 'result', id: m.id, err: String(err) });
  }
};
