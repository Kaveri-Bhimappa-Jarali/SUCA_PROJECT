# from fastapi import FastAPI, HTTPException
# from pydantic import BaseModel, Field
# from typing import Dict, Any, Optional, List
# import uvicorn
# import os
# from GradePredictor import GradePredictor
# import json
# import traceback

# # ------------------------------
# # Pydantic Models for Grade Prediction
# # ------------------------------
# class StudentInput(BaseModel):
#     id: int
#     attendance_rate: Optional[float] = Field(None, ge=0.0, le=1.0, description="Attendance rate (0-1)")
#     quiz_attempts: Optional[int] = Field(None, ge=0, description="Number of quiz attempts")
#     quiz_score_avg: Optional[float] = Field(None, ge=0.0, le=100.0, description="Average quiz score")
#     time_spent_on_platform: Optional[int] = Field(None, ge=0, description="Hours spent on platform")
#     login_frequency_per_week: Optional[int] = Field(None, ge=0, le=7, description="Login frequency per week")
#     subjects: Dict[str, float] = Field(..., description="Subject scores (required)")

#     class Config:
#         schema_extra = {
#             "example": {
#                 "id": 1,
#                 "attendance_rate": 0.75,
#                 "quiz_attempts": 8,
#                 "quiz_score_avg": 75.0,
#                 "time_spent_on_platform": 15,
#                 "login_frequency_per_week": 3,
#                 "subjects": {
#                     "java": 65,
#                     "python": 70,
#                     "artificial_intelligence": 55,
#                     "database_management": 68
#                 }
#             }
#         }

# class MinimalStudentInput(BaseModel):
#     id: int = Field(..., description="Student ID (required)")
#     subjects: Dict[str, float] = Field(..., description="Subject scores (required)")
    
#     class Config:
#         schema_extra = {
#             "example": {
#                 "id": 123,
#                 "subjects": {
#                     "java": 65,
#                     "python": 70,
#                     "artificial_intelligence": 55
#                 }
#             }
#         }

# class EnhancedPredictionResponse(BaseModel):
#     id: int
#     predictions: Dict[str, Dict[str, Any]]
#     summary: Optional[Dict[str, Any]] = None
#     defaults_applied: List[str] = []
    
#     class Config:
#         schema_extra = {
#             "example": {
#                 "id": 1,
#                 "predictions": {
#                     "java": {
#                         "current_score": 65,
#                         "predicted_score": 72.5,
#                         "predicted_grade": "B+",
#                         "confidence": 0.95,
#                         "score_change": 7.5,
#                         "used_defaults": []
#                     }
#                 },
#                 "summary": {
#                     "current_average": 67.5,
#                     "predicted_average": 73.2,
#                     "average_improvement": 5.7,
#                     "subjects_count": 3
#                 },
#                 "defaults_applied": []
#             }
#         }

# # ------------------------------
# # Grade Prediction API
# # ------------------------------
# app = FastAPI(
#     title="Grade Prediction API",
#     description="Microservice for predicting student grades with smart default handling",
#     version="1.0.0",
#     docs_url="/docs",
#     redoc_url="/redoc"
# )

# # Global predictor instance
# predictor = None

# def initialize_grade_predictor():
#     """Initialize grade prediction model"""
#     global predictor
    
#     try:
#         predictor = GradePredictor()
#         if not os.path.exists("student_model.onnx"):
#             print("Training grade prediction model...")
#             predictor.train_model()
#         else:
#             predictor.load_model()
#         print("Grade predictor ready")
#     except Exception as e:
#         print(f"Grade predictor failed: {e}")

# @app.on_event("startup")
# async def startup_event():
#     """Initialize models on startup"""
#     initialize_grade_predictor()

# # ------------------------------
# # Grade Prediction Endpoints
# # ------------------------------

# @app.post("/predict", response_model=EnhancedPredictionResponse)
# async def predict_grades(student: StudentInput):
#     """
#     Predict student grades for all subjects with smart default handling
    
#     Missing base features will use neutral defaults that don't bias predictions
#     """
#     global predictor
    
#     if predictor is None:
#         raise HTTPException(status_code=503, detail="Grade prediction model not available")
    
#     try:
#         print(f"Received full student data: {student}")
        
#         student_dict = student.dict()
#         predictions = predictor.predict_all_subjects(student_dict)
        
#         if not predictions:
#             raise HTTPException(status_code=400, detail="No valid subjects found")
        
