from django.core.management.base import BaseCommand
from django.db import connection

class Command(BaseCommand):
    help = 'Check database tables and their contents'

    def handle(self, *args, **options):
        with connection.cursor() as cursor:
            # Check users_user table
            self.stdout.write('\n=== users_user TABLE ===')
            cursor.execute("SELECT id, email, first_name, last_name, phone, role, is_active, is_staff, date_joined FROM users_user ORDER BY id;")
            users = cursor.fetchall()
            columns = [desc[0] for desc in cursor.description]

            if users:
                # Print header
                self.stdout.write(' | '.join(columns))
                self.stdout.write('-' * (len(' | '.join(columns))))

                # Print data
                for user in users:
                    formatted_row = []
                    for value in user:
                        if value is None:
                            formatted_row.append('NULL')
                        else:
                            formatted_row.append(str(value))
                    self.stdout.write(' | '.join(formatted_row))
            else:
                self.stdout.write('No users found in users_user table')

            # Check users_tutorprofile table
            self.stdout.write('\n=== users_tutorprofile TABLE ===')
            cursor.execute("SELECT id, user_id, teaching_level, school_subjects, college_subjects, experience_years, education_level, tutor_approval_status FROM users_tutorprofile ORDER BY id;")
            tutors = cursor.fetchall()
            columns = [desc[0] for desc in cursor.description] if cursor.description else []

            if tutors:
                self.stdout.write(' | '.join(columns))
                self.stdout.write('-' * (len(' | '.join(columns))))

                for tutor in tutors:
                    formatted_row = []
                    for value in tutor:
                        if value is None:
                            formatted_row.append('NULL')
                        else:
                            formatted_row.append(str(value))
                    self.stdout.write(' | '.join(formatted_row))
            else:
                self.stdout.write('No tutor profiles found in users_tutorprofile table')

            # Check Resources_resource table
            self.stdout.write('\n=== Resources_resource TABLE ===')
            try:
                cursor.execute("SELECT id, title, file, uploaded_by_id, uploaded_at FROM Resources_resource ORDER BY id;")
                resources = cursor.fetchall()
                columns = [desc[0] for desc in cursor.description] if cursor.description else []

                if resources:
                    self.stdout.write(' | '.join(columns))
                    self.stdout.write('-' * (len(' | '.join(columns))))

                    for resource in resources:
                        formatted_row = []
                        for value in resource:
                            if value is None:
                                formatted_row.append('NULL')
                            else:
                                formatted_row.append(str(value))
                        self.stdout.write(' | '.join(formatted_row))
                else:
                    self.stdout.write('No resources found in Resources_resource table')
            except Exception as e:
                self.stdout.write(f'Error checking Resources_resource: {e}')

            # List all tables
            self.stdout.write('\n=== ALL TABLES IN DATABASE ===')
            cursor.execute("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;")
            tables = cursor.fetchall()

            for table in tables:
                self.stdout.write(f'- {table[0]}')
