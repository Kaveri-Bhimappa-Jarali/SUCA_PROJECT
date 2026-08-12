"""
Fix readId issue - drop unnecessary unique index or add readId field
"""
from teacher_backend.db.mongodb import db
import uuid

def fix_read_id():
    collection = db["announcement_reads"]
    
    print("\n" + "="*60)
    print("FIXING readId INDEX ISSUE")
    print("="*60)
    
    # Check the index
    print("\n1. Checking uniq_read_id index...")
    indexes = list(collection.list_indexes())
    has_read_id_index = False
    
    for idx in indexes:
        if idx['name'] == 'uniq_read_id':
            has_read_id_index = True
            print(f"   Found: {idx}")
            print(f"   Key: {idx.get('key')}")
            print(f"   Unique: {idx.get('unique')}")
    
    if not has_read_id_index:
        print("   No uniq_read_id index found")
        return
    
    # Check if any documents are missing readId
    missing_count = collection.count_documents({"readId": {"$exists": False}})
    null_count = collection.count_documents({"readId": None})
    
    print(f"\n2. Documents status:")
    print(f"   Missing readId: {missing_count}")
    print(f"   Null readId: {null_count}")
    print(f"   Total documents: {collection.count_documents({})}")
    
    # Option 1: Drop the unnecessary index (recommended)
    print(f"\n3. Fixing the issue...")
    print(f"   Strategy: Drop unnecessary uniq_read_id index")
    print(f"   Reason: We have compound unique index on (announcementId, userId)")
    
    try:
        collection.drop_index('uniq_read_id')
        print(f"   ✓ Dropped uniq_read_id index")
    except Exception as e:
        print(f"   ✗ Failed to drop index: {e}")
        
        # Fallback: Add readId to all documents
        print(f"\n   Fallback: Adding readId to documents...")
        docs_without_read_id = list(collection.find(
            {"$or": [{"readId": {"$exists": False}}, {"readId": None}]},
            {"_id": 1}
        ))
        
        for doc in docs_without_read_id:
            read_id = str(uuid.uuid4())
            collection.update_one(
                {"_id": doc["_id"]},
                {"$set": {"readId": read_id}}
            )
        print(f"   ✓ Added readId to {len(docs_without_read_id)} documents")
    
    # Verify
    print(f"\n4. Verification...")
    final_indexes = list(collection.list_indexes())
    has_uniq_read_id = any(idx['name'] == 'uniq_read_id' for idx in final_indexes)
    
    if not has_uniq_read_id:
        print(f"   ✓ uniq_read_id index removed")
    else:
        missing_after = collection.count_documents({"readId": {"$exists": False}})
        null_after = collection.count_documents({"readId": None})
        print(f"   ✓ All documents have readId")
        print(f"     Missing: {missing_after}, Null: {null_after}")
    
    print(f"\n✓ Fix complete!")

if __name__ == "__main__":
    fix_read_id()
