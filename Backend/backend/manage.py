import os
import sys


def main():
    # Set settings module to current directory
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
    
    # Add parent directory to Python path for imports
    parent_dir = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, parent_dir)
    sys.path.insert(0, os.path.dirname(parent_dir))
    
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        error_msg = (
            "Couldn't import Django. Are you sure it's installed and "
            "available on your PYTHONPATH environment variable? Did you "
            "forget to activate a virtual environment?"
        )
        raise ImportError(error_msg) from exc
    
    execute_from_command_line(sys.argv)

if __name__ == '__main__':
    main()