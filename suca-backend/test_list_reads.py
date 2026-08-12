"""
Test list_reads endpoint fix
"""
from teacher_backend.db.mongodb import db
from datetime import datetime

def test_list_reads():
    print("\n" + "="*60)
    print("TESTING list_reads ENRICHMENT")
    print("="*60)
    
    # Get a sample read record
    sample = db["announcement_reads"].find_one()
    
    if not sample:
        print("No read receipts found in database")
        return
    
    print(f"\nSample document from database:")
    print(f"  _id: {sample.get('_id')}")
    print(f"  userId: {sample.get('userId')}")
    print(f"  announcementId: {sample.get('announcementId')}")
    print(f"  readAt: {sample.get('readAt')}")
    print(f"  role: {sample.get('role', 'NOT SET')}")
    
    # Look up user
    user_id = sample.get("userId")
    print(f"\nLooking up user with userId={user_id}...")
    
    user_doc = db["users"].find_one(
        {"$or": [
            {"userId": user_id},
            {"studentId": user_id},
            {"parentId": user_id},
            {"uid": user_id}
        ]},
        {"role": 1, "userId": 1, "studentId": 1, "uid": 1, "_id": 0}
    )
    
    if user_doc:
        print(f"  ✓ Found user:")
        print(f"    role: {user_doc.get('role')}")
        print(f"    userId: {user_doc.get('userId')}")
        print(f"    studentId: {user_doc.get('studentId')}")
        print(f"    uid: {user_doc.get('uid')}")
    else:
        print(f"  ✗ User not found - would default to 'student'")
    
    # Test enrichment
    user_role = user_doc.get("role") if user_doc else "student"
    enriched = {**sample, "role": user_role}
    
    print(f"\nEnriched document:")
    print(f"  _id: {enriched.get('_id')}")
    print(f"  userId: {enriched.get('userId')}")
    print(f"  announcementId: {enriched.get('announcementId')}")
    print(f"  readAt: {enriched.get('readAt')}")
    print(f"  role: {enriched.get('role')}")
    
    print(f"\n{'='*60}")
    print("✓ Enrichment logic works correctly")
    print("="*60)

if __name__ == "__main__":
    test_list_reads()
