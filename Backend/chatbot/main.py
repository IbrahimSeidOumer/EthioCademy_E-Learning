import openai

openai.api_key = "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"

def chat_bot(prompt):
    response = openai.ChatCompletion.create(
        model="gpt-3.5-turbo",
        messages=[
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": prompt}
        ]
    )
    return response.choices[0].message['content'].strip()  # fixed syntax for accessing message content

if __name__ == "__main__":  # fixed spacing
    while True:
        user_input = input("You: ")
        if user_input.lower() == "exit":
            break
        response = chat_bot(user_input)
        print("Chatbot:", response)

