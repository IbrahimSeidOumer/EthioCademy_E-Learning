import os
import sys

# Setup Django
sys.path.insert(0, os.path.dirname(__file__))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')

import django
django.setup()

from users.models import User

print("=== USER ROLES CHECK ===")

users = User.objects.all()
print(f'Total users: {users.count()}')

for user in users:
    print(f'ID: {user.id}, Email: {user.email}, Role: {user.role}, Is Active: {user.is_active}')

print("\n=== STUDENTS ===")
students = User.objects.filter(role='student')
for student in students:
    print(f'ID: {student.id}, Email: {student.email}')

print("\n=== TUTORS ===")
tutors = User.objects.filter(role='tutor')
for tutor in tutors:
    print(f'ID: {tutor.id}, Email: {tutor.email}')
