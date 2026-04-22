from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework_simplejwt.views import TokenObtainPairView
from django.db.models import Sum, Count

from .models import Branch, User, Category, Tax, Entity, Folio, Transaction, Invoice, Settlement, AuditLog
from .serializers import (
    BranchSerializer, UserSerializer, CustomTokenObtainPairSerializer, CategorySerializer,
    TaxSerializer, EntitySerializer, FolioSerializer, TransactionSerializer,
    InvoiceSerializer, SettlementSerializer, AuditLogSerializer
)
from .permissions import IsSuperAdmin, IsManager, IsCashier


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class BranchViewSet(viewsets.ModelViewSet):
    queryset = Branch.objects.all()
    serializer_class = BranchSerializer
    permission_classes = [permissions.IsAuthenticated, IsSuperAdmin]


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPERADMIN':
            return User.objects.all()
        elif user.role == 'MANAGER':
            return User.objects.filter(branch=user.branch)
        return User.objects.none()


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class TaxViewSet(viewsets.ModelViewSet):
    queryset = Tax.objects.all()
    serializer_class = TaxSerializer
    permission_classes = [permissions.IsAuthenticated]


class EntityViewSet(viewsets.ModelViewSet):
    queryset = Entity.objects.all()
    serializer_class = EntitySerializer
    permission_classes = [permissions.IsAuthenticated]


class FolioViewSet(viewsets.ModelViewSet):
    queryset = Folio.objects.all()
    serializer_class = FolioSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPERADMIN':
            return Folio.objects.all()
        return Folio.objects.filter(branch=user.branch)

    def perform_create(self, serializer):
        serializer.save(opened_by=self.request.user, branch=self.request.user.branch)


class TransactionViewSet(viewsets.ModelViewSet):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'SUPERADMIN':
            return Transaction.objects.all()
        return Transaction.objects.filter(folio__branch=user.branch)

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer
    permission_classes = [permissions.IsAuthenticated]


class SettlementViewSet(viewsets.ModelViewSet):
    queryset = Settlement.objects.all()
    serializer_class = SettlementSerializer
    permission_classes = [permissions.IsAuthenticated]


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.all().order_by('-timestamp')
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated, IsSuperAdmin]


class ReportViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'])
    def dashboard(self, request):
        user = request.user
        
        # SuperAdmin sees global stats
        if user.role == 'SUPERADMIN':
            total_branches = Branch.objects.count()
            total_users = User.objects.count()
            total_income = Transaction.objects.filter(type='CASH_IN').aggregate(Sum('amount'))['amount__sum'] or 0
            total_expense = Transaction.objects.filter(type='CASH_OUT').aggregate(Sum('amount'))['amount__sum'] or 0
            
            return Response({
                'total_branches': total_branches,
                'total_users': total_users,
                'total_income': total_income,
                'total_expense': total_expense,
                'balance': total_income - total_expense
            })
            
        # Manager/Cashier sees branch stats
        elif user.branch:
            branch_transactions = Transaction.objects.filter(folio__branch=user.branch)
            total_income = branch_transactions.filter(type='CASH_IN').aggregate(Sum('amount'))['amount__sum'] or 0
            total_expense = branch_transactions.filter(type='CASH_OUT').aggregate(Sum('amount'))['amount__sum'] or 0
            open_folios = Folio.objects.filter(branch=user.branch, status='OPEN').count()
            
            return Response({
                'branch_name': user.branch.name,
                'total_income': total_income,
                'total_expense': total_expense,
                'balance': total_income - total_expense,
                'open_folios': open_folios
            })
            
        return Response({'detail': 'No branch assigned'}, status=status.HTTP_400_BAD_REQUEST)
