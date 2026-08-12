from pymongo import MongoClient
from dotenv import load_dotenv
import os
from datetime import datetime, timezone

load_dotenv()
client = MongoClient(os.getenv('MONGO_URI'))
db = client['suca']

print("\n" + "="*60)
print("FIXING ALL ANNOUNCEMENTS WITH NAIVE DATETIME")
print("="*60)

# Find all announcements with publishedAt
count = 0
for ann in db['announcements'].find({'publishedAt': {'$ne': None}}):
    pa = ann.get('publishedAt')
    if isinstance(pa, datetime) and pa.tzinfo is None:
        aware = pa.replace(tzinfo=timezone.utc)
        db['announcements'].update_one(
            {'_id': ann['_id']},
            {'$set': {'publishedAt': aware}}
        )
        print(f"✅ Fixed {ann.get('title')}: {pa} -> {aware}")
        count += 1
        
# Fix createdAt and updatedAt too
for ann in db['announcements'].find():
    updates = {}
    for field in ['createdAt', 'updatedAt']:
        val = ann.get(field)
        if isinstance(val, datetime) and val.tzinfo is None:
            updates[field] = val.replace(tzinfo=timezone.utc)
    
    if updates:
        db['announcements'].update_one({'_id': ann['_id']}, {'$set': updates})
        count += 1

print(f"\n✅ Fixed {count} datetime fields in announcements")

# Fix read receipts
print("\nFixing read receipts...")
read_count = 0
for read in db['announcement_reads'].find():
    ra = read.get('readAt')
    if isinstance(ra, datetime) and ra.tzinfo is None:
        aware = ra.replace(tzinfo=timezone.utc)
        db['announcement_reads'].update_one(
            {'_id': read['_id']},
            {'$set': {'readAt': aware}}
        )
        read_count += 1

print(f"✅ Fixed {read_count} read receipts")

print("\n" + "="*60)
print("DONE - All datetime fields now have timezone info")
print("="*60)
