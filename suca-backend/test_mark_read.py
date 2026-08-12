"""
Test marking announcement as read - simulate the exact operation
"""
from teacher_backend.db.mongodb import db
from datetime import datetime

def test_mark_read():
    collection = db["announcement_reads"]
    
    # Test data - exactly what the backend is trying to insert
    announcement_id = "ANN-696f2b349fc5cede175fb0e6"
    user_id = "S105"
    now = datetime.utcnow()
    
    print(f"\n{'='*60}")
    print(f"TEST: Marking announcement as read")
    print(f"{'='*60}")
    print(f"announcementId: {announcement_id}")
    print(f"userId: {user_id}")
    
    # Check existing record
    print(f"\n1. Checking for existing record...")
    existing = collection.find_one(
        {"announcementId": announcement_id, "userId": user_id}
    )
    if existing:
        print(f"   ✓ Record already exists: {existing.get('_id')}")
        print(f"   readAt: {existing.get('readAt')}")
    else:
        print(f"   No existing record found")
    
    # Check if there's a record with same announcementId but different userId
    print(f"\n2. Checking for other users who read this...")
    other_users = list(collection.find(
        {"announcementId": announcement_id},
        {"userId": 1, "_id": 0}
    ))
    if other_users:
        print(f"   Found {len(other_users)} user(s):")
        for doc in other_users:
            print(f"     - userId: {doc.get('userId')}")
    else:
        print(f"   No other users have read this")
    
    # Try to insert/update
    print(f"\n3. Attempting upsert...")
    try:
        result = collection.update_one(
            {"announcementId": announcement_id, "userId": user_id},
            {
                "$set": {
                    "announcementId": announcement_id,
                    "userId": user_id,
                    "readAt": now,
                },
                "$setOnInsert": {"createdAt": now}
            },
            upsert=True
        )
        print(f"   ✓ Success!")
        print(f"     matched_count: {result.matched_count}")
        print(f"     modified_count: {result.modified_count}")
        print(f"     upserted_id: {result.upserted_id}")
        
        if result.upserted_id:
            print(f"   ✓ New record created")
        elif result.modified_count > 0:
            print(f"   ✓ Existing record updated")
        else:
            print(f"   ✓ Record already up to date")
            
    except Exception as e:
        print(f"   ✗ ERROR: {e}")
        print(f"   Error type: {type(e).__name__}")
        return False
    
    # Verify the record exists
    print(f"\n4. Verifying record in database...")
    final_record = collection.find_one(
        {"announcementId": announcement_id, "userId": user_id}
    )
    if final_record:
        print(f"   ✓ Record confirmed in database")
        print(f"     _id: {final_record.get('_id')}")
        print(f"     announcementId: {final_record.get('announcementId')}")
        print(f"     userId: {final_record.get('userId')}")
        print(f"     readAt: {final_record.get('readAt')}")
    else:
        print(f"   ✗ ERROR: Record not found after insert!")
        return False
    
    # Verify user can retrieve it
    print(f"\n5. Verifying retrieval by userId...")
    user_reads = list(collection.find(
        {"userId": user_id},
        {"announcementId": 1, "_id": 0}
    ))
    ann_ids = [doc.get("announcementId") for doc in user_reads]
    
    print(f"   User {user_id} has {len(user_reads)} read receipts:")
    for aid in ann_ids:
        marker = "✓" if aid == announcement_id else " "
        print(f"     {marker} {aid}")
    
    if announcement_id in ann_ids:
        print(f"   ✓ Target announcement found in user's reads")
    else:
        print(f"   ✗ ERROR: Target announcement NOT in user's reads!")
        return False
    
    print(f"\n{'='*60}")
    print(f"✓ TEST PASSED - Mark as read works correctly!")
    print(f"{'='*60}\n")
    return True

if __name__ == "__main__":
    success = test_mark_read()
    exit(0 if success else 1)
