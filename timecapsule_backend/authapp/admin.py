from django.contrib import admin

# Register your models here.
from .models import Capsule, CapsuleFile

class CapsuleFileInline(admin.TabularInline):
    model = CapsuleFile
    extra = 1

@admin.register(Capsule)
class CapsuleAdmin(admin.ModelAdmin):
    inlines = [CapsuleFileInline]
