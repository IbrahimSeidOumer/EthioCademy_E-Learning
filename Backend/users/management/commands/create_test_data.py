from django.core.management.base import BaseCommand
from users.models import User, TutorProfile

class Command(BaseCommand):
    help = 'Create test data for the e-learning platform'

    def handle(self, *args, **options):
        # Create admin user
        admin_email = 'admin@elearning.com'
        admin_user, created = User.objects.get_or_create(
            email=admin_email,
            defaults={
                'first_name': 'Admin',
                'last_name': 'User',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True
            }
        )

        if created:
            admin_user.set_password('admin123')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS(f'Created admin user: {admin_email}'))
        else:
            self.stdout.write(f'Admin user already exists: {admin_email}')

        # Create test students
        students_data = [
            {'email': 'student1@test.com', 'first_name': 'John', 'last_name': 'Doe', 'role': 'student'},
            {'email': 'student2@test.com', 'first_name': 'Jane', 'last_name': 'Smith', 'role': 'student'},
        ]

        for student_data in students_data:
            student, created = User.objects.get_or_create(
                email=student_data['email'],
                defaults={
                    'first_name': student_data['first_name'],
                    'last_name': student_data['last_name'],
                    'role': student_data['role']
                }
            )
            if created:
                student.set_password('password123')
                student.save()
                self.stdout.write(self.style.SUCCESS(f'Created student: {student.email}'))

        # Create test tutor
        tutor, created = User.objects.get_or_create(
            email='tutor1@test.com',
            defaults={
                'first_name': 'Mike',
                'last_name': 'Johnson',
                'role': 'tutor'
            }
        )
        if created:
            tutor.set_password('password123')
            tutor.save()
            self.stdout.write(self.style.SUCCESS(f'Created tutor: {tutor.email}'))

            # Create tutor profile
            TutorProfile.objects.get_or_create(
                user=tutor,
                defaults={
                    'teaching_level': 'college',
                    'school_subjects': 'Mathematics, Physics',
                    'college_subjects': 'Computer Science, Engineering',
                    'experience_years': 5,
                    'education_level': 'masters',
                    'tutor_approval_status': 'pending'
                }
            )
            self.stdout.write(self.style.SUCCESS(f'Created tutor profile for: {tutor.email}'))

        # Create sample resources
        from Resources.models import Resource
        from admin_panel.models import Notification

        admin_user = User.objects.get(email='admin@elearning.com')

        # Create sample resources
        resources_data = [
            {
                'title': 'Mathematics Textbook - Algebra',
                'description': 'Comprehensive algebra textbook for high school students',
                'subject': 'Mathematics',
                'grade_level': '10-12',
                'file_type': 'pdf'
            },
            {
                'title': 'Physics Lab Manual',
                'description': 'Practical physics experiments and procedures',
                'subject': 'Physics',
                'grade_level': '11-12',
                'file_type': 'docx'
            },
            {
                'title': 'Computer Science Notes',
                'description': 'Introduction to programming concepts',
                'subject': 'Computer Science',
                'grade_level': 'college',
                'file_type': 'pdf'
            }
        ]

        for resource_data in resources_data:
            resource, created = Resource.objects.get_or_create(
                title=resource_data['title'],
                defaults={
                    'description': resource_data['description'],
                    'subject': resource_data['subject'],
                    'grade_level': resource_data['grade_level'],
                    'file_type': resource_data['file_type'],
                    'uploaded_by': admin_user,
                    'file': f'sample_files/{resource_data["title"].lower().replace(" ", "_")}.{resource_data["file_type"]}'
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created resource: {resource.title}'))

        # Create sample notifications
        notifications_data = [
            {
                'title': 'Welcome to E-Learning Platform',
                'message': 'Welcome to our e-learning platform! We hope you have a great learning experience.',
                'target_role': 'all',
                'priority': 'normal'
            },
            {
                'title': 'New Mathematics Resources Available',
                'message': 'New mathematics textbooks and practice materials have been uploaded.',
                'target_role': 'student',
                'priority': 'high'
            },
            {
                'title': 'Tutor Verification Required',
                'message': 'Please complete your tutor profile verification to start accepting students.',
                'target_role': 'tutor',
                'priority': 'urgent'
            }
        ]

        for notification_data in notifications_data:
            notification, created = Notification.objects.get_or_create(
                title=notification_data['title'],
                defaults={
                    'message': notification_data['message'],
                    'target_role': notification_data['target_role'],
                    'priority': notification_data['priority'],
                    'created_by': admin_user
                }
            )
            if created:
                self.stdout.write(self.style.SUCCESS(f'Created notification: {notification.title}'))

        # Print summary
        self.stdout.write('\n=== Database Summary ===')
        self.stdout.write(f'Total users: {User.objects.count()}')
        self.stdout.write(f'Admin users: {User.objects.filter(is_staff=True).count()}')
        self.stdout.write(f'Students: {User.objects.filter(role="student").count()}')
        self.stdout.write(f'Tutors: {User.objects.filter(role="tutor").count()}')
        self.stdout.write(f'Tutor profiles: {TutorProfile.objects.count()}')
        self.stdout.write(f'Resources: {Resource.objects.count()}')
        self.stdout.write(f'Notifications: {Notification.objects.count()}')