#         # Collect defaults applied
#         defaults_applied = []
#         for pred in predictions.values():
#             if "used_defaults" in pred:
#                 defaults_applied.extend(pred["used_defaults"])
#         defaults_applied = list(set(defaults_applied))
        
#         # Calculate summary with validation
#         current_scores = []
#         predicted_scores = []
#         confidences = []
        
#         for subject, pred in predictions.items():
#             if not isinstance(pred, dict):
#                 raise ValueError(f"Prediction for {subject} is not a dictionary: {pred}")
            
#             current_scores.append(pred.get("current_score", 0))
#             predicted_scores.append(pred.get("predicted_score", 0))
#             confidences.append(pred.get("confidence", 1.0))
        
#         summary = {
#             "current_average": round(sum(current_scores) / len(current_scores), 2) if current_scores else 0,
#             "predicted_average": round(sum(predicted_scores) / len(predicted_scores), 2) if predicted_scores else 0,
#             "average_improvement": round((sum(predicted_scores) - sum(current_scores)) / len(predicted_scores), 2) if predicted_scores else 0,
#             "subjects_count": len(predictions),
#             "overall_confidence": round(sum(confidences) / len(confidences), 2) if confidences else 1.0
#         }
        
#         return EnhancedPredictionResponse(
#             id=student.id, 
#             predictions=predictions,
#             summary=summary,
#             defaults_applied=defaults_applied
#         )
        
#     except HTTPException:
#         raise
#     except Exception as e:
#         print(f"Error in predict_grades: {traceback.format_exc()}")
#         raise HTTPException(status_code=500, detail=f"Grade prediction failed: {str(e)}")

# @app.post("/predict-minimal", response_model=EnhancedPredictionResponse)
# async def predict_grades_minimal(student: MinimalStudentInput):
#     """
#     Predict grades using only student ID and subject scores
#     All other features (attendance, quiz attempts, etc.) use default values
    
#     Perfect for when you only have student test scores available
#     """
#     global predictor
    
#     if predictor is None:
#         raise HTTPException(status_code=503, detail="Grade prediction model not available")
    
#     try:
#         print(f"Received minimal student data: {student}")
        
#         # Create student data with defaults for missing features
#         # Method 1: Try using create_minimal_student if it exists
#         student_data = None
#         if hasattr(predictor, 'create_minimal_student'):
#             try:
#                 student_data = predictor.create_minimal_student(
#                     student.subjects, 
#                     student_id=student.id
#                 )
#                 print(f"Created student data using create_minimal_student: {student_data}")
#             except Exception as e:
#                 print(f"create_minimal_student failed: {e}")
        
#         # Method 2: Fallback - create manually with defaults
#         if student_data is None:
#             # Define default values for missing features
#             default_values = {
#                 "attendance_rate": 0.8,  # 80% attendance
#                 "quiz_attempts": 5,      # 5 quiz attempts
#                 "quiz_score_avg": 75.0,  # 75% quiz average
#                 "time_spent_on_platform": 10,  # 10 hours
#                 "login_frequency_per_week": 3   # 3 times per week
#             }
            
#             student_data = {
#                 "id": student.id, 
#                 **default_values,
#                 "subjects": student.subjects
#             }
#             print(f"Created student data manually with defaults: {student_data}")
        
#         # Get predictions
#         predictions = predictor.predict_all_subjects(student_data)
#         print(f"Generated predictions: {predictions}")
        
#         if not predictions:
#             raise HTTPException(status_code=400, detail="No valid subjects found")
        
#         # Get defaults applied - handle different ways the predictor might store them
#         defaults_applied = []
#         if hasattr(predictor, 'default_values') and predictor.default_values:
#             defaults_applied = list(predictor.default_values.keys())
#         else:
#             # Fallback to our known defaults
#             defaults_applied = ["attendance_rate", "quiz_attempts", "quiz_score_avg", 
#                               "time_spent_on_platform", "login_frequency_per_week"]
        
#         # Calculate summary with validation
#         current_scores = []
#         predicted_scores = []
#         confidences = []
        
#         for subject, pred in predictions.items():
#             if not isinstance(pred, dict):
#                 raise ValueError(f"Prediction for {subject} is not a dictionary: {pred}")
            
#             if "current_score" not in pred:
#                 raise ValueError(f"Missing 'current_score' for {subject}")
#             if "predicted_score" not in pred:
#                 raise ValueError(f"Missing 'predicted_score' for {subject}")
                
#             current_scores.append(pred["current_score"])
#             predicted_scores.append(pred["predicted_score"])
#             confidences.append(pred.get("confidence", 1.0))
        
