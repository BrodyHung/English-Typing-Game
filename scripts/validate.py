"""Validate only the shipped exercise library. No game or custom input is read."""
import ast
import json
import subprocess
from contextlib import redirect_stdout
from io import StringIO

source = """import {snippets} from './src/data/python/index.ts';
console.log(JSON.stringify(snippets))"""
raw = subprocess.check_output(["node", "--experimental-strip-types", "--input-type=module", "-e", source])
snippets = json.loads(raw)
for item in snippets:
    ast.parse(item["code"], filename=item["id"])
print(f"Parsed {len(snippets)} bundled examples")
try:
    import numpy
except ImportError:
    print("Install NumPy to also check the expected output of the array exercises.")
    numpy = None
checked = 0
for item in snippets:
    if numpy is None and "import numpy" in item["code"]:
        continue
    result = StringIO()
    with redirect_stdout(result):
        exec(compile(item["code"], item["id"], "exec"), {})
    assert result.getvalue().rstrip("\n") == item["output"], item["id"]
    checked += 1
print(f"Verified {checked} expected outputs")
