import jwt
import datetime

# Define user payload
payload = {
    "sub": "1",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "admin",
    "permissions": ["all"],
    "exp": datetime.datetime.utcnow() + datetime.timedelta(days=60)  # Expires in 2 months
}

# Define secret key
secret_key = "your_secret_key"  # Use a strong secret key in production

# Generate JWT
token = jwt.encode(payload, secret_key, algorithm="HS256")

print("Generated Token:", token)