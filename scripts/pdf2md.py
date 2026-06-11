"""Lore engine fallback converter: PDF/EPUB -> Markdown via PyMuPDF4LLM.

Lightweight middle tier between MinerU (best, heavy) and pdftotext
(worst, flattened). Preserves reading order and paragraph structure,
which the corpus chunker needs for its citation locators.

Usage: .venv-lore/bin/python scripts/pdf2md.py <input> <output.md>
"""

import sys

import pymupdf4llm


def main() -> int:
    if len(sys.argv) != 3:
        print(__doc__, file=sys.stderr)
        return 2
    src, dst = sys.argv[1], sys.argv[2]
    md = pymupdf4llm.to_markdown(src)
    with open(dst, "w", encoding="utf-8") as f:
        f.write(md)
    print(f"wrote {dst} ({len(md)} chars)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
