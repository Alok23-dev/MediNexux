"""Clinical Document Extraction & Text Cleaning Service (.txt, .csv, .pdf).

Extracts text in-memory without unnecessarily persisting raw clinical documents
to disk, validates extensions/MIME types/size/PDF integrity, and cleans text
prior to BioBERT preprocessing.
"""

from __future__ import annotations

import csv
import io
import re
from dataclasses import dataclass
from pathlib import Path

from pypdf import PdfReader
from pypdf.errors import PdfReadError

ALLOWED_EXTENSIONS = {".txt", ".md", ".csv", ".json", ".pdf"}

ALLOWED_MIME_TYPES: dict[str, set[str]] = {
    ".txt": {"text/plain", "application/octet-stream", ""},
    ".md": {"text/markdown", "text/plain", "application/octet-stream", ""},
    ".csv": {"text/csv", "application/csv", "application/vnd.ms-excel", "text/plain", "application/octet-stream", ""},
    ".json": {"application/json", "text/plain", "application/octet-stream", ""},
    ".pdf": {"application/pdf", "application/x-pdf", "application/octet-stream", ""},
}

MAX_PDF_PAGES = 50
MAX_EXTRACTED_CHARS = 20000


@dataclass
class ExtractedDocument:
    """Result of validating and extracting text from an uploaded medical file."""

    filename: str
    file_type: str
    page_count: int | None
    char_count: int
    extracted_text: str


class DocumentExtractionError(ValueError):
    """Raised when an uploaded file fails validation or text extraction."""


def clean_clinical_text(raw_text: str, max_chars: int = MAX_EXTRACTED_CHARS) -> str:
    """Normalize line endings, strip control artifacts, and collapse excessive whitespace."""
    if not raw_text:
        return ""
    # Remove null bytes and non-printable control characters except newline/tab
    cleaned = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]", " ", raw_text)
    cleaned = cleaned.replace("\r\n", "\n").replace("\r", "\n")
    # Collapse repeated spaces/tabs on each line
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in cleaned.split("\n")]
    # Collapse 3+ consecutive blank lines into max 1 blank line
    normalized_lines: list[str] = []
    blank_run = 0
    for line in lines:
        if not line:
            blank_run += 1
            if blank_run <= 1:
                normalized_lines.append("")
        else:
            blank_run = 0
            normalized_lines.append(line)
    result = "\n".join(normalized_lines).strip()
    if len(result) > max_chars:
        result = result[:max_chars].rstrip() + "\n...[truncated for safe processing]"
    return result


def _extract_pdf_text(raw_bytes: bytes) -> tuple[str, int]:
    """Extract and combine text across all pages of a PDF file in memory."""
    if not raw_bytes.lstrip().startswith(b"%PDF"):
        raise DocumentExtractionError("Invalid PDF header. The file may be corrupted or not a genuine PDF.")

    try:
        reader = PdfReader(io.BytesIO(raw_bytes))
    except PdfReadError as exc:
        raise DocumentExtractionError("Corrupted or unreadable PDF file.") from exc
    except Exception as exc:
        raise DocumentExtractionError(f"Failed to parse PDF document: {exc}") from exc

    if reader.is_encrypted:
        raise DocumentExtractionError(
            "Password-protected or encrypted PDF files cannot be processed. Please unlock the PDF and upload again."
        )

    total_pages = len(reader.pages)
    if total_pages == 0:
        raise DocumentExtractionError("The uploaded PDF contains zero pages.")

    pages_to_read = min(total_pages, MAX_PDF_PAGES)
    page_texts: list[str] = []
    for idx in range(pages_to_read):
        try:
            txt = reader.pages[idx].extract_text() or ""
        except Exception:
            txt = ""
        txt = txt.strip()
        if txt:
            page_texts.append(txt)

    combined = clean_clinical_text("\n\n".join(page_texts))
    if not combined:
        raise DocumentExtractionError(
            "No extractable text found in this PDF (it may be an empty or scanned image-only PDF)."
        )
    return combined, total_pages


def _extract_csv_text(raw_bytes: bytes) -> str:
    """Parse structured CSV clinical records into readable key-value lines."""
    decoded = raw_bytes.decode("utf-8", errors="replace").strip()
    if not decoded:
        raise DocumentExtractionError("The uploaded CSV file is empty.")

    try:
        reader = csv.DictReader(io.StringIO(decoded))
        if reader.fieldnames:
            formatted_rows: list[str] = []
            for row_idx, row in enumerate(reader, start=1):
                pairs = [f"{k.strip()}: {v.strip()}" for k, v in row.items() if k and v and v.strip()]
                if pairs:
                    formatted_rows.append(f"Record {row_idx} — " + ", ".join(pairs))
                if row_idx >= 50:
                    break
            if formatted_rows:
                return clean_clinical_text("\n".join(formatted_rows))
    except Exception:
        pass

    return clean_clinical_text(decoded)


def extract_document_text(
    *,
    filename: str,
    content_type: str | None,
    raw_bytes: bytes,
    max_size_mb: int = 5,
) -> ExtractedDocument:
    """Validate file type/size/MIME and extract cleaned clinical text in memory."""
    safe_filename = Path(filename or "uploaded_report").name
    suffix = Path(safe_filename).suffix.lower()

    if suffix not in ALLOWED_EXTENSIONS:
        raise DocumentExtractionError(
            f"Unsupported file extension '{suffix}'. Allowed formats: TXT, CSV, PDF (plus MD/JSON)."
        )

    normalized_mime = (content_type or "").split(";")[0].strip().lower()
    if normalized_mime and normalized_mime not in ALLOWED_MIME_TYPES[suffix]:
        raise DocumentExtractionError(
            f"Invalid MIME type '{normalized_mime}' for '{suffix}' file."
        )

    if not raw_bytes:
        raise DocumentExtractionError("Uploaded file is empty.")

    max_bytes = max_size_mb * 1024 * 1024
    if len(raw_bytes) > max_bytes:
        raise DocumentExtractionError(
            f"File exceeds the {max_size_mb} MB size limit."
        )

    page_count: int | None = None
    if suffix == ".pdf":
        extracted, page_count = _extract_pdf_text(raw_bytes)
    elif suffix == ".csv":
        extracted = _extract_csv_text(raw_bytes)
    else:
        decoded = raw_bytes.decode("utf-8", errors="replace")
        extracted = clean_clinical_text(decoded)
        if not extracted:
            raise DocumentExtractionError("The uploaded text file contains no readable text.")

    return ExtractedDocument(
        filename=safe_filename,
        file_type=suffix.lstrip("."),
        page_count=page_count,
        char_count=len(extracted),
        extracted_text=extracted,
    )
