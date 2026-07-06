from reader import text_reader
from translator import detect_language
from translator import translate_text
from Security import security_checks


def main():

    file_path = input("Upload Document Here: ")
    valid_file = security_checks(file_path)
    readable_text = text_reader(valid_file)
    source_language = detect_language(readable_text)
    target_language = input("Select Target Language:")
    translated_text = translate_text(readable_text, source_language, target_language)
    return translated_text

print(main())