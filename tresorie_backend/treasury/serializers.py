from rest_framework import serializers
from .models import Branch, User, Category, Tax, Entity, Folio, Transaction, Invoice, Settlement, AuditLog
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class BranchSerializer(serializers.ModelSerializer):
    class Meta:
        model = Branch
        fields = '__all__'


class UserSerializer(serializers.ModelSerializer):
    branch_name = serializers.ReadOnlyField(source='branch.name')
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'role', 'branch', 'branch_name', 'first_name', 'last_name', 'is_active']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        password = validated_data.pop('password', None)
        user = super().create(validated_data)
        if password:
            user.set_password(password)
            user.save()
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        token['branch_id'] = user.branch.id if user.branch else None
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'role': self.user.role,
            'branch_id': self.user.branch.id if self.user.branch else None,
            'branch_name': self.user.branch.name if self.user.branch else None
        }
        return data


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class TaxSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tax
        fields = '__all__'


class EntitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Entity
        fields = '__all__'


class TransactionSerializer(serializers.ModelSerializer):
    category_name = serializers.ReadOnlyField(source='category.name')
    entity_name = serializers.ReadOnlyField(source='entity.name')
    created_by_username = serializers.ReadOnlyField(source='created_by.username')
    tax_details = TaxSerializer(source='tax', read_only=True)

    class Meta:
        model = Transaction
        fields = '__all__'


class FolioSerializer(serializers.ModelSerializer):
    opened_by_username = serializers.ReadOnlyField(source='opened_by.username')
    transactions = TransactionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Folio
        fields = '__all__'
        read_only_fields = ['branch', 'opened_by']


class SettlementSerializer(serializers.ModelSerializer):
    transaction_details = TransactionSerializer(source='transaction', read_only=True)
    
    class Meta:
        model = Settlement
        fields = '__all__'


class InvoiceSerializer(serializers.ModelSerializer):
    entity_name = serializers.ReadOnlyField(source='entity.name')
    settlements = SettlementSerializer(many=True, read_only=True)
    
    class Meta:
        model = Invoice
        fields = '__all__'


class AuditLogSerializer(serializers.ModelSerializer):
    user_username = serializers.ReadOnlyField(source='user.username')
    
    class Meta:
        model = AuditLog
        fields = '__all__'
