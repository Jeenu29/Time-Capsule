from rest_framework import serializers
from .models import Capsule, CapsuleFile
from django.utils import timezone

class CapsuleFileSerializer(serializers.ModelSerializer):
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = CapsuleFile
        fields = ['id', 'file', 'file_url']

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and hasattr(obj.file, 'url'):
            return request.build_absolute_uri(obj.file.url)
        return None


class CapsuleSerializer(serializers.ModelSerializer):
    is_locked = serializers.SerializerMethodField()
    files = CapsuleFileSerializer(many=True, read_only=True)

    class Meta:
        model = Capsule
        fields = [
            'id',
            'title',
            'letter',
            'unlock_at',
            'created_at',
            'is_locked',
            'files',   # 👈 include related files
            'user'
        ]
        read_only_fields = ['user', 'created_at', 'is_locked']

        
    def get_is_locked(self, obj):
        return obj.unlock_at > timezone.now()
