from passlib.context import CryptContext
from teacher_backend.db.mongodb import db

pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

IDENT = "admin@suca.com"      # put your admin email OR username here
NEW_PASSWORD = "admin123"     # choose your password

hashed = pwd.hash(NEW_PASSWORD)

res = db["users"].update_one(
    {
        "role": "admin",
        "$or": [{"email": IDENT}, {"username": IDENT}, {"name": IDENT}],
    },
    {"$set": {"password": hashed}},
)

print("matched:", res.matched_count, "modified:", res.modified_count)
print("✅ New password set to:", NEW_PASSWORD)
