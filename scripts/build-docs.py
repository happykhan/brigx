"""Build the Zensical manual for Vite, keeping BRIGX's existing script policy."""
import hashlib
import re
import subprocess
import sys
import venv
from pathlib import Path

root = Path(__file__).resolve().parents[1]
env = root / ".venv-docs"
python = env / ("Scripts/python.exe" if sys.platform == "win32" else "bin/python")
requirements = root / "docs/requirements.txt"
stamp = env / ".requirements"
if not python.exists():
    venv.create(env, with_pip=True)
    stamp.unlink(missing_ok=True)
if not stamp.exists() or stamp.read_bytes() != requirements.read_bytes():
    subprocess.run([python, "-m", "pip", "install", "-r", requirements], check=True)
    stamp.write_bytes(requirements.read_bytes())

subprocess.run([python, "-m", "zensical", "build", "--strict", "--clean"], cwd=root, check=True)

# The app allows only same-origin script files. Keep the three synchronous
# theme initialisers in document order without permitting inline execution.
output = root / "public/docs"


def external_script(match):
    code = match.group(1).encode()
    name = "init-" + hashlib.sha256(code).hexdigest()[:16] + ".js"
    (output / "assets" / name).write_bytes(code)
    return f'<script src="/docs/assets/{name}"></script>'


for page in output.rglob("*.html"):
    html = re.sub(r"<script>(.*?)</script>", external_script, page.read_text(encoding="utf-8"), flags=re.S)
    page.write_text(html, encoding="utf-8")
