from django.urls import path, include
from .views import send_otp, verify_otp, signup_user, login_user, CapsuleViewSet
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework.routers import DefaultRouter

router = DefaultRouter()
router.register(r'capsules', CapsuleViewSet, basename='capsule')

urlpatterns = [
    path('check-email/', send_otp, name='check_email'),
    path('verify-otp/', verify_otp, name='verify_otp'),
    path('signup/', signup_user, name='complete_signup'),
    path('login/', login_user, name= 'login_user'),
    path('refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # path('capsules/', CapsuleListCreateView.as_view(), name='capsule-list-create'),
    path('', include(router.urls))
]
