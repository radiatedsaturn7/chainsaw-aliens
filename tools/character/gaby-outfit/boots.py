import runpy,sys
from pathlib import Path
sys.argv=[sys.argv[0],"0.435"]
runpy.run_path(str(Path(__file__).resolve().parents[1]/"rounded-boots.py"),run_name="__main__")
