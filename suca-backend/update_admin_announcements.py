"""
Update existing admin announcements to:
1. Use fixed userID A001
2. Make them visible to everyone (student, teacher, parent)
"""
from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)
db = client["suca"]

print("\n" + "="*60)
print("UPDATING ADMIN ANNOUNCEMENTS")
print("="*60)

# Find all announcements created by admin role
admin_announcements = list(db["announcements"].find({"createdByRole": "admin"}))

print(f"\nFound {len(admin_announcements)} admin announcements")

updated_count = 0
for ann in admin_announcements:
    updates = {}
    
    # Update createdByUserId to A001
    if ann.get("createdByUserId") != "A001":
        updates["createdByUserId"] = "A001"
    
    # Update visibleTo to include everyone
    visible_to = ann.get("visibleTo", [])
    if set(visible_to) != {"student", "teacher", "parent"}:
        updates["visibleTo"] = ["student", "teacher", "parent"]
    
    if updates:
        db["announcements"].update_one(
            {"_id": ann["_id"]},
            {"$set": updates}
        )
        print(f"✅ Updated {ann.get('title', 'Untitled')}")
        updated_count += 1

print(f"\n✅ Updated {updated_count} admin announcements")
print(f"   - createdByUserId: A001 (fixed admin ID)")
print(f"   - visibleTo: [student, teacher, parent] (visible to everyone)")
print("="*60)
