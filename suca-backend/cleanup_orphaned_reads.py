"""
Clean up orphaned read receipts
"""
from teacher_backend.db.mongodb import db

def cleanup_orphaned_reads():
    print("\n" + "="*60)
    print("CLEANING ORPHANED READ RECEIPTS")
    print("="*60)
    
    # Get all valid announcement IDs
    valid_ann_ids = set()
    for doc in db["announcements"].find({}, {"announcementId": 1, "_id": 1}):
        if doc.get("announcementId"):
            valid_ann_ids.add(doc.get("announcementId"))
        valid_ann_ids.add(str(doc.get("_id")))
    
    print(f"\nValid announcement IDs: {len(valid_ann_ids)}")
    
    # Find orphaned reads
    all_reads = list(db["announcement_reads"].find({}, {"_id": 1, "announcementId": 1, "userId": 1}))
    orphaned = []
    
    for read in all_reads:
        if read.get("announcementId") not in valid_ann_ids:
            orphaned.append(read)
    
    print(f"Orphaned read receipts found: {len(orphaned)}")
    
    if orphaned:
        print("\nOrphaned receipts:")
        for read in orphaned:
            print(f"  - announcementId={read.get('announcementId')}, userId={read.get('userId')}")
        
        response = input("\nDelete these orphaned receipts? (yes/no): ")
        if response.lower() == "yes":
            result = db["announcement_reads"].delete_many({
                "_id": {"$in": [r["_id"] for r in orphaned]}
            })
            print(f"\n✓ Deleted {result.deleted_count} orphaned read receipts")
        else:
            print("\n✗ Cleanup cancelled")
    else:
        print("\n✓ No orphaned read receipts found")
    
    print("\n" + "="*60)

if __name__ == "__main__":
    cleanup_orphaned_reads()
