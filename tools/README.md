# Importing Form 4 quizzes

Use original papers or PDFs you have permission to publish. Keep your input PDFs and review files outside the public site. The review files contain page text and may contain personal data from form fields.

## Extract

Run from the project root in PowerShell with Python 3.10 or newer.

```powershell
python -m pip install "PyMuPDF>=1.24"
python tools/pdf_quiz.py extract "$HOME/Papers" "$HOME/ExamReview"
```

The input can be one PDF or a directory tree. Each file produces a JSON draft with page text, detected tables, form fields, warnings and possible multiple-choice questions. Existing drafts are protected against overwrites. For image-only scans, install Tesseract and the necessary language data, set TESSDATA_PREFIX to its tessdata folder and use a fresh output folder with `--ocr som+eng`. OCR reads text only. Scanned tables and formulas need manual checking.

## Review

Compare the draft with each PDF. Check numbers, units, diagrams and page breaks. The parser expects numbered questions and two to six choices marked A) or A. through F. It can miss questions or include headers and footers. Edit or add questions by hand when needed. Rewrite prompts that rely on missing images or tables so they are self-contained. Use a verified answer key. The importer never guesses answers.

Set a unique title and mark individual questions approved only after checking the choices, answer letter and explanation. Set cleared_for_publication to true for material you can publish. Example of a complete reviewed file

```json
{
  "title": "Physics revision",
  "cleared_for_publication": true,
  "questions": [{
    "number": "1",
    "prompt": "Which unit measures force?",
    "choices": ["Newton", "Watt", "Volt"],
    "labels": ["A", "B", "C"],
    "answer": "A",
    "explanation": "The newton is the SI unit of force.",
    "approved": true
  }]
}
```

## Build and preview

```powershell
python tools/pdf_quiz.py build "$HOME/ExamReview"
```

This rebuilds quiz-bank.js from all cleared drafts in that folder. Keep all desired subject drafts together. To retain the four bundled Form 4 tests, include their reviewed JSON files from tools/examples. The original eight-question mixed quiz lives separately in exams.js.

Open resources.html and choose each test. Verify the score and explanations before deploying. Only reviewed quiz data goes into the bank. Raw pages, fields, PDFs and file paths stay out. The static quiz delivers answers to the browser, so use it for practice only.

## Somali Form 4 coverage

The four practice sets each contain 40 original questions spanning the Somali Form 4 textbook units. The mixed set adds two questions per subject. These are practice samples, with no claim of official exam weighting or endorsement.

- [Mathematics textbook contents](https://sheerxirfad.com/library/mathematics-secondary-form-four-student-book) (7 units)
- [Chemistry unit outline](https://sheerxirfad.com/exam-prep/form-4-chemistry) (8 units)
- [Biology unit outline](https://sheerxirfad.com/exam-prep/form-4-biology) (7 units)
- [Physics unit outline](https://sheerxirfad.com/exam-prep/form-4-physics) (11 units)

## Yearly practice editions

Run `python tools/editions.py` from the project root to rebuild practice-years.js. The generator checks question counts, answer options and repeated prompts. A fixed seed keeps the editions reproducible. Each subject has a set of 40 tasks per year from 2015 through 2025, with numerical variants and terminology exercises. These dates label practice sets built using the same unit outlines listed above. They do not represent historical curricula or published exams.

The 2026 sets are built separately from tools/examples. The picker groups available years by subject. The quiz shuffles copies of the questions and choices on every attempt.
