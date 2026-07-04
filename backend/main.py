from reader import text_reader
from translator import detect_language
from translator import translate_text



def main():

    file_path = input("Upload Document Here: ")
    text = text_reader(file_path)
    source_language = detect_language(text)

    target_language = input("Select Target Language:")
    translated_text = translate_text(text, source_language, target_language)
    return translated_text

print(main())