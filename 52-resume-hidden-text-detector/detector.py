"""Flag PDF text that is almost white or smaller than 2 pt. A flag means "human review", not "reject".

Usage: python detector.py resume.pdf [more.pdf ...]
"""
import sys

import pdfplumber

MIN_SIZE = 2
NEAR_WHITE = 0.95  # 1.0 is pure white


def near_white(color):
    """PDF colours come as gray (1 value), RGB (3) or CMYK (4)."""
    if color is None:
        return False
    if isinstance(color, (int, float)):
        color = (color,)
    if not all(isinstance(c, (int, float)) for c in color):
        return False
    if len(color) in (1, 3):
        return min(color) >= NEAR_WHITE
    if len(color) == 4:
        return max(color) <= 1 - NEAR_WHITE
    return False


def reasons(char):
    found = []
    if near_white(char["non_stroking_color"]):
        found.append("almost white")
    if char["size"] < MIN_SIZE:
        found.append(f"size below {MIN_SIZE}")
    return " + ".join(found)


def find_hidden(path):
    """Return a list of (page number, reason, text)."""
    hits = []
    with pdfplumber.open(path) as pdf:
        for number, page in enumerate(pdf.pages, 1):
            last = ""
            for char in page.chars:
                why = reasons(char)
                if why and why == last:
                    hits[-1][2] += char["text"]
                elif why:
                    hits.append([number, why, char["text"]])
                last = why
    return [(n, why, text.strip()) for n, why, text in hits if text.strip()]


def main(paths):
    if not paths:
        print(__doc__)
        return 2
    code = 0
    for path in paths:
        try:
            hits = find_hidden(path)
        except Exception as error:
            print(f"ERROR {path}: {error or type(error).__name__}")
            code = 2
            continue
        print(f"{'FLAG ' if hits else 'OK   '} {path}")
        for number, why, text in hits:
            print(f"      page {number} | {why} | {text[:120]}")
        if hits:
            code = max(code, 1)
    return code


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
