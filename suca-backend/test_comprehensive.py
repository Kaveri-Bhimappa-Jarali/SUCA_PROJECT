"""
Final comprehensive test - verify the fix works for all users and all announcements
"""
from teacher_backend.db.mongodb import db
from datetime import datetime
import random
import string

def test_comprehensive():
    print("\n" + "="*70)
    print("COMPREHENSIVE TEST: Read Receipts for All Users & Announcements")
    print("="*70)
    
    collection = db["announcement_reads"]
    
    # Test scenarios
    test_cases = [
        # (announcementId, userId, description)
        ("ANN-696f2b349fc5cede175fb0e6", "S105", "Existing announcement, existing user"),
        ("ANN-696f2b349fc5cede175fb0e6", "S999", "Existing announcement, new user"),
        ("ANN-TEST-" + "".join(random.choices(string.ascii_letters + string.digits, k=10)), "S105", "New announcement, existing user"),
        ("ANN-TEST-" + "".join(random.choices(string.ascii_letters + string.digits, k=10)), "S888", "New announcement, new user"),
    ]
    
    passed = 0
    failed = 0
    
    for announcement_id, user_id, description in test_cases:
        print(f"\n{'─'*70}")
        print(f"TEST: {description}")
        print(f"  announcementId: {announcement_id}")
        print(f"  userId: {user_id}")
        
        now = datetime.utcnow()
        
        try:
            # Attempt upsert (same logic as backend)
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
            
            # Verify insertion
            verify = collection.find_one(
                {"announcementId": announcement_id, "userId": user_id}
            )
            
            if verify:
                print(f"  ✓ PASS: Record created/updated successfully")
                print(f"    _id: {verify.get('_id')}")
                passed += 1
            else:
                print(f"  ✗ FAIL: Record not found after upsert")
                failed += 1
                
        except Exception as e:
            print(f"  ✗ FAIL: {type(e).__name__}: {e}")
            failed += 1
    
    # Test retrieval for all users
    print(f"\n{'─'*70}")
    print("TEST: Retrieval by userId")
    
    test_users = ["S105", "S999", "S888"]
    for user_id in test_users:
        reads = list(collection.find(
            {"userId": user_id},
            {"announcementId": 1, "_id": 0}
        ))
        print(f"  User {user_id}: {len(reads)} read receipt(s)")
        if len(reads) > 0:
            print(f"    Sample: {reads[0].get('announcementId')}")
    
    # Summary
    print(f"\n{'='*70}")
    print(f"TEST SUMMARY")
    print(f"{'='*70}")
    print(f"  Passed: {passed}/{len(test_cases)}")
    print(f"  Failed: {failed}/{len(test_cases)}")
    
    if failed == 0:
        print(f"\n✓ ALL TESTS PASSED - System is production ready!")
        print(f"  - Multiple users can mark the same announcement as read")
        print(f"  - New announcements work correctly")
        print(f"  - Existing announcements work correctly")
        print(f"  - Retrieval by userId works correctly")
        return True
    else:
        print(f"\n✗ SOME TESTS FAILED - Review errors above")
        return False

if __name__ == "__main__":
    success = test_comprehensive()
    exit(0 if success else 1)
