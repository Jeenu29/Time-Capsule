from rest_framework.response import Response
from django.contrib.auth.models import User
import json, random
from django.http import JsonResponse
from django.contrib.auth import authenticate
from django.views.decorators.csrf import csrf_exempt
from rest_framework_simplejwt.tokens import RefreshToken
from django.core.cache import cache
from django.contrib.auth.hashers import make_password
from django.core.mail import send_mail
from validate_email import validate_email
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from .models import Capsule
from .serializers import CapsuleSerializer
from rest_framework import request, status, viewsets, permissions
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Capsule, CapsuleFile 

OTP_EXPIRY_TIME = 300

@csrf_exempt
def send_otp(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            email = data.get("email")

            if not email:
                return JsonResponse({"error": "Email is required."}, status=400)
            
            if User.objects.filter(username=email).exists():
                return JsonResponse({"error": "User already exists, please log in."}, status=400)

            # ✅ Correct email validation
            is_valid = validate_email(email, check_format=True, check_blacklist=True, check_dns=True)

            if not is_valid:
                return JsonResponse({"error": "Invalid email. Please enter a valid email address."}, status=400)

            otp = random.randint(100000, 999999)
            cache.set(f"otp_{email}", otp, timeout=OTP_EXPIRY_TIME)

            send_mail(
                "Your OTP for Signup",
                f"Your OTP is {otp}. It is valid for 5 minutes.",
                "noreply@yourdomain.com",
                [email],
                fail_silently=False,
            )

            return JsonResponse({"message": "OTP sent to your email."})

        except Exception as e:
            print(f"Error in send_otp: {str(e)}")  # Debugging
            return JsonResponse({"error": "Something went wrong. Check the server logs."}, status=500)

    return JsonResponse({"error": "Invalid request"}, status=405)


@csrf_exempt
def verify_otp(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            email = data.get("email")
            entered_otp = data.get("otp")

            stored_otp = cache.get(f"otp_{email}")

            if not stored_otp:
                return JsonResponse({"error": "OTP expired or invalid."}, status=400)

            if str(stored_otp) != str(entered_otp):
                return JsonResponse({"error": "Incorrect OTP."}, status=400)

            cache.delete(f"otp_{email}")  # Remove OTP after successful verification
            return JsonResponse({"message": "OTP verified successfully."})

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON format"}, status=400)

    return JsonResponse({"error": "Invalid request"}, status=405)


@csrf_exempt
def signup_user(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            email = data.get("email")
            username = data.get("username")
            password = data.get("password")

            if User.objects.filter(username=email).exists():
                return JsonResponse({"error": "User already exists."}, status=400)

            hashed_password = make_password(password)
            User.objects.create(username=email, email=email, password=hashed_password)

            return JsonResponse({"message": "Account created! Please log in."})

        except json.JSONDecodeError:
            return JsonResponse({"error": "Invalid JSON format"}, status=400)

    return JsonResponse({"error": "Invalid request"}, status=405)

@api_view(['POST'])
def login_user(request):
    email = request.data.get('email')
    password = request.data.get('password')

    # Find user by email
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({'error': 'Invalid email or password'}, status=400)

    # Authenticate using username (not email) and password
    user = authenticate(username=user.username, password=password)

    if user is not None:
        refresh = RefreshToken.for_user(user)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        })
    else:
        return Response({'error': 'Invalid email or password'}, status=400)

class CapsuleListCreateView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def get(self, request):
        capsules = Capsule.objects.filter(user=request.user)
        serializer = CapsuleSerializer(capsules, many=True)
        return Response(serializer.data)

    def post(self, request):
        capsule_data = {
            "title": request.data.get("title"),
            "letter": request.data.get("letter"),
            "unlock_at": request.data.get("unlock_at"),
        }

        serializer = CapsuleSerializer(data=capsule_data)
        if serializer.is_valid():
            capsule = serializer.save(user=request.user)

            # ✅ Moved inside the method
            files = request.FILES.getlist("files")
            for file in files:
                CapsuleFile.objects.create(capsule=capsule, file=file)

            return Response(serializer.data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CapsuleViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CapsuleSerializer
    queryset = Capsule.objects.all()

    def get_queryset(self):
        return Capsule.objects.filter(user=self.request.user).order_by('-created_at')

    def perform_create(self, serializer):
        capsule = serializer.save(user=self.request.user)
        files = self.request.FILES.getlist('files')  # ✅ handle uploaded files
        for file in files:
            CapsuleFile.objects.create(capsule=capsule, file=file)
        return capsule

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context.update({"request": self.request})
        return context