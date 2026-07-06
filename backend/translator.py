from openai import OpenAI


client = OpenAI()

def detect_language(readable_text):

    response = client.responses.create(
        model = "gpt-5",
        input = f"""
Identify the language of the following text.

Return only the language name. Do not include punctuation, explanations, or any other text:

Text:
{readable_text}
"""

    )
    return response.output_text



def translate_text(readable_text, source_language, target_language):

    response = client.responses.create(
    model = "gpt-5",
    input = f"""
Translate the following legal text from {source_language} to {target_language} in the correct legal terminology of said language
Preserve. 
- legal meaning
- legal terminology
- formal tone
- clause structure as much as possible
Text:
{readable_text}
"""
)

    return response.output_text