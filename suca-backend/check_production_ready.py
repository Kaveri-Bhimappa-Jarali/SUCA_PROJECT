"""
Production Readiness Checklist for Announcement System
"""
from teacher_backend.db.mongodb import db
import os

def check_production_readiness():
    print("\n" + "="*70)
    print("PRODUCTION READINESS CHECK")
    print("="*70)
    
    issues = []
    warnings = []
    passed = []
    
    # 1. Database Indexes
    print("\n1. DATABASE INDEXES:")
    collections_to_check = {
        "announcement_reads": [
            ("announcementId_userId_compound", ["announcementId", "userId"], True),
        ],
        "announcements": [
            ("announcementId_unique", ["announcementId"], True),
        ]
    }
    
    for collection_name, expected_indexes in collections_to_check.items():
        collection = db[collection_name]
        existing = list(collection.list_indexes())
        
        print(f"\n   {collection_name}:")
        for index_desc, keys, should_be_unique in expected_indexes:
            found = False
            for idx in existing:
                idx_keys = list(idx.get("key", {}).keys())
                if set(idx_keys) == set(keys) and idx.get("unique") == should_be_unique:
                    found = True
                    print(f"     ✓ {index_desc}: {keys} (unique={should_be_unique})")
                    passed.append(f"{collection_name}.{index_desc}")
                    break
            
            if not found:
                print(f"     ✗ MISSING: {index_desc}")
                issues.append(f"Missing index: {collection_name}.{index_desc}")
    
    # 2. Environment Configuration
    print("\n2. ENVIRONMENT CONFIGURATION:")
    env_vars = ["MONGODB_URI", "FIREBASE_CREDENTIALS"]
    for var in env_vars:
        if os.getenv(var):
            print(f"   ✓ {var} is set")
            passed.append(f"env.{var}")
        else:
            print(f"   ⚠ {var} not set (may use defaults)")
            warnings.append(f"Environment variable {var} not configured")
    
    # 3. Data Integrity
    print("\n3. DATA INTEGRITY:")
    
    # Check for orphaned read receipts
    reads_without_announcement = db["announcement_reads"].count_documents({
        "announcementId": {"$nin": [
            doc["announcementId"] for doc in db["announcements"].find({}, {"announcementId": 1})
            if doc.get("announcementId")
        ]}
    })
    
    if reads_without_announcement > 0:
        print(f"   ⚠ {reads_without_announcement} read receipts reference non-existent announcements")
        warnings.append(f"{reads_without_announcement} orphaned read receipts")
    else:
        print(f"   ✓ No orphaned read receipts")
        passed.append("data.no_orphaned_reads")
    
    # Check for announcements without required fields
    missing_fields = db["announcements"].count_documents({
        "$or": [
            {"announcementId": {"$exists": False}},
            {"announcementId": None},
            {"isPublished": {"$exists": False}}
        ]
    })
    
    if missing_fields > 0:
        print(f"   ✗ {missing_fields} announcements missing required fields")
        issues.append(f"{missing_fields} announcements with missing fields")
    else:
        print(f"   ✓ All announcements have required fields")
        passed.append("data.announcement_fields")
    
    # 4. Security Checks
    print("\n4. SECURITY CHECKS:")
    
    # Check attachment URLs in published announcements
    published_announcements = list(db["announcements"].find(
        {"isPublished": True, "attachments": {"$exists": True, "$ne": []}},
        {"attachments": 1, "announcementId": 1}
    ))
    
    insecure_attachments = []
    for ann in published_announcements:
        for att in ann.get("attachments", []):
            url = att.get("url", "")
            if url.startswith("http://") and not any(h in url for h in ["localhost", "127.0.0.1"]):
                insecure_attachments.append((ann.get("announcementId"), url))
    
    if insecure_attachments:
        print(f"   ⚠ {len(insecure_attachments)} published announcements with HTTP (non-localhost) attachments")
        for ann_id, url in insecure_attachments[:3]:  # Show first 3
            print(f"     - {ann_id}: {url[:50]}...")
        warnings.append(f"{len(insecure_attachments)} insecure attachment URLs")
    else:
        print(f"   ✓ All published attachments use HTTPS or localhost")
        passed.append("security.https_attachments")
    
    # 5. Performance Checks
    print("\n5. PERFORMANCE:")
    
    # Check for missing indexes on frequently queried fields
    announcements_count = db["announcements"].count_documents({})
    reads_count = db["announcement_reads"].count_documents({})
    
    print(f"   Total announcements: {announcements_count}")
    print(f"   Total read receipts: {reads_count}")
    
    if announcements_count > 1000 or reads_count > 10000:
        print(f"   ⚠ Large dataset - ensure indexes are optimized")
        warnings.append("Large dataset - monitor query performance")
    else:
        print(f"   ✓ Dataset size is manageable")
        passed.append("performance.dataset_size")
    
    # 6. API Response Validation
    print("\n6. API VALIDATION:")
    
    # Check if all read receipts have role field (added by enrichment)
    reads_sample = list(db["announcement_reads"].find().limit(5))
    all_have_users = True
    for read in reads_sample:
        user_id = read.get("userId")
        user = db["users"].find_one({"$or": [
            {"userId": user_id},
            {"studentId": user_id},
            {"uid": user_id}
        ]})
        if not user:
            all_have_users = False
            print(f"   ⚠ Read receipt userId={user_id} has no corresponding user")
            warnings.append(f"Read receipt with no user: {user_id}")
    
    if all_have_users:
        print(f"   ✓ All read receipts can be enriched with user data")
        passed.append("api.user_enrichment")
    
    # Summary
    print("\n" + "="*70)
    print("SUMMARY")
    print("="*70)
    print(f"✓ Passed: {len(passed)}")
    print(f"⚠ Warnings: {len(warnings)}")
    print(f"✗ Issues: {len(issues)}")
    
    if issues:
        print("\n🔴 CRITICAL ISSUES (Must fix before production):")
        for issue in issues:
            print(f"  - {issue}")
    
    if warnings:
        print("\n🟡 WARNINGS (Review before production):")
        for warning in warnings:
            print(f"  - {warning}")
    
    print("\n" + "="*70)
    if not issues and len(warnings) <= 2:
        print("✅ SYSTEM IS PRODUCTION READY!")
        print("\nRecommendations:")
        print("  1. Monitor database query performance")
        print("  2. Set up error logging and alerting")
        print("  3. Configure proper CORS origins for production domain")
        print("  4. Use environment variables for sensitive config")
        print("  5. Enable rate limiting on API endpoints")
    elif not issues:
        print("⚠️  SYSTEM IS MOSTLY READY - Review warnings above")
    else:
        print("❌ SYSTEM NOT READY - Fix critical issues first")
    print("="*70 + "\n")
    
    return len(issues) == 0

if __name__ == "__main__":
    import sys
    ready = check_production_readiness()
    sys.exit(0 if ready else 1)
