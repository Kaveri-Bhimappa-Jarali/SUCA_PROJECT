"""
Check what the API actually returns for the Test time announcement
"""
from pymongo import MongoClient
from datetime import datetime, timezone
from dotenv import load_dotenv
import os
import json
from bson import json_util

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client["suca"]

# Find the announcement
ann = db["announcements"].find_one({"announcementId": "ae734cc4-8c51-4194-a174-31c3309f13a7"})

if not ann:
    # Try finding by title
    ann = db["announcements"].find_one({"title": "Test time"})
    
if not ann:
    # Show recent announcements
    print("\nRecent announcements:")
    for a in db["announcements"].find().sort("_id", -1).limit(5):
        print(f"  - {a.get('title')} (ID: {a.get('announcementId')}, published: {a.get('publishedAt')})")

if ann:
    print("\n" + "="*60)
    print("DATABASE DOCUMENT")
    print("="*60)
    print(f"Title: {ann.get('title')}")
    print(f"AnnouncementId: {ann.get('announcementId')}")
    
    # Check all datetime fields
    for field in ['createdAt', 'updatedAt', 'publishedAt']:
        if field in ann:
            val = ann[field]
            print(f"\n{field}:")
            print(f"  Raw value: {val}")
            print(f"  Type: {type(val)}")
            if isinstance(val, datetime):
                print(f"  Has tzinfo: {val.tzinfo is not None}")
                print(f"  tzinfo: {val.tzinfo}")
                print(f"  ISO format: {val.isoformat()}")
                
    print("\n" + "="*60)
    print("JSON SERIALIZATION (what API returns)")
    print("="*60)
    
    # Simulate what FastAPI/pydantic returns
    ann_json = json.loads(json_util.dumps(ann))
    print(f"publishedAt in JSON: {ann_json.get('publishedAt')}")
    
    # Check read receipt
    reads = list(db["announcement_reads"].find({"announcementId": ann['announcementId']}))
    if reads:
        print("\n" + "="*60)
        print("READ RECEIPT")
        print("="*60)
        read = reads[0]
        ra = read.get('readAt')
        if ra:
            print(f"readAt: {ra}")
            print(f"  Type: {type(ra)}")
            if isinstance(ra, datetime):
                print(f"  Has tzinfo: {ra.tzinfo is not None}")
                print(f"  tzinfo: {ra.tzinfo}")
                print(f"  ISO format: {ra.isoformat()}")
else:
    print("Announcement not found")
