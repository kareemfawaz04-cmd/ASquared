from pypdf import PdfReader
from docx import Document

def text_reader(file_path):

    text = ""

    if not file_path.endswith(".pdf") and not file_path.endswith(".docx"):
        raise ValueError("Must be PDF OR DOCX")

    if file_path.endswith(".pdf"):
        read = PdfReader(file_path)
        for page in read.pages:
            page_extracted = page.extract_text()
            text += page_extracted
    
    if file_path.endswith(".docx"):
        read = Document(file_path)
        for paragraph in read.paragraphs:
            paragraph_text = paragraph.text
            text += paragraph_text
    
    return text
