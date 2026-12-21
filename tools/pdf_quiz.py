"""Extract local PDFs into private review files, then build the site's quiz bank."""
import argparse
import json
import re
from pathlib import Path

QUESTION = re.compile(r"(?im)^\s*(?:Q(?:uestion)?\s*)?(\d{1,3})[.)\s:]+(?=\S)")
OPTION = re.compile(r"(?m)(?:^|[ \t]+)\(?([A-F])[.)]\s+")


def candidates(text):
    starts = list(QUESTION.finditer(text))
    for i, start in enumerate(starts):
        stop = starts[i+1].start() if i+1 < len(starts) else len(text)
        body = text[start.end():stop]
        parts = OPTION.split(body)
        if len(parts) < 5:
            continue
        yield dict(number=start[1], prompt=parts[0].strip(),
                   choices=[s.strip() for s in parts[2::2]],
                   labels=parts[1::2], answer="", explanation="", approved=False)


def table_rows(table):
    rows = table.extract()
    # Some detectors split the two edges of one thick rule into a tiny column.
    keep = [i for i, box in enumerate(table.rows[0].cells)
            if not box or box[2] - box[0] > 3 or any(row[i] for row in rows)]
    return [[row[i] for i in keep] for row in rows]


def extract(args):
    import pymupdf
    files = [args.source] if args.source.is_file() else sorted(
        p for p in args.source.rglob('*') if p.suffix.lower() == '.pdf')
    if not files:
        raise SystemExit("No PDFs found")
    failed = []
    for path in files:
        try:
            out = args.output / (path.name if args.source.is_file() else path.relative_to(args.source))
            out = out.with_suffix('.json')
            out.parent.mkdir(parents=True, exist_ok=True)
            if out.exists():
                raise FileExistsError(f"Review exists. Use another folder for a fresh extraction: {out}")
            pages = []
            with pymupdf.open(path) as pdf:
                if pdf.needs_pass:
                    raise ValueError("Password required")
                for page in pdf:
                    text = page.get_text(sort=True)
                    notes = []
                    if args.ocr:
                        tp = page.get_textpage_ocr(language=args.ocr, dpi=300, full=True)
                        text = page.get_text(textpage=tp, sort=True)
                        notes.append("OCR text. Verify formulas and reading order.")
                    if len(text.strip()) < 25 or (page.get_images() and len(text.strip()) < 150):
                        notes.append("Possible scan or diagram. Check the page and consider OCR.")
                    tables = []
                    try:
                        tables = [table_rows(table) for table in page.find_tables().tables]
                    except Exception as err:
                        notes.append(f"Table detection failed: {err}")
                    fields = [dict(name=w.field_name, value=w.field_value) for w in page.widgets()]
                    pages.append(dict(page=page.number+1, text=text, tables=tables,
                                      fields=fields, notes=notes))
            draft = dict(title=path.stem, cleared_for_publication=False, pages=pages,
                         questions=list(candidates("\n".join(p["text"] for p in pages))))
            out.write_text(json.dumps(draft, ensure_ascii=False, indent=2), encoding="utf8")
            print(out, len(pages), 'pages,', len(draft['questions']), 'candidates,',
                  sum(bool(p['notes']) for p in pages), 'pages flagged')
        except Exception as err:
            failed.append(f"{path}: {err}")
    if failed:
        raise SystemExit("\n".join(failed))


def clean(value):
    if not isinstance(value, str) or not value.strip():
        raise ValueError("Expected nonempty text")
    if re.search(r'https?://|www\.', value, re.I):
        raise ValueError("Remove links from quiz content")
    return value.strip()


def build(args):
    tests = []
    for path in sorted(args.source.rglob("*.json")):
        doc = json.loads(path.read_text(encoding="utf-8-sig"))
        if doc.get("cleared_for_publication") is not True:
            continue
        title = clean(doc["title"])
        items = []
        for q in doc["questions"]:
            if q.get("approved") is not True:
                continue
            choices = [clean(v) for v in q["choices"]]
            labels = list("ABCDEF"[:len(choices)])
            if (not 2 <= len(choices) <= 6 or len(set(choices)) != len(choices)
                    or q.get("labels", labels) != labels or q["answer"] not in labels):
                raise ValueError(f"Check choices and answer in {path}, question {q.get('number')}")
            items.append([title, clean(q["prompt"]), choices, labels.index(q["answer"]),
                          clean(q["explanation"])])
        if not items or any(t["title"] == title for t in tests):
            raise ValueError(f"Missing approved questions or duplicate title in {path}")
        tests.append(dict(title=title, items=items))
    if not tests:
        raise SystemExit("No cleared tests. Existing bank unchanged.")
    target = Path(__file__).resolve().parent.parent / "quiz-bank.js"
    target.write_text("window.quizBank = " + json.dumps(tests, ensure_ascii=False, indent=2)
                      + "\n", encoding="utf8")
    print(target, len(tests), "tests")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(required=True)
    scan = commands.add_parser("extract")
    scan.add_argument("source", type=Path)
    scan.add_argument("output", type=Path)
    scan.add_argument("--ocr", metavar="LANG", help="Tesseract language, e.g. eng or som+eng")
    scan.set_defaults(run=extract)
    publish = commands.add_parser("build")
    publish.add_argument("source", type=Path)
    publish.set_defaults(run=build)
    args = parser.parse_args()
    args.run(args)
