from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    BranchViewSet, UserViewSet, CustomTokenObtainPairView, CategoryViewSet,
    TaxViewSet, EntityViewSet, FolioViewSet, TransactionViewSet,
    InvoiceViewSet, SettlementViewSet, AuditLogViewSet, ReportViewSet
)

router = DefaultRouter()
router.register(r'branches', BranchViewSet)
router.register(r'users', UserViewSet)
router.register(r'categories', CategoryViewSet)
router.register(r'taxes', TaxViewSet)
router.register(r'entities', EntityViewSet)
router.register(r'folios', FolioViewSet)
router.register(r'transactions', TransactionViewSet)
router.register(r'invoices', InvoiceViewSet)
router.register(r'settlements', SettlementViewSet)
router.register(r'audit-logs', AuditLogViewSet)

urlpatterns = [
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('dashboard/', ReportViewSet.as_view({'get': 'dashboard'}), name='dashboard'),
    path('', include(router.urls)),
]
