"""
Fix announcement_reads indexes - drop single-field unique index and create compound index
"""
from teacher_backend.db.mongodb import db

def fix_indexes():
    collection = db["announcement_reads"]
    
    # List existing indexes
    print("\n=== EXISTING INDEXES ===")
    indexes = list(collection.list_indexes())
    for idx in indexes:
        print(f"  {idx['name']}: {idx.get('key', {})} (unique={idx.get('unique', False)})")
    
    # Find and drop incorrect single-field unique index on announcementId
    print("\n=== DROPPING INCORRECT INDEXES ===")
    for idx in indexes:
        if idx['name'] != '_id_':
            key = idx.get('key', {})
            # If it's a single-field index on announcementId with unique=True
            if len(key) == 1 and 'announcementId' in key and idx.get('unique'):
                print(f"  Dropping incorrect unique index: {idx['name']}")
                collection.drop_index(idx['name'])
                print(f"  ✓ Dropped {idx['name']}")
    
    # Create compound unique index on (announcementId, userId)
    print("\n=== CREATING COMPOUND UNIQUE INDEX ===")
    try:
        result = collection.create_index(
            [("announcementId", 1), ("userId", 1)],
            unique=True,
            name="announcementId_1_userId_1"
        )
        print(f"  ✓ Created compound index: {result}")
    except Exception as e:
        print(f"  Error creating index: {e}")
    
    # List final indexes
    print("\n=== FINAL INDEXES ===")
    indexes = list(collection.list_indexes())
    for idx in indexes:
        print(f"  {idx['name']}: {idx.get('key', {})} (unique={idx.get('unique', False)})")
    
    print("\n✓ Index fix complete!")

if __name__ == "__main__":
    fix_indexes()
