"""Run FaciliTrack's local Django development server."""

import os
from pathlib import Path
import subprocess
import sys


def main():
    project = Path(__file__).resolve().parent
    venv_python = project / ".venv" / (
        "Scripts/python.exe" if os.name == "nt" else "bin/python"
    )
    python = venv_python if venv_python.is_file() else sys.executable
    env = {**os.environ, "DEBUG": "True"}
    try:
        return subprocess.call(
            [str(python), "manage.py", "runserver", "127.0.0.1:8000"],
            cwd=project,
            env=env,
        )
    except KeyboardInterrupt:
        return 130


if __name__ == "__main__":
    sys.exit(main())
