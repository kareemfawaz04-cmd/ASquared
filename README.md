# ASquared

ASquared is a legal-document translation prototype for PDF and DOCX files. It extracts document text, detects the source language, and translates the content while prompting the model to preserve legal meaning, terminology, tone, and clause structure.

## What it does

- Accepts PDF and DOCX uploads through a browser interface
- Enforces supported file types and a 10 MB size limit
- Extracts text with `pypdf` and `python-docx`
- Detects the source language through the OpenAI Responses API
- Translates into a selected target language with legal-context instructions
- Returns translated text through a FastAPI endpoint
- Supports copying or downloading the result from the frontend

## Architecture

```text
Browser frontend
      |
      | POST /translate
      v
FastAPI application
      |
      v
File validation -> Text extraction -> Language detection -> Translation
```

| Area | Technology |
|---|---|
| API | Python, FastAPI |
| Document processing | pypdf, python-docx |
| Translation | OpenAI Responses API |
| Frontend | HTML, CSS, JavaScript |

## Project structure

```text
ASquared/
├── backend/
│   ├── app.py          # FastAPI application and upload endpoint
│   ├── pipeline.py     # Translation workflow orchestration
│   ├── reader.py       # PDF and DOCX text extraction
│   ├── translator.py   # Language detection and translation
│   └── Security.py     # File validation
└── FrontEnd/
    ├── index.html
    ├── style.css
    └── script.js
```

## Local setup

1. Create and activate a Python virtual environment.
2. Install the backend dependencies:

```bash
pip install fastapi uvicorn python-multipart pypdf python-docx openai
```

3. Set an OpenAI API key in your environment:

```bash
export OPENAI_API_KEY="your-key"
```

4. From the `backend` directory, create the temporary upload folder and start the API:

```bash
mkdir -p temp
uvicorn app:app --reload
```

5. Open `FrontEnd/index.html` in a browser.

The frontend expects the API at `http://127.0.0.1:8000` or `http://localhost:8000`.

## API

### `GET /`

Returns a health message confirming that the backend is running.

### `POST /translate`

Multipart form fields:

- `file`: a PDF or DOCX file under 10 MB
- `target_language`: the requested output language

Example response:

```json
{
  "translation": "Translated document text"
}
```

## Current scope

This repository is a prototype. It extracts and translates text, but it does not yet reproduce the original document layout in an exported PDF or DOCX file. Legal translations should be reviewed by a qualified professional before use.
