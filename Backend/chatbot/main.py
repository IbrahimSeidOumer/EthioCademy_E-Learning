# import os
# openai.api_key = os.getenv("OPENAI_API_KEY")


# def chat_bot(prompt):
#     response = openai.ChatCompletion.create(
#         model="gpt-3.5-turbo",
#         messages=[
#             {"role": "system", "content": "You are a helpful assistant."},
#             {"role": "user", "content": prompt}
#         ]
#     )
#     return response.choices[0].message['content'].strip()  # fixed syntax for accessing message content

# if __name__ == "__main__":  # fixed spacing
#     while True:
#         user_input = input("You: ")
#         if user_input.lower() == "exit":
#             break
#         response = chat_bot(user_input)
#         print("Chatbot:", response)

