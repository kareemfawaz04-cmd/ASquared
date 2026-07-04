from openai import OpenAI

client = OpenAI()

response = client.responses.create(
    model = "gpt-5",
    input = "say hello"
)

print(response.output_text)