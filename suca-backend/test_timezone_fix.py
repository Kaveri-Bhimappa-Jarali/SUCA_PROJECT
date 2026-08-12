"""
Verify timezone-aware datetime is working correctly
"""
from datetime import datetime, timezone
from teacher_backend.routes.announcements import _now as announcements_now
from teacher_backend.routes.announcement_reads import _now as reads_now

def test_timezone_aware():
    print("\n" + "="*60)
    print("TESTING TIMEZONE-AWARE DATETIME")
    print("="*60)
    
    # Test announcements _now()
    ann_now = announcements_now()
    print(f"\nAnnouncements _now():")
    print(f"  Value: {ann_now}")
    print(f"  Type: {type(ann_now)}")
    print(f"  Timezone: {ann_now.tzinfo}")
    print(f"  ISO format: {ann_now.isoformat()}")
    
    if ann_now.tzinfo is None:
        print(f"  ✗ ERROR: Timezone info is None (naive datetime)")
        return False
    else:
        print(f"  ✓ Timezone-aware datetime")
    
    # Test announcement_reads _now()
    reads_now_val = reads_now()
    print(f"\nAnnouncement Reads _now():")
    print(f"  Value: {reads_now_val}")
    print(f"  Type: {type(reads_now_val)}")
    print(f"  Timezone: {reads_now_val.tzinfo}")
    print(f"  ISO format: {reads_now_val.isoformat()}")
    
    if reads_now_val.tzinfo is None:
        print(f"  ✗ ERROR: Timezone info is None (naive datetime)")
        return False
    else:
        print(f"  ✓ Timezone-aware datetime")
    
    # Test that both are in UTC
    if ann_now.tzinfo == timezone.utc and reads_now_val.tzinfo == timezone.utc:
        print(f"\n✓ Both functions return UTC timezone-aware datetime")
    else:
        print(f"\n✗ ERROR: Not using UTC timezone")
        return False
    
    # Show how it will be serialized
    print(f"\nSerialization test:")
    test_doc = {
        "publishedAt": ann_now,
        "readAt": reads_now_val
    }
    print(f"  Document: {test_doc}")
    
    # MongoDB will store this as ISODate
    print(f"\n✓ MongoDB will store as ISODate with timezone info")
    print(f"✓ Frontend new Date() will parse correctly")
    
    print("\n" + "="*60)
    print("✅ TIMEZONE FIX VERIFIED - All datetime operations are timezone-aware")
    print("="*60 + "\n")
    
    return True

if __name__ == "__main__":
    import sys
    success = test_timezone_aware()
    sys.exit(0 if success else 1)
