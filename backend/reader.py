from pypdf import PdfReader
from docx import Document
# general code
# file_path = input("Upload Document Here: ")
file_path = "Deed_of_Confidentiality.pdf"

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
