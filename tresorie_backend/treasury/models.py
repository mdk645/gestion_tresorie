from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _

class Branch(models.Model):
    name = models.CharField(max_length=255, unique=True)
    address = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

class User(AbstractUser):
    ROLE_CHOICES = (
        ('SUPERADMIN', 'Super Administrator'),
        ('MANAGER', 'Branch Manager'),
        ('CASHIER', 'Cashier'),
    )
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='CASHIER')
    branch = models.ForeignKey(Branch, on_delete=models.SET_NULL, null=True, blank=True, related_name='users')

    def __str__(self):
        return f"{self.username} - {self.get_role_display()}"


class Category(models.Model):
    TYPE_CHOICES = (
        ('INCOME', 'Income'),
        ('EXPENSE', 'Expense'),
    )
    name = models.CharField(max_length=255)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.get_type_display()})"


class Tax(models.Model):
    name = models.CharField(max_length=100)
    percentage = models.DecimalField(max_digits=5, decimal_places=2)
    active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} ({self.percentage}%)"


class Entity(models.Model):
    TYPE_CHOICES = (
        ('CLIENT', 'Client'),
        ('SUPPLIER', 'Supplier'),
    )
    name = models.CharField(max_length=255)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    contact_info = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.get_type_display()}"


class Folio(models.Model):
    STATUS_CHOICES = (
        ('OPEN', 'Open'),
        ('CLOSED', 'Closed'),
        ('VERIFIED', 'Verified'),
    )
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, related_name='folios')
    opened_by = models.ForeignKey(User, on_delete=models.RESTRICT, related_name='opened_folios')
    opened_at = models.DateTimeField(auto_now_add=True)
    closed_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='OPEN')
    initial_balance = models.DecimalField(max_digits=15, decimal_places=2, default=0.00)
    closing_balance = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)

    def __str__(self):
        return f"Folio #{self.id} - {self.branch.name} ({self.get_status_display()})"


class Transaction(models.Model):
    TYPE_CHOICES = (
        ('CASH_IN', 'Cash In (Encaissement)'),
        ('CASH_OUT', 'Cash Out (Décaissement)'),
    )
    folio = models.ForeignKey(Folio, on_delete=models.CASCADE, related_name='transactions')
    type = models.CharField(max_length=10, choices=TYPE_CHOICES)
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    category = models.ForeignKey(Category, on_delete=models.RESTRICT)
    tax = models.ForeignKey(Tax, on_delete=models.SET_NULL, null=True, blank=True)
    entity = models.ForeignKey(Entity, on_delete=models.SET_NULL, null=True, blank=True, related_name='transactions')
    reference = models.CharField(max_length=255, blank=True, null=True)
    date = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.RESTRICT)

    def __str__(self):
        return f"Tx #{self.id} - {self.amount} ({self.get_type_display()})"


class Invoice(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending'),
        ('PARTIAL', 'Partially Paid'),
        ('PAID', 'Paid'),
    )
    entity = models.ForeignKey(Entity, on_delete=models.CASCADE, related_name='invoices')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    date = models.DateField(auto_now_add=True)
    due_date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='PENDING')
    reference = models.CharField(max_length=255, unique=True, null=True, blank=True)

    def __str__(self):
        return f"Invoice #{self.id} - {self.entity.name} - {self.amount}"


class Settlement(models.Model):
    invoice = models.ForeignKey(Invoice, on_delete=models.CASCADE, related_name='settlements')
    transaction = models.OneToOneField(Transaction, on_delete=models.CASCADE, related_name='settlement')
    amount = models.DecimalField(max_digits=15, decimal_places=2)
    date = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Settlement #{self.id} for Invoice #{self.invoice.id}"


class AuditLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    action = models.CharField(max_length=255)
    target_model = models.CharField(max_length=255)
    target_id = models.PositiveIntegerField(null=True, blank=True)
    details = models.TextField(blank=True, null=True)
    timestamp = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)

    def __str__(self):
        return f"{self.timestamp} - {self.user} - {self.action} on {self.target_model}"
