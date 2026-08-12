


import io
import json
from pathlib import Path
import pdfplumber
 
 
def clean_text(text):
    """Aggressively clean text - removes ALL whitespace variations"""
    if text is None or text == "":
        return ""
   
    text = str(text)
   
    # Replace ALL possible newline characters
    text = text.replace('\\n', ' ')
    text = text.replace('\n', ' ')
    text = text.replace('\\r', ' ')
    text = text.replace('\r', ' ')
    text = text.replace('\t', ' ')
    text = text.replace('\f', ' ')
    text = text.replace('\v', ' ')
   
    # Remove multiple spaces
    while '  ' in text:
        text = text.replace('  ', ' ')
   
    return text.strip()
 
 
def deep_clean_data(data):
    """Recursively clean all strings in a data structure"""
    if isinstance(data, dict):
        return {clean_text(k) if isinstance(k, str) else k: deep_clean_data(v)
                for k, v in data.items()}
    elif isinstance(data, list):
        return [deep_clean_data(item) for item in data]
    elif isinstance(data, str):
        return clean_text(data)
    else:
        return data
 
 
def save_to_multiple_locations(data, output_paths):
    """Save JSON data to multiple file locations"""
    saved_files = []
    errors = []
   
    for output_path in output_paths:
        try:
            output_path = Path(output_path)
            # Create parent directories if they don't exist
            output_path.parent.mkdir(parents=True, exist_ok=True)
           
            with open(output_path, "w", encoding="utf-8") as f:
                json.dump(data, f, indent=2, ensure_ascii=False)
           
            saved_files.append(str(output_path))
            print(f"  ✅ Saved to: {output_path}")
        except Exception as e:
            error_msg = f"Failed to save to {output_path}: {str(e)}"
            errors.append(error_msg)
            print(f"   {error_msg}")
   
    return saved_files, errors
 
 
def parse_pdf(contents: bytes, filename: str):
    """Parse PDF bytes and extract subjects with units"""
    subjects_data = []
 
    try:
        with pdfplumber.open(io.BytesIO(contents)) as pdf:
            print(f"📄 Processing {filename} - Total pages: {len(pdf.pages)}")
           
            for page_num, page in enumerate(pdf.pages, 1):
                print(f"  📃 Page {page_num}...")
                tables = page.extract_tables()
               
                for table_num, table in enumerate(tables, 1):
                    if not table:
                        continue
 
                    print(f"    🔍 Table {table_num} ({len(table)} rows)")
                   
                    # Find subject header
                    header_row_idx = None
                    for idx in range(min(3, len(table))):
                        if table[idx] and table[idx][0]:
                            first_cell = clean_text(str(table[idx][0])).lower()
                            if 'subject' in first_cell:
                                header_row_idx = idx
                                break
                   
                    if header_row_idx is None:
                        continue
 
                    # Process data rows
                    for row in table[header_row_idx + 1:]:
                        if not row or not row[0]:
                            continue
                       
                        subject = clean_text(row[0])
                        if subject.lower() in ['subject', 'subjects', '']:
                            continue
 
                        for unit_raw in row[1:]:
                            if unit_raw and str(unit_raw).strip():
                                unit = clean_text(unit_raw)
                                if unit and unit.lower() not in ['unit', 'units', '']:
                                    subjects_data.append({
                                        "subject": subject,
                                        "unit": unit
                                    })
                                    print(f"      → {subject}: {unit[:40]}...")
                           
    except Exception as e:
        print(f"Error: {e}")
        import traceback
        traceback.print_exc()
        return []
 
    subjects_data = deep_clean_data(subjects_data)
    print(f"✅ Total: {len(subjects_data)} subject-unit pairs")
    return subjects_data
 
 
