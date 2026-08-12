"""
Migrate existing naive datetime values in MongoDB to timezone-aware datetimes.

This script updates all datetime fields in the announcements and announcement_reads
collections that are currently stored as naive datetime (without timezone info)
to timezone-aware datetime with UTC timezone.
"""

from pymongo import MongoClient
from datetime import datetime, timezone
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# MongoDB connection
MONGO_URI = os.getenv("MONGO_URI")
if not MONGO_URI:
    raise RuntimeError("❌ MONGO_URI missing in environment variables")

client = MongoClient(MONGO_URI)
db = client["suca"]

def migrate_collection(collection_name: str, datetime_fields: list):
    """
    Migrate datetime fields in a collection from naive to timezone-aware.
    
    Args:
        collection_name: Name of the collection
        datetime_fields: List of field names that contain datetime values
    """
    collection = db[collection_name]
    
    print(f"\n{'='*60}")
    print(f"Migrating collection: {collection_name}")
    print(f"DateTime fields: {datetime_fields}")
    print(f"{'='*60}")
    
    # Find all documents
    docs = list(collection.find({}))
    total_docs = len(docs)
    updated_count = 0
    
    print(f"Found {total_docs} documents")
    
    for doc in docs:
        needs_update = False
        updates = {}
        
        for field in datetime_fields:
            if field in doc and doc[field] is not None:
                value = doc[field]
                
                # Check if it's a datetime without timezone info (naive)
                if isinstance(value, datetime):
                    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
                        # Convert naive datetime to timezone-aware (assume it was UTC)
                        aware_dt = value.replace(tzinfo=timezone.utc)
                        updates[field] = aware_dt
                        needs_update = True
                        print(f"  Doc {doc.get('_id')}: {field} {value} -> {aware_dt}")
        
        # Update the document if needed
        if needs_update:
            result = collection.update_one(
                {"_id": doc["_id"]},
                {"$set": updates}
            )
            if result.modified_count > 0:
                updated_count += 1
    
    print(f"\n✅ Updated {updated_count}/{total_docs} documents in {collection_name}")
    return updated_count

def main():
    print("\n" + "="*60)
    print("DATETIME MIGRATION TO TIMEZONE-AWARE")
    print("="*60)
    print("\nThis script will update all naive datetime values to timezone-aware UTC.")
    print("Naive datetime values will be interpreted as UTC and given timezone info.")
    
    input("\nPress Enter to continue or Ctrl+C to cancel...")
    
    total_updated = 0
    
    # Migrate announcements collection
    total_updated += migrate_collection(
        "announcements",
        ["createdAt", "updatedAt", "publishedAt"]
    )
    
    # Migrate announcement_reads collection
    total_updated += migrate_collection(
        "announcement_reads",
        ["readAt"]
    )
    
    # Migrate test_results collection (if needed)
    total_updated += migrate_collection(
        "test_results",
        ["submittedAt", "createdAt"]
    )
    
    # Migrate upload_logs collection (if needed)
    total_updated += migrate_collection(
        "upload_logs",
        ["createdAt", "updatedAt"]
    )
    
    print("\n" + "="*60)
    print(f"✅ MIGRATION COMPLETE - Total documents updated: {total_updated}")
    print("="*60)
    print("\nAll datetime fields are now timezone-aware with UTC timezone.")
    print("The frontend will now display times correctly in the user's local timezone.")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n❌ Migration cancelled by user")
    except Exception as e:
        print(f"\n\n❌ Migration failed: {e}")
        import traceback
        traceback.print_exc()
