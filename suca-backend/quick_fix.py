from pymongo import MongoClient
from dotenv import load_dotenv
import os
from datetime import datetime, timezone

load_dotenv()
client = MongoClient(os.getenv('MONGO_URI'))
db = client['suca']

# Find by the UUID announcementId from screenshot
ann = db['announcements'].find_one({'announcementId': 'ae734cc4-8c51-4194-a174-31c3309f13a7'})

if ann:
    print(f"\nFound: {ann.get('title')}")
    pa = ann.get('publishedAt')
    print(f"publishedAt: {pa}")
    print(f"Type: {type(pa)}")
    if isinstance(pa, datetime):
        print(f"Has timezone: {pa.tzinfo is not None}")
        print(f"Timezone: {pa.tzinfo}")
        print(f"ISO: {pa.isoformat()}")
        
        # If it doesn't have timezone, add it
        if pa.tzinfo is None:
            aware = pa.replace(tzinfo=timezone.utc)
            print(f"\nFIXING: {pa} -> {aware}")
            db['announcements'].update_one(
                {'_id': ann['_id']},
                {'$set': {'publishedAt': aware}}
            )
            print("✅ Updated!")
else:
    print("Not found by UUID, searching...")
    recent = list(db['announcements'].find().sort('_id', -1).limit(3))
    for a in recent:
        print(f"  {a.get('title')} - {a.get('announcementId')}")
