from django.core.management.base import BaseCommand
from django.core.files.base import ContentFile
from django.contrib.auth import get_user_model
from Resources.models import Resource
import os
from pathlib import Path

User = get_user_model()


class Command(BaseCommand):
    help = 'Populate database with existing uploaded resources'

    def add_arguments(self, parser):
        parser.add_argument(
            '--admin-email',
            type=str,
            help='Email of admin user to assign as uploader',
            default='admin@example.com'
        )

    def handle(self, *args, **options):
        admin_email = options['admin_email']

        # Get or create admin user
        try:
            admin_user = User.objects.get(email=admin_email, is_staff=True)
        except User.DoesNotExist:
            self.stdout.write(
                self.style.WARNING(f'Admin user "{admin_email}" not found. Creating one...')
            )
            admin_user = User.objects.create_superuser(
                email=admin_email,
                password='admin123',
                first_name='Admin',
                last_name='User',
                role='admin'
            )

        # Path to media/resources directory
        media_root = Path('../media/resources')
        if not media_root.exists():
            self.stdout.write(
                self.style.ERROR('media/resources directory not found')
            )
            return

        # File type mappings
        FILE_TYPE_MAPPING = {
            '.pdf': 'document',
            '.doc': 'document',
            '.docx': 'document',
            '.txt': 'document',
            '.mp4': 'video',
            '.avi': 'video',
            '.mov': 'video',
            '.flv': 'video',
            '.mp3': 'audio',
            '.wav': 'audio',
            '.aac': 'audio',
            '.jpg': 'image',
            '.jpeg': 'image',
            '.png': 'image',
            '.gif': 'image',
            '.bmp': 'image',
        }

        # Subject mappings based on filename keywords
        SUBJECT_MAPPING = {
            'math': 'math',
            'physics': 'physics',
            'chemistry': 'chemistry',
            'biology': 'biology',
            'english': 'english',
            'programming': 'programming',
            'computer': 'computer_science',
            'grade_9': 'other',  # Will be handled separately
        }

        # Grade level mappings
        GRADE_MAPPING = {
            'grade_7': 'grade_7',
            'grade_8': 'grade_8',
            'grade_9': 'grade_9',
            'grade_10': 'grade_10',
            'grade_11': 'grade_11',
            'grade_12': 'grade_12',
        }

        created_count = 0
        skipped_count = 0

        # Process each file in the resources directory
        for file_path in media_root.iterdir():
            if file_path.is_file():
                file_name = file_path.name
                file_extension = file_path.suffix.lower()

                # Skip if not a recognized file type
                if file_extension not in FILE_TYPE_MAPPING:
                    self.stdout.write(
                        self.style.WARNING(f'Skipping unrecognized file type: {file_name}')
                    )
                    continue

                # Check if resource already exists
                if Resource.objects.filter(file=f'resources/{file_name}').exists():
                    self.stdout.write(f'Skipping existing resource: {file_name}')
                    skipped_count += 1
                    continue

                # Determine file type
                file_type = FILE_TYPE_MAPPING[file_extension]

                # Determine subject and grade level from filename
                subject = 'other'
                grade_level = 'all'

                file_name_lower = file_name.lower()

                # Check for grade levels
                for grade_key, grade_value in GRADE_MAPPING.items():
                    if grade_key in file_name_lower:
                        grade_level = grade_value
                        break

                # Check for subjects
                for subject_key, subject_value in SUBJECT_MAPPING.items():
                    if subject_key in file_name_lower:
                        subject = subject_value
                        break

                # Special handling for grade 9 chemistry
                if 'grade_9' in file_name_lower and 'chemistry' in file_name_lower:
                    subject = 'chemistry'
                    grade_level = 'grade_9'

                # Create title from filename (remove extension and clean up)
                title = file_path.stem.replace('_', ' ').replace('-', ' ').title()

                # Create the resource
                try:
                    resource = Resource.objects.create(
                        title=title,
                        description=f"Uploaded resource: {file_name}",
                        file=f'resources/{file_name}',
                        file_type=file_type,
                        subject=subject,
                        grade_level=grade_level,
                        uploaded_by=admin_user,
                        file_size=file_path.stat().st_size,
                        is_active=True
                    )

                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(f'Created resource: {title} ({subject}, {grade_level})')
                    )

                except Exception as e:
                    self.stdout.write(
                        self.style.ERROR(f'Error creating resource for {file_name}: {str(e)}')
                    )

        self.stdout.write(
            self.style.SUCCESS(
                f'\nCompleted! Created {created_count} resources, skipped {skipped_count} existing ones.'
            )
        )



