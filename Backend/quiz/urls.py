from django.urls import path
from .views import CreateQuizView, GetQuizzesView, SubmitQuizView, GetQuizResultsView, DeleteQuizView, UpdateQuestionView
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from .models import Quiz, QuizQuestion
import uuid

class GetQuizQuestionsView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def get(self, request, quiz_id):
        try:
            quiz_uuid = uuid.UUID(quiz_id)
            quiz = Quiz.objects.get(quiz_id=quiz_uuid)
            questions = QuizQuestion.objects.filter(quiz=quiz).order_by('question_id')
            
            questions_data = []
            for question in questions:
                questions_data.append({
                    'question_id': str(question.question_id),
                    'question_text': question.question_text,
                    'answer_a': question.answer_a,
                    'answer_b': question.answer_b,
                    'answer_c': question.answer_c,
                    'answer_d': question.answer_d,
                    'correct_answer': question.correct_answer,
                    'points': question.points
                })
            
            return Response({
                'quiz_info': {
                    'quiz_id': str(quiz.quiz_id),
                    'title': quiz.title,
                    'subject': quiz.subject,
                    'grade_level': quiz.grade_level,
                    'creator_name': quiz.creator_name,
                    'timer_minutes': quiz.timer_minutes,
                    'created_at': quiz.created_at
                },
                'questions': questions_data,
                'total_questions': len(questions_data)
            }, status=status.HTTP_200_OK)
            
        except ValueError:
            return Response({'error': 'Invalid quiz ID format'}, status=status.HTTP_400_BAD_REQUEST)
        except Quiz.DoesNotExist:
            return Response({'error': 'Quiz not found'}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


    authentication_classes = []
    permission_classes = [AllowAny]
    
    def get(self, request):
        try:
            if not CHATBOT_AVAILABLE:
                return Response({
                    'error': 'Chat history not available'
                }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
            
            # Get all interactions, ordered by most recent first
            interactions = AIInteraction.objects.all().order_by('-created_at')
            
            # Format interactions for response
            history_data = []
            for interaction in interactions:
                history_data.append({
                    'interaction_id': str(interaction.interaction_id),
                    'interaction_type': interaction.interaction_type,
                    'input_query': interaction.input_query,
                    'response_summary': interaction.response_summary,
                    'session_id': interaction.session_id,
                    'created_at': interaction.created_at.isoformat(),
                    'is_successful': interaction.is_successful,
                    'resource_id': interaction.resource_id
                })
            
            return Response({
                'interactions': history_data,
                'total_count': len(history_data)
            }, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def delete(self, request, interaction_id):
        try:
            interaction = AIInteraction.objects.get(interaction_id=interaction_id)
            interaction.delete()
            return Response({
                'message': 'Interaction deleted successfully'
            }, status=status.HTTP_200_OK)
        except AIInteraction.DoesNotExist:
            return Response({
                'error': 'Interaction not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

urlpatterns = [
    path('create/', CreateQuizView.as_view(), name='create-quiz'),
    path('list/', GetQuizzesView.as_view(), name='get-quizzes'),
    path('submit/', SubmitQuizView.as_view(), name='submit-quiz'),
    path('results/', GetQuizResultsView.as_view(), name='get-quiz-results'),
    path('delete/<str:quiz_id>/', DeleteQuizView.as_view(), name='delete-quiz'),
    path('question/<str:question_id>/', UpdateQuestionView.as_view(), name='update-question'),
    path('<str:quiz_id>/questions/', GetQuizQuestionsView.as_view(), name='get-quiz-questions'),
]