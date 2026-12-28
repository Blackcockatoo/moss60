"""Validate exported certificates and bind them to the corpus and exact positions."""
import json
import os
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def load(path):
    return json.loads((ROOT / path).read_text())


def gp_literal(node):
    if isinstance(node, list):
        return "[" + ",".join(map(gp_literal,node)) + "]"
    if not isinstance(node,str) or not re.fullmatch(r"-?(0|[1-9][0-9]*)",node):
        raise ValueError("invalid decimal certificate field")
    return node


def main():
    dataset = load("datasets/canonical.json")
    certificates = load("certificates/prime-windows.json")
    pair = load("certificates/moss-prime-pair.json")
    referenced = set()
    for strand, windows in dataset["windows"].items():
        digits = dataset["strands"][strand]["digits"]
        seen = set()
        for start, direction, width, n in windows:
            if not (0 <= start < 60 and direction in (-1,1) and 2 <= width <= 60):
                raise ValueError("invalid locus, direction or width")
            address = (start,direction,width)
            if address in seen:
                raise ValueError("duplicate address")
            seen.add(address)
            reading = "".join(digits[(start+direction*i)%60] for i in range(width))
            if reading != n or reading[0] == "0":
                raise ValueError("reading differs from indexed digits")
            referenced.add(n)
    if referenced != certificates.keys():
        raise ValueError("certificate coverage differs from window corpus")
    for name,n in dataset["claims"].items():
        if pair[name] != {"n":n, "certificate":certificates[n]}:
            raise ValueError("standalone pair certificate differs from corpus")
    expressions = []
    for n, cert in certificates.items():
        subject = cert if isinstance(cert,str) else cert[0][0]
        if subject != n:
            raise ValueError("certificate attached to the wrong subject")
        expressions.append(f"print(primecertisvalid({gp_literal(cert)}));")
    gp = subprocess.run([os.environ.get("GP","gp"),"-fq","-s","128M"],
                        input="\n".join(expressions)+"\n",text=True,
                        capture_output=True,check=True,timeout=180)
    if gp.stderr.strip() or gp.stdout.splitlines() != ["1"]*len(certificates):
        raise ValueError(f"certificate validation failed\n{gp.stderr}")
    print(f"Verified {len(certificates)} primality certificates and all indexed hits")


if __name__ == "__main__":
    main()
