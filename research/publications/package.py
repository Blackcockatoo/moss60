"""Build a reproducible Zenodo-ready archive from the verified repository inputs."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[2]
RESEARCH = ROOT / "research"
ALLOWED = {".md",".json",".py",".lean",".tex",".pdf"}
TARGET = RESEARCH / "publications" / "MOSS60_Zenodo_Package.zip"


def main():
    sources = sorted(p for p in RESEARCH.rglob("*") if p.is_file() and p.suffix in ALLOWED)
    sources += [ROOT/"CITATION.cff", ROOT/"src/moss/strands.ts", RESEARCH/"datasets/SHA256SUMS"]
    with ZipFile(TARGET,"w") as archive:
        for path in sources:
            info = ZipInfo((Path("MOSS60_Project_Axiom")/path.relative_to(ROOT)).as_posix(),
                           date_time=(2026,12,4,0,0,0))
            info.external_attr = 0o644 << 16
            archive.writestr(info,path.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)


if __name__ == "__main__":
    main()
