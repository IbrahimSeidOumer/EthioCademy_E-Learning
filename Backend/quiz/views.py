from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from .models import Quiz, QuizQuestion, QuizSubmission
import uuid

class CreateQuizView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def post(self, request):
        try:
            data = request.data
            
            # Create quiz
            quiz = Quiz.objects.create(
                title=f"{data.get('subject')} Quiz",
                subject=data.get('subject'),
                creator_name=data.get('instructorName'),
                timer_minutes=int(data.get('timer', 30))
            )
            
            # Create questions
            questions_data = data.get('questions', [])
            created_questions = []
            
            for question_data in questions_data:
                question = QuizQuestion.objects.create(
                    quiz=quiz,
                    question_text=question_data.get('question'),
                    answer_a=question_data.get('answers', [''])[0],
                    answer_b=question_data.get('answers', ['', ''])[1] if len(question_data.get('answers', [])) > 1 else '',
                    answer_c=question_data.get('answers', ['', '', ''])[2] if len(question_data.get('answers', [])) > 2 else '',
                    answer_d=question_data.get('answers', ['', '', '', ''])[3] if len(question_data.get('answers', [])) > 3 else '',
                    correct_answer=question_data.get('correctAnswer', 0)
                )
                created_questions.append(str(question.question_id))
            
            return Response({
                'message': 'Quiz created successfully',
                'quiz_id': str(quiz.quiz_id),
                'question_ids': created_questions
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

class GetQuizzesView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def get(self, request):
        try:
            quizzes = Quiz.objects.all().order_by('-created_at')
            quiz_data = []
            
            for quiz in quizzes:
                questions = QuizQuestion.objects.filter(quiz=quiz)
                quiz_info = {
                    'quiz_id': str(quiz.quiz_id),
                    'title': quiz.title,
                    'subject': quiz.subject,
                    'creator_name': quiz.creator_name,
                    'timer_minutes': quiz.timer_minutes,
                    'questions': []
                }
                
                for question in questions:
                    quiz_info['questions'].append({
                        'question_id': str(question.question_id),
                        'question_text': question.question_text,
                        'answers': [
                            question.answer_a,
                            question.answer_b,
                            question.answer_c,
                            question.answer_d
                        ],
                        'correct_answer': question.correct_answer
                    })
                
                quiz_data.append(quiz_info)
            
            return Response(quiz_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

class SubmitQuizView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def post(self, request):
        try:
            data = request.data
            quiz_id = data.get('quiz_id')
            student_name = data.get('student_name')
            answers = data.get('answers', {})
            
            quiz = Quiz.objects.get(quiz_id=quiz_id)
            questions = QuizQuestion.objects.filter(quiz=quiz)
            
            score = 0
            for question in questions:
                question_id = str(question.question_id)
                if question_id in answers and answers[question_id] == question.correct_answer:
                    score += 1
            
            submission = QuizSubmission.objects.create(
                quiz=quiz,
                student_name=student_name,
                answers=answers,
                score=score,
                total_questions=len(questions)
            )
            
            return Response({
                'message': 'Quiz submitted successfully',
                'score': score,
                'total': len(questions),
                'submission_id': str(submission.submission_id)
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

class GetQuizResultsView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def get(self, request):
        try:
            submissions = QuizSubmission.objects.all().order_by('-submitted_at')
            results = []
            
            for submission in submissions:
                results.append({
                    'submission_id': str(submission.submission_id),
                    'student_name': submission.student_name,
                    'quiz_id': str(submission.quiz.quiz_id),
                    'quiz_title': submission.quiz.title,
                    'subject': submission.quiz.subject,
                    'score': submission.score,
                    'total_questions': submission.total_questions,
                    'answers': submission.answers,
                    'submitted_at': submission.submitted_at.isoformat()
                })
            
            return Response(results, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

class DeleteQuizView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def delete(self, request, quiz_id):
        try:
            quiz = Quiz.objects.get(quiz_id=quiz_id)
            quiz.delete()
            return Response({
                'message': 'Quiz deleted successfully'
            }, status=status.HTTP_200_OK)
        except Quiz.DoesNotExist:
            return Response({
                'error': 'Quiz not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)

class UpdateQuestionView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    
    def put(self, request, question_id):
        try:
            question = QuizQuestion.objects.get(question_id=question_id)
            data = request.data
            
            question.question_text = data.get('question_text', question.question_text)
            answers = data.get('answers', [])
            if len(answers) >= 4:
                question.answer_a = answers[0]
                question.answer_b = answers[1]
                question.answer_c = answers[2]
                question.answer_d = answers[3]
            
            question.save()
            return Response({
                'message': 'Question updated successfully'
            }, status=status.HTTP_200_OK)
        except QuizQuestion.DoesNotExist:
            return Response({
                'error': 'Question not found'
            }, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)