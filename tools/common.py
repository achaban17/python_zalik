import textwrap, os, tempfile, subprocess, sys
def dd(s): return textwrap.dedent(s).strip('\n')
def run(code, timeout=6):
    td = tempfile.mkdtemp()
    p = subprocess.run([sys.executable, '-I', '-c', code], cwd=td, capture_output=True, text=True, timeout=timeout, encoding='utf-8')
    if p.returncode: raise RuntimeError(p.stderr.strip().split('\n')[-1])
    return p.stdout.rstrip(), None
