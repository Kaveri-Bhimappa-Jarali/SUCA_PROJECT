"""
Comprehensive verification and fix for announcement_reads collection
"""
from teacher_backend.db.mongodb import db
from collections import defaultdict

def verify_and_fix():
    collection = db["announcement_reads"]
    
    print("\n" + "="*60)
    print("ANNOUNCEMENT READS - COMPREHENSIVE VERIFICATION")
    print("="*60)
    
    # 1. Check indexes
    print("\n1. CHECKING INDEXES:")
    indexes = list(collection.list_indexes())
    has_compound_unique = False
    has_bad_single_unique = False
    
    for idx in indexes:
        key = idx.get('key', {})
        unique = idx.get('unique', False)
        print(f"   {idx['name']}: {dict(key)} (unique={unique})")
        
        # Check for compound unique index on (announcementId, userId)
        if unique and 'announcementId' in key and 'userId' in key and len(key) == 2:
            has_compound_unique = True
            print(f"   ✓ Found correct compound unique index: {idx['name']}")
        
        # Check for bad single-field unique index on announcementId
        if unique and 'announcementId' in key and len(key) == 1:
            has_bad_single_unique = True
            print(f"   ✗ ERROR: Found bad single-field unique index: {idx['name']}")
    
    if not has_compound_unique:
        print("\n   ✗ ERROR: Missing compound unique index on (announcementId, userId)")
        print("   Creating it now...")
        try:
            result = collection.create_index(
                [("announcementId", 1), ("userId", 1)],
                unique=True,
                name="announcementId_1_userId_1"
            )
            print(f"   ✓ Created: {result}")
        except Exception as e:
            print(f"   ✗ Failed to create index: {e}")
            return
    
    if has_bad_single_unique:
        print("\n   ✗ CRITICAL: Bad single-field unique index still exists!")
        print("   Run: db.announcement_reads.dropIndex('announcementId_1')")
        return
    
    # 2. Check for duplicate records (same announcementId + userId)
    print("\n2. CHECKING FOR DUPLICATE RECORDS:")
    all_docs = list(collection.find({}, {"_id": 1, "announcementId": 1, "userId": 1}))
    
    duplicates_map = defaultdict(list)
    for doc in all_docs:
        key = (doc.get("announcementId"), doc.get("userId"))
        duplicates_map[key].append(doc.get("_id"))
    
    duplicates = {k: v for k, v in duplicates_map.items() if len(v) > 1}
    
    if duplicates:
        print(f"   ✗ Found {len(duplicates)} duplicate combinations:")
        for (ann_id, user_id), doc_ids in duplicates.items():
            print(f"     - announcementId={ann_id}, userId={user_id}: {len(doc_ids)} records")
            # Keep the first, delete the rest
            for doc_id in doc_ids[1:]:
                print(f"       Deleting duplicate: {doc_id}")
                collection.delete_one({"_id": doc_id})
        print("   ✓ Duplicates cleaned")
    else:
        print("   ✓ No duplicates found")
    
    # 3. Check for records with missing fields
    print("\n3. CHECKING DATA INTEGRITY:")
    missing_ann_id = collection.count_documents({"announcementId": {"$exists": False}})
    missing_user_id = collection.count_documents({"userId": {"$exists": False}})
    null_ann_id = collection.count_documents({"announcementId": None})
    null_user_id = collection.count_documents({"userId": None})
    
    if missing_ann_id or null_ann_id:
        print(f"   ✗ Records with missing/null announcementId: {missing_ann_id + null_ann_id}")
    else:
        print("   ✓ All records have announcementId")
    
    if missing_user_id or null_user_id:
        print(f"   ✗ Records with missing/null userId: {missing_user_id + null_user_id}")
    else:
        print("   ✓ All records have userId")
    
    # 4. Sample data check
    print("\n4. SAMPLE DATA (first 10 records):")
    sample = list(collection.find({}).limit(10))
    for doc in sample:
        print(f"   announcementId={doc.get('announcementId')}, userId={doc.get('userId')}")
    
    # 5. Count by user
    print("\n5. RECORDS BY USER (top 5):")
    pipeline = [
        {"$group": {"_id": "$userId", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]
    user_counts = list(collection.aggregate(pipeline))
    for item in user_counts:
        print(f"   userId={item['_id']}: {item['count']} reads")
    
    # 6. Total count
    total = collection.count_documents({})
    print(f"\n6. TOTAL RECORDS: {total}")
    
    print("\n" + "="*60)
    print("VERIFICATION COMPLETE")
    print("="*60)
    
    if has_compound_unique and not has_bad_single_unique and not duplicates:
        print("\n✓ ALL CHECKS PASSED - System is production ready!")
    else:
        print("\n✗ ISSUES FOUND - Review output above")

if __name__ == "__main__":
    verify_and_fix()
