"""
Quick script to check and fix the specific "Test time" announcement
"""
from pymongo import MongoClient
from datetime import datetime, timezone
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client["suca"]

# Find the specific announcement from the screenshot
ann = db["announcements"].find_one({"announcementId": "ae734cc4-8c51-4194-a174-31c3309f13a7"})

if not ann:
    # Try by title
    ann = db["announcements"].find_one({"title": "Test time"})

if ann:
    print(f"\nFound announcement: {ann.get('title')}")
    print(f"  _id: {ann.get('_id')}")
    print(f"  announcementId: {ann.get('announcementId')}")
    print(f"  publishedAt: {ann.get('publishedAt')}")
    print(f"  publishedAt type: {type(ann.get('publishedAt'))}")
    
    if ann.get('publishedAt'):
        pa = ann['publishedAt']
        if isinstance(pa, datetime):
            print(f"  Has timezone info: {pa.tzinfo is not None}")
            if pa.tzinfo is None:
                # Fix it
                print(f"\n  ⚠️  Naive datetime detected - fixing...")
                aware_dt = pa.replace(tzinfo=timezone.utc)
                result = db["announcements"].update_one(
                    {"_id": ann["_id"]},
                    {"$set": {"publishedAt": aware_dt}}
                )
                print(f"  ✅ Updated publishedAt: {aware_dt}")
            else:
                print(f"  ✅ Already timezone-aware: {pa}")
                
    # Check read receipts for this announcement
    ann_id = ann.get('announcementId') or str(ann.get('_id'))
    reads = list(db["announcement_reads"].find({"announcementId": ann_id}))
    print(f"\n  Found {len(reads)} read receipts")
    
    for read in reads:
        if read.get('readAt'):
            ra = read['readAt']
            print(f"    ReadAt: {ra} (tzinfo: {ra.tzinfo if isinstance(ra, datetime) else 'N/A'})")
            if isinstance(ra, datetime) and ra.tzinfo is None:
                aware_dt = ra.replace(tzinfo=timezone.utc)
                db["announcement_reads"].update_one(
                    {"_id": read["_id"]},
                    {"$set": {"readAt": aware_dt}}
                )
                print(f"      ✅ Fixed to: {aware_dt}")
else:
    print("Announcement 'Test time' not found")
