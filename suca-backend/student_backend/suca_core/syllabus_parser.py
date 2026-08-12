# import json

# import pdfplumber


# def extract_subjects_and_units(pdf_path, output_json):
#     subjects_data = {"subjects": []}

#     with pdfplumber.open(pdf_path) as pdf:
#         for page in pdf.pages:
#             tables = page.extract_tables()
#             for table in tables:
#                 for row in table:
#                     if not row or len(row) < 2:
#                         continue

#                     subject_raw = row[0]
#                     units_raw = row[1:]

#                     if not subject_raw:
#                         continue

#                     # Clean subject and unit strings
#                     subject = subject_raw.replace("\n", " ").strip()

#                     # Skip header row like 'subject'
#                     if subject.lower() == "subject":
#                         continue

#                     units = [unit.replace("\n", " ").strip() for unit in units_raw if unit and unit.strip()]

#                     if subject and units:
#                         subjects_data["subjects"].append({
#                             "name": subject,
#                             "units": units
#                         })

#     with open(output_json, "w", encoding="utf-8") as f:
#         json.dump(subjects_data, f, indent=4)

#     print(f"Data extracted and saved to {output_json}")

# extract_subjects_and_units("Syllabus.pdf", "topics.json")



import pdfplumber
import json
import os
from pathlib import Path

def extract_subjects_and_units(pdf_path, output_json):
    """
    Extract subjects and units from a PDF syllabus and save to JSON.
    
    Args:
        pdf_path (str): Path to the PDF file
        output_json (str): Path to the output JSON file
    
    Returns:
        bool: True if successful, False otherwise
    """
    # Get the directory where this script is located
    script_dir = Path(__file__).parent
    
    # Handle relative paths by making them relative to script directory
    if not os.path.isabs(pdf_path):
        full_pdf_path = script_dir / pdf_path
    else:
        full_pdf_path = Path(pdf_path)
    
    if not os.path.isabs(output_json):
        full_output_path = script_dir / output_json
    else:
        full_output_path = Path(output_json)
    
    # Check if PDF file exists
    if not full_pdf_path.exists():
        print(f"Error: PDF file '{full_pdf_path}' not found.")
        print(f"Current script directory: {script_dir}")
        print("Available PDF files in script directory:")
        for file in script_dir.glob("*.pdf"):
            print(f"  - {file.name}")
        return False
    
    subjects_data = {"subjects": []}
    
    try:
        with pdfplumber.open(str(full_pdf_path)) as pdf:
            print(f"Processing PDF: {full_pdf_path}")
            print(f"Total pages: {len(pdf.pages)}")
            
            for page_num, page in enumerate(pdf.pages, 1):
                print(f"Processing page {page_num}...")
                tables = page.extract_tables()
                
                if not tables:
                    print(f"  No tables found on page {page_num}")
                    continue
                
                print(f"  Found {len(tables)} table(s) on page {page_num}")
                
                for table_num, table in enumerate(tables, 1):
                    print(f"  Processing table {table_num} with {len(table)} rows")
                    
                    for row_num, row in enumerate(table):
                        if not row or len(row) < 2:
                            continue
                        
                        subject_raw = row[0]
                        units_raw = row[1:]
                        
                        if not subject_raw or not subject_raw.strip():
                            continue
                        
                        # Clean subject and unit strings
                        subject = subject_raw.replace("\n", " ").strip()
                        
                        # Skip header rows
                        if subject.lower() in ["subject", "subjects", "course", "courses"]:
                            print(f"    Skipping header row: {subject}")
                            continue
                        
                        # Clean units
                        units = []
                        for unit in units_raw:
                            if unit and unit.strip():
                                cleaned_unit = unit.replace("\n", " ").strip()
                                if cleaned_unit and cleaned_unit.lower() not in ["unit", "units", "topic", "topics"]:
                                    units.append(cleaned_unit)
                        
                        if subject and units:
                            # Check if subject already exists
                            existing_subject = None
                            for existing in subjects_data["subjects"]:
                                if existing["name"].lower() == subject.lower():
                                    existing_subject = existing
                                    break
                            
                            if existing_subject:
                                # Add units to existing subject
                                for unit in units:
                                    if unit not in existing_subject["units"]:
                                        existing_subject["units"].append(unit)
                                print(f"    Added {len(units)} units to existing subject: {subject}")
                            else:
                                # Add new subject
                                subjects_data["subjects"].append({
                                    "name": subject,
                                    "units": units
                                })
                                print(f"    Added new subject: {subject} with {len(units)} units")
        
        # Create output directory if it doesn't exist
        full_output_path.parent.mkdir(parents=True, exist_ok=True)
        
        # Save to JSON file
        with open(str(full_output_path), "w", encoding="utf-8") as f:
            json.dump(subjects_data, f, indent=4, ensure_ascii=False)
        
        print(f"\nExtraction completed successfully!")
        print(f"Total subjects extracted: {len(subjects_data['subjects'])}")
        print(f"Data saved to: {full_output_path}")
        
        # Print summary
        for subject in subjects_data["subjects"]:
            print(f"  - {subject['name']}: {len(subject['units'])} units")
        
        return True
        
    except Exception as e:
        print(f"Error processing PDF: {str(e)}")
        print(f"Error type: {type(e).__name__}")
        return False

def main():
    """Main function to run when script is executed directly."""
    success = extract_subjects_and_units("Syllabus.pdf", "topics.json")
    if not success:
        print("\nTroubleshooting tips:")
        print("1. Make sure 'Syllabus.pdf' is in the same directory as this script")
        print("2. Check if the PDF file is not corrupted")
        print("3. Ensure the PDF contains tables with subject and unit information")

# Only run this when the script is executed directly, NOT when imported
if __name__ == "__main__":
    main()
