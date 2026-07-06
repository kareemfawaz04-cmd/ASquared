import os

MAX_FILE_SIZE = 10 * 1024 * 1024

def security_checks(file_path):
    
    if not os.path.exists(file_path):
        raise ValueError("File Does Not Exist")

    if not file_path.endswith(".pdf") and not file_path.endswith(".docx"):
        raise ValueError("Must be PDF OR DOCX")
    
    if os.path.getsize(file_path) > MAX_FILE_SIZE:
        raise ValueError("file is to big. Must be under 10 MB")

    return file_path

