Data Schema for Student
{
  "student_id": "String",
  "name": "String",
  "department": "String",
  "year": "Integer",
  "semester": "Integer",
  "mobile_no": "String", 
  "engagement_score": "Float",  
  "assignment_submission_count": "Integer",
  "courses": [
    {
      "course_code": "String",
      "course_name": "String",
      "marks": "String",         
      "cgpa": "Float",         
      "attendance": "Float"      
    }
  ]
}
This is the schema for a student with basic

The student_id is a unique identifier assigned to each student. 
The name represents the full name of the student. 
The department specifies the academic department to which the student belongs. The year indicates the current year of study (e.g., 1st year, 2nd year, etc.). 
The semester denotes the academic term the student is currently enrolled in. 
The mobile_no holds the student's contact phone number. 
The engagement_score is a float value representing the level of the student’s participation or interaction in academic activities. 
The assignment_submission_count tracks the number of assignments the student has submitted. 
The courses is a list of objects, each representing a course taken by the student. 
Within each course object, course_code is the unique code identifying the course, course_name is the title of the course, marks shows the student’s performance in the form of a score (e.g., “85/100”), cgpa is the corresponding grade point calculated from the marks, and attendance records the student’s attendance percentage in that course.