def extract_subjects_and_units(pdf_path, output_json, additional_paths=None):
    """
    Extract subjects and units from PDF and save to JSON.
   
    Args:
        pdf_path: Path to the PDF file
        output_json: Primary output path
        additional_paths: List of additional paths to save the same data
       
    Returns: {"subjects": [{"name": "...", "units": [...]}, ...]}
    """
    subjects_dict = {}
 
    try:
        with pdfplumber.open(pdf_path) as pdf:
            print(f"\n{'='*70}")
            print(f" PROCESSING: {pdf_path}")
            print(f"{'='*70}")
            print(f"Total pages: {len(pdf.pages)}\n")
           
            for page_num, page in enumerate(pdf.pages, 1):
                print(f" PAGE {page_num}")
                print("-" * 70)
               
                tables = page.extract_tables()
               
                if not tables:
                    print(f"   No tables found\n")
                    continue
               
                print(f"  Found {len(tables)} table(s)\n")
               
                for table_num, table in enumerate(tables, 1):
                    if not table:
                        continue
                   
                    print(f"   TABLE {table_num} - {len(table)} total rows")
                   
                    # Find subject header (check first 3 rows)
                    header_row_idx = None
                    for idx in range(min(3, len(table))):
                        if table[idx] and len(table[idx]) > 0 and table[idx][0]:
                            first_cell = clean_text(str(table[idx][0])).lower()
                            print(f"    Row {idx} first cell: '{first_cell[:30]}'")
                            if 'subject' in first_cell:
                                header_row_idx = idx
                                print(f"    ✓ Found 'subject' header at row {idx}")
                                break
                   
                    # NEW: If no header found but table looks valid, treat all rows as data
                    if header_row_idx is None:
                        # Check if this looks like a data table (has multiple columns)
                        if len(table) > 0 and table[0] and len(table[0]) >= 2:
                            # Check if first cell is NOT a header keyword
                            first_cell = clean_text(str(table[0][0])).lower()
                            if first_cell not in ['subject', 'subjects', 'unit', '']:
                                print(f"    ⚡ No header but looks like data - treating all rows as data")
                                data_start_idx = 0  # Start from row 0
                            else:
                                print(f"    ✗ No subject header found - SKIPPING\n")
                                continue
                        else:
                            print(f"    ✗ No subject header found - SKIPPING\n")
                            continue
                    else:
                        # Calculate data rows
                        data_start_idx = header_row_idx + 1
                   
                    data_rows_count = len(table) - data_start_idx
                    print(f"    ✓ Processing {data_rows_count} data rows (from row {data_start_idx})\n")
                   
                    # Process each data row
                    rows_processed = 0
                    for row_idx, row in enumerate(table[data_start_idx:], data_start_idx):
                        if not row:
                            continue
                       
                        # Check if row has content
                        if not row[0] or not str(row[0]).strip():
                            continue
 
                        # Clean subject name
                        subject_raw = clean_text(row[0])
                        if subject_raw.lower() in ["subject", "subjects", ""]:
                            continue
 
                        # Clean all units
                        units = []
                        for col_idx, u in enumerate(row[1:], 1):
                            if u and str(u).strip():
                                cleaned = clean_text(u)
                                # Skip unit labels
                                if cleaned and not cleaned.lower().startswith('unit'):
                                    units.append(cleaned)
 
                        if subject_raw and units:
                            rows_processed += 1
                            # Merge with existing or create new
                            if subject_raw in subjects_dict:
                                print(f"      🔄 Merging: {subject_raw} (+{len(units)} units)")
                                for unit in units:
                                    if unit not in subjects_dict[subject_raw]:
                                        subjects_dict[subject_raw].append(unit)
                            else:
                                print(f"      ✓ Added: {subject_raw} ({len(units)} units)")
                                subjects_dict[subject_raw] = units
                   
                    print(f"    → Processed {rows_processed} valid rows\n")
 
        # Convert to list format
        subjects_data = {
            "subjects": [
                {"name": subject, "units": units}
                for subject, units in subjects_dict.items()
            ]
        }
 
        # Deep clean
        subjects_data = deep_clean_data(subjects_data)
 
        # Prepare all output paths
        all_paths = [output_json]
        if additional_paths:
            all_paths.extend(additional_paths)
 
        # Save to all locations
        print(f"\n{'='*70}")
        print(f" SAVING TO MULTIPLE LOCATIONS")
        print(f"{'='*70}")
        saved_files, errors = save_to_multiple_locations(subjects_data, all_paths)
 
        print(f"\n{'='*70}")
        print(f"✅ SUCCESS!")
        print(f"{'='*70}")
        print(f"Total unique subjects extracted: {len(subjects_data['subjects'])}")
        print(f"Saved to {len(saved_files)} location(s)")
        if errors:
            print(f"⚠️  {len(errors)} error(s) occurred:")
            for err in errors:
                print(f"   - {err}")
        print()
       
        print(" SUMMARY:")
        print("-" * 70)
        for idx, subject_entry in enumerate(subjects_data['subjects'], 1):
            print(f"{idx:2}. {subject_entry['name']:<45} ({len(subject_entry['units'])} units)")
        print(f"{'='*70}\n")
       
        return subjects_data
   
    except Exception as e:
        print(f"\n ERROR: {e}")
        import traceback
        traceback.print_exc()
        return {"subjects": []}
 
 
if __name__ == "__main__":
    # Assuming this script is somewhere inside the suca-backend directory
    # We'll use relative paths from the script's location
   
    script_dir = Path(__file__).resolve().parent
   
    # Navigate to suca-backend root and define both paths
    # Adjust parents[] index based on where this script is located
    suca_backend_root = script_dir.parent  # Adjust this based on your script location
   
    # Two topics.json locations (relative)
    path1 = suca_backend_root / "student_backend" / "app" / "topics.json"
    path2 = suca_backend_root / "topics.json"
   
    print(f" Script location: {script_dir}")
    print(f" Backend root: {suca_backend_root}")
    print(f" Path 1: {path1}")
    print(f" Path 2: {path2}\n")
   
    extract_subjects_and_units(
        pdf_path="Syllabus.pdf",
        output_json=str(path1),  # Primary location
        additional_paths=[str(path2)]  # Secondary location
    )