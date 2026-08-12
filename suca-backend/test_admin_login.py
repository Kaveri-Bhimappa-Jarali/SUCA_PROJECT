from teacher_backend.db.mongodb import db
import bcrypt

# Create a test password
test_password = "test123"
hashed = bcrypt.hashpw(test_password.encode(), bcrypt.gensalt(12)).decode()

print(f"Setting up test admin account...")
print(f"Username: administrator02")
print(f"Password: {test_password}")
print(f"Hashed: {hashed}")

# Update administrator02 with this password
result = db['users'].update_one(
    {'username': 'administrator02'},
    {'$set': {'password': hashed}}
)
print(f"\nUpdated {result.modified_count} document(s)")

# Verify
user = db['users'].find_one({'username': 'administrator02'})
print(f"\nVerification:")
print(f"  Username: {user['username']}")
print(f"  Role: {user['role']}")
print(f"  Password hash: {user['password'][:30]}...")

# Test the login
print(f"\n\nTesting login...")
import requests
r = requests.post('http://127.0.0.1:8000/api/admin/login', json={'username':'administrator02','password':test_password})
print(f"Status: {r.status_code}")
print(f"Response: {r.json()}")
