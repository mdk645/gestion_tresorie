import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from treasury.models import User, Branch

def seed():
    # Ensure a main branch exists
    branch, created = Branch.objects.get_or_create(
        name="Main Office",
        defaults={'address': "123 Main Street"}
    )
    
    # Create superadmin
    if not User.objects.filter(username="admin").exists():
        admin_user = User.objects.create_superuser(
            username="admin",
            email="admin@nexasoft.com",
            password="adminpassword123",
            role="SUPERADMIN",
            branch=branch
        )
        print("SuperAdmin created: admin / adminpassword123")
    else:
        print("SuperAdmin already exists.")

if __name__ == '__main__':
    seed()
