from fastapi import FastAPI, UploadFile, File,Form
from pipeline import execute_pipeline
import os
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home_web():
    return {"message": "Legal translator backend is running"}

@app.post("/translate")
def translate_web(
    file: UploadFile = File(...),
    target_language: str = Form(...)
):
    file_path = os.path.join("temp",file.filename)

    with open(file_path,"wb") as buffer:
        buffer.write(file.file.read())

    translated_text = execute_pipeline(file_path, target_language)

    os.remove(file_path)
    return {"translation": translated_text}
    
