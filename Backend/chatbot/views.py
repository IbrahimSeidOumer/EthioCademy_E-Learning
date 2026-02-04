from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
import requests
import json
import time
try:
    from .models import AIInteraction
    MODEL_AVAILABLE = True
except ImportError:
    MODEL_AVAILABLE = False
    print("AIInteraction model not available")

# Import quiz models for fetching quiz data
try:
    from quiz.models import Quiz, QuizQuestion
    QUIZ_AVAILABLE = True
except ImportError:
    QUIZ_AVAILABLE = False
    print("Quiz models not available")

class ChatbotView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def post(self, request):
        start_time = time.time()
        try:
            interaction_type = request.data.get('interaction_type', 'general_chat')
            resource_id = request.data.get('resource_id', None)
            session_id = request.data.get('session_id', None)
            message = request.data.get('message', '')
            if not message:
                return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Your API key - replace with actual key
            API_KEY = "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"
            
            # OpenRouter.ai API call
            headers = {
                'Authorization': f'Bearer {API_KEY}',
                'Content-Type': 'application/json',
                'HTTP-Referer': 'http://localhost:3000',
                'X-Title': 'E-Learning Chatbot'
            }
            
            payload = {
                'model': 'openai/gpt-3.5-turbo',
                'messages': [
                    {'role': 'user', 'content': message}
                ],
                'max_tokens': 150
            }
            
            response = requests.post(
                'https://openrouter.ai/api/v1/chat/completions',
                headers=headers,
                json=payload
            )
            
            if response.status_code == 200:
                api_response = response.json()
                bot_message = api_response['choices'][0]['message']['content']
                
                AIInteraction.objects.create(
                    interaction_type=interaction_type,
                    input_query=message,
                    response_summary=bot_message,
                    target_student=request.user if request.user.is_authenticated else None,
                    resource_id=str(resource_id) if resource_id else None,
                    session_id=session_id,
                    is_successful=True
                )
            else:
                print(f"API Error: {response.status_code} - {response.text}")
                return Response({
                    'error': f'API call failed: {response.status_code} - {response.text}'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
            
            return Response({
                'message': bot_message,
                'success': True
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            print(f"Exception in chatbot: {str(e)}")
            return Response({
                'error': str(e),
                'success': False
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)