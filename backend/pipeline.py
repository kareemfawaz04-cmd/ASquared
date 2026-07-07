from reader import text_reader
from translator import detect_language
from translator import translate_text
from Security import security_checks



def execute_pipeline(file_path,target_language):

    valid_file = security_checks(file_path)
    readable_text = text_reader(valid_file)
    source_language = detect_language(readable_text)
    translated_text = translate_text(readable_text, source_language, target_language)
    
    return translated_text