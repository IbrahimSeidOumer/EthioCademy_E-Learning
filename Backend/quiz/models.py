from django.db import models
import uuid

class Quiz(models.Model):
    quiz_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    title = models.CharField(max_length=255)
    subject = models.CharField(max_length=255)
    grade_level = models.CharField(max_length=20, blank=True)
    creator_name = models.CharField(max_length=255)
    timer_minutes = models.IntegerField(default=30)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'quiz_quiz'

class QuizQuestion(models.Model):
    question_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    answer_a = models.CharField(max_length=500)
    answer_b = models.CharField(max_length=500)
    answer_c = models.CharField(max_length=500)
    answer_d = models.CharField(max_length=500)
    correct_answer = models.IntegerField()  # 0=A, 1=B, 2=C, 3=D
    points = models.IntegerField(default=1)
    
    class Meta:
        db_table = 'quiz_quizquestion'

class QuizSubmission(models.Model):
    submission_id = models.UUIDField(primary_key=True, default=uuid.uuid4)
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE)
    student_name = models.CharField(max_length=255)
    answers = models.JSONField()  # Store answers as {question_id: answer_index}
    score = models.IntegerField()
    total_questions = models.IntegerField()
    submitted_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'quiz_quizsubmission'