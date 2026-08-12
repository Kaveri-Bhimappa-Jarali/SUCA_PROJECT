from passlib.context import CryptContext
from teacher_backend.db.mongodb import db

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

email = "admin@suca.com"
password = "admin123"   # you can change this

hashed = pwd.hash(password)

admin_user = {
    "userId": "A001",
    "username": "admin",
    "email": email,
    "name": "admin",
    "password": hashed,
    "role": "admin"
}

db["users"].insert_one(admin_user)

print("✅ Admin created")
print("Email:", email)
print("Password:", password)