#         summary = {
#             "current_average": round(sum(current_scores) / len(current_scores), 2),
#             "predicted_average": round(sum(predicted_scores) / len(predicted_scores), 2),
#             "average_improvement": round((sum(predicted_scores) - sum(current_scores)) / len(predicted_scores), 2),
#             "subjects_count": len(predictions),
#             "overall_confidence": round(sum(confidences) / len(confidences), 2)
#         }
        
#         return EnhancedPredictionResponse(
#             id=student.id, 
#             predictions=predictions,
#             summary=summary,
#             defaults_applied=defaults_applied
#         )
        
#     except HTTPException:
#         raise
#     except Exception as e:
#         error_details = traceback.format_exc()
#         print(f"Error in predict_grades_minimal: {error_details}")
#         raise HTTPException(status_code=500, detail=f"Minimal prediction failed: {str(e)}")

# @app.get("/health")
# async def health_check():
#     """Health check endpoint"""
#     return {
#         "service": "Grade Prediction API",
#         "status": "healthy" if predictor is not None else "degraded",
#         "model_loaded": predictor is not None,
#         "available_endpoints": ["/predict", "/predict-minimal", "/health"]
#     }

# @app.get("/")
# async def root():
#     """Grade Prediction API Information"""
#     return {
#         "service": "Grade Prediction API",
#         "description": "Microservice for predicting student grades with smart default handling",
#         "version": "1.0.0",
#         "available_endpoints": {
#             "predict": "POST /predict - Full prediction with optional features",
#             "predict_minimal": "POST /predict-minimal - Prediction with ID and scores only (uses defaults)",
#             "health": "GET /health - Service health check"
#         },
#         "docs": "/docs"
#     }

# if __name__ == "__main__":
#     print("\nStarting Grade Prediction API Service...")
#     print("Features:")
#     print("  - Smart default values for missing features")
#     print("  - Minimal prediction with ID and scores only")
#     print("\nEndpoints:")
#     print("  POST /predict ............... Full prediction")
#     print("  POST /predict-minimal ....... ID + Scores prediction (uses defaults)")
#     print("  GET  /health ................ Health check")
#     print("\nAPI running at: http://localhost:8001")
#     print("Docs: http://localhost:8001/docs\n")
    
#     uvicorn.run(
#         "grade_prediction_api:app",
#         host="0.0.0.0",
#         port=8001,
#         reload=True
#     )








from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, Any, Optional, List
import os, traceback

from .grade_predictor import GradePredictor

# ------------------------------
# Router (prefix lives here)
# ------------------------------
router = APIRouter(tags=["Grade Prediction"])
predictor: Optional[GradePredictor] = None


# ------------------------------
# Pydantic models (use str for id)
# ------------------------------
class StudentInput(BaseModel):
    id: str = Field(..., description="Student ID (can be alphanumeric)")
    attendance_rate: Optional[float] = Field(None, ge=0.0, le=1.0)
    quiz_attempts: Optional[int] = Field(None, ge=0)
    quiz_score_avg: Optional[float] = Field(None, ge=0.0, le=100.0)
    time_spent_on_platform: Optional[int] = Field(None, ge=0)
    login_frequency_per_week: Optional[int] = Field(None, ge=0, le=7)
    subjects: Dict[str, float]

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "S107",
                "attendance_rate": 0.75,
                "quiz_attempts": 8,
                "quiz_score_avg": 75.0,
                "time_spent_on_platform": 15,
                "login_frequency_per_week": 3,
                "subjects": {"java": 65, "python": 70}
            }
        }
    }


class MinimalStudentInput(BaseModel):
    id: str
    subjects: Dict[str, float]

    model_config = {
        "json_schema_extra": {
            "example": {"id": "S107", "subjects": {"java": 65, "python": 70}}
        }
    }


class EnhancedPredictionResponse(BaseModel):
    id: str
    predictions: Dict[str, Dict[str, Any]]
    summary: Optional[Dict[str, Any]] = None
    defaults_applied: List[str] = []

    model_config = {
        "json_schema_extra": {
            "example": {
                "id": "S107",
                "predictions": {
                    "java": {
                        "current_score": 65,
                        "predicted_score": 72.5,
                        "predicted_grade": "B+",
                        "confidence": 0.95,
                        "score_change": 7.5,
                        "used_defaults": []
                    }
                },
                "summary": {
                    "current_average": 67.5,
                    "predicted_average": 73.2,
                    "average_improvement": 5.7,
                    "subjects_count": 2,
                    "overall_confidence": 0.9
                },
                "defaults_applied": []
            }
        }
    }


# ------------------------------
# Initializer (must be called from main.py)
# ------------------------------
def initialize_grade_predictor() -> None:
    global predictor
    try:
        predictor = GradePredictor()
        if not os.path.exists("student_model.onnx"):
            print("[grade] Training model for the first time...")
            predictor.train_model()
        else:
            predictor.load_model()
        print("[grade] Grade predictor ready")
    except Exception as e:
        predictor = None
        print(f"[grade] Initialization failed: {e}")


# ------------------------------
# Endpoints
# ------------------------------
@router.post("/predict", response_model=EnhancedPredictionResponse)
async def predict_grades(student: StudentInput):
    global predictor
    if predictor is None:
        raise HTTPException(status_code=503, detail="Grade prediction model not available")

    try:
        student_dict = student.model_dump()
        predictions = predictor.predict_all_subjects(student_dict)
        if not predictions:
            raise HTTPException(status_code=400, detail="No valid subjects found")

        current = [p.get("current_score", 0) for p in predictions.values()]
        pred    = [p.get("predicted_score", 0) for p in predictions.values()]
        conf    = [p.get("confidence", 1.0)     for p in predictions.values()]

        summary = {
            "current_average": round(sum(current) / len(current), 2) if current else 0,
            "predicted_average": round(sum(pred) / len(pred), 2) if pred else 0,
            "average_improvement": round((sum(pred) - sum(current)) / len(pred), 2) if pred else 0,
            "subjects_count": len(predictions),
            "overall_confidence": round(sum(conf) / len(conf), 2) if conf else 1.0,
        }

        # Gather any "used_defaults" flags if your predictor returns them
        defaults_applied: List[str] = []
        for p in predictions.values():
            if isinstance(p, dict) and "used_defaults" in p:
                defaults_applied.extend(p["used_defaults"])
        defaults_applied = list(set(defaults_applied))

        return EnhancedPredictionResponse(
            id=student.id,
            predictions=predictions,
            summary=summary,
            defaults_applied=defaults_applied,
        )
    except HTTPException:
        raise
    except Exception:
        print(f"[grade]/predict error:\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="Grade prediction failed")


@router.post("/predict-minimal", response_model=EnhancedPredictionResponse)
async def predict_grades_minimal(student: MinimalStudentInput):
    global predictor
    if predictor is None:
        raise HTTPException(status_code=503, detail="Grade prediction model not available")

    try:
        student_data = {
            "id": student.id,
            "attendance_rate": 0.8,
            "quiz_attempts": 5,
            "quiz_score_avg": 75.0,
            "time_spent_on_platform": 10,
            "login_frequency_per_week": 3,
            "subjects": student.subjects,
        }

        predictions = predictor.predict_all_subjects(student_data)
        if not predictions:
            raise HTTPException(status_code=400, detail="No valid subjects found")

        current = [p["current_score"] for p in predictions.values() if isinstance(p, dict)]
        pred    = [p["predicted_score"] for p in predictions.values() if isinstance(p, dict)]
        conf    = [p.get("confidence", 1.0) for p in predictions.values() if isinstance(p, dict)]

        summary = {
            "current_average": round(sum(current) / len(current), 2) if current else 0,
            "predicted_average": round(sum(pred) / len(pred), 2) if pred else 0,
            "average_improvement": round((sum(pred) - sum(current)) / len(pred), 2) if pred else 0,
            "subjects_count": len(predictions),
            "overall_confidence": round(sum(conf) / len(conf), 2) if conf else 1.0,
        }

        defaults_applied = [
            "attendance_rate",
            "quiz_attempts",
            "quiz_score_avg",
            "time_spent_on_platform",
            "login_frequency_per_week",
        ]

        return EnhancedPredictionResponse(
            id=student.id,
            predictions=predictions,
            summary=summary,
            defaults_applied=defaults_applied,
        )
    except HTTPException:
        raise
    except Exception:
        print(f"[grade]/predict-minimal error:\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail="Minimal prediction failed")


@router.get("/health")
async def health_check():
    return {
        "service": "Grade Prediction API",
        "status": "healthy" if predictor is not None else "degraded",
        "model_loaded": predictor is not None,
        "available_endpoints": ["/predict", "/predict-minimal", "/health"],
    }


# Exported symbols for main.py
__all__ = ["router", "initialize_grade_predictor"]
