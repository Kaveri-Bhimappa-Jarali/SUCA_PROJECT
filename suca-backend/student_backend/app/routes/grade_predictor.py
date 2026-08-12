import json
import pandas as pd
import numpy as np   
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
from sklearn.preprocessing import StandardScaler
import joblib
import onnxmltools 
from skl2onnx import to_onnx
from skl2onnx.common.data_types import FloatTensorType
import onnxruntime as ort
from typing import Dict, Any, List, Tuple
import os




class GradePredictor:
    """
    Universal Grade Prediction Model
    Handles dynamic subjects and predicts scores/grades for students
    """
    
    def __init__(self, model_path: str = "student_model.onnx", scaler_path: str = "scaler.pkl"):
        self.model_path = model_path
        self.scaler_path = scaler_path
        self.session = None
        self.scaler = None
        self.feature_names = [
            'attendance_rate', 'quiz_attempts', 'quiz_score_avg',
            'time_spent_on_platform', 'login_frequency_per_week',
            'current_subject_score'
        ]
        
    def prepare_training_data(self, data_file: str = "MOCK_DATA.json") -> Tuple[np.ndarray, np.ndarray]:
        """
        Prepare training data from the converted JSON file
        Expected format: {"id": 1, "attendance_rate": 0.64, ..., "subjects": {"java": 50, "ai": 17}}
        """
        try:
            with open(data_file, "r") as f:
                data = json.load(f)
        except FileNotFoundError:
            print(f"❌ {data_file} not found. Generating sample data...")
            data = self._generate_sample_data()
            
        if not isinstance(data, list):
            data = [data]  # Handle single record case
            
        X_all = []
        y_all = []
        
        print(f"📊 Processing {len(data)} student records...")
        
        # Create training samples for each student-subject combination
        for student in data:
            base_features = [
                student.get('attendance_rate', 0.0),
                student.get('quiz_attempts', 0),
                student.get('quiz_score_avg', 0.0),
                student.get('time_spent_on_platform', 0),
                student.get('login_frequency_per_week', 0)
            ]
            
            subjects = student.get('subjects', {})
            
            for subject_name, current_score in subjects.items():
                if current_score is not None:  # Skip null scores
                    features = base_features + [float(current_score)]
                    
                    # Create target (simulated next test score with realistic variation)
                    # Better students (higher attendance, more attempts) get better improvement
                    improvement_factor = (student.get('attendance_rate', 0.5) * 0.3 + 
                                        min(student.get('quiz_attempts', 0) / 10.0, 1.0) * 0.2)
                    
                    target_score = current_score + np.random.normal(improvement_factor * 10, 3)
                    target_score = np.clip(target_score, 0, 100)
                    
                    X_all.append(features)
                    y_all.append(target_score)
        
        print(f"✅ Created {len(X_all)} training samples")
        return np.array(X_all), np.array(y_all)
    
    def _generate_sample_data(self) -> List[Dict]:
        """Generate sample data if no training file exists"""
        np.random.seed(42)
        data = []
        subjects = ['artificial_intelligence', 'java', 'database_management', 'python', 'web_development']
        
        for i in range(100):
            student = {
                'id': i + 1,
                'attendance_rate': np.random.uniform(0.3, 1.0),
                'quiz_attempts': np.random.randint(1, 15),
                'quiz_score_avg': np.random.uniform(40, 95),
                'time_spent_on_platform': np.random.randint(1, 50),
                'login_frequency_per_week': np.random.randint(0, 7)
            }
            
            # Add random subjects (student might not have all subjects)
            num_subjects = np.random.randint(2, len(subjects) + 1)
            student_subjects = np.random.choice(subjects, num_subjects, replace=False)
            
            subjects_dict = {}
            for subject in student_subjects:
                subjects_dict[subject] = float(np.random.randint(20, 95))
            
            student['subjects'] = subjects_dict
            data.append(student)
        
        # Save sample data for future use
        with open("MOCK_DATA.json", "w") as f:
            json.dump(data, f, indent=4)
        
        print("📝 Generated sample MOCK_DATA.json file")
        return data
    
    def train_model(self, data_file: str = "MOCK_DATA.json") -> float:
        """
        Train the prediction model and save as ONNX
        Returns: Mean Squared Error on test set
        """
        print("🚀 Starting model training...")
        
        # Prepare data
        X, y = self.prepare_training_data(data_file)
        
        if len(X) == 0:
            raise ValueError("No training data available")
        
        # Split data
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        # Scale features
        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)
        
        # Train model
        model = LinearRegression()
        model.fit(X_train_scaled, y_train)
        
        # Evaluate
        predictions = model.predict(X_test_scaled)
        mse = mean_squared_error(y_test, predictions)
        print(f"📈 Model MSE: {mse:.2f}")
        
        # Save scaler
        joblib.dump(self.scaler, self.scaler_path)
        print(f"💾 Scaler saved to {self.scaler_path}")
        
        # Convert to ONNX
        initial_type = [('float_input', FloatTensorType([None, len(self.feature_names)]))]
        onnx_model = to_onnx(model, X_train_scaled[:1].astype(np.float32), initial_types=initial_type)
        
        with open(self.model_path, "wb") as f:
            f.write(onnx_model.SerializeToString())
        
        print(f"🎯 ONNX model saved to {self.model_path}")
        return mse
    
    def load_model(self) -> bool:
        """
        Load the trained ONNX model and scaler
        Returns: True if successful, False otherwise
        """
        try:
            if not os.path.exists(self.model_path) or not os.path.exists(self.scaler_path):
                print("⚠️ Model files not found. Training new model...")
                self.train_model()
            
            self.session = ort.InferenceSession(self.model_path)
            self.scaler = joblib.load(self.scaler_path)
            print("✅ Model and scaler loaded successfully")
            return True
            
        except Exception as e:
            print(f"❌ Error loading model: {e}")
            return False
    
    def predict_score(self, student_features: Dict[str, Any], subject_name: str, current_score: float) -> float:
        """
        Predict score for a specific subject
        
        Args:
            student_features: Dict with attendance_rate, quiz_attempts, etc.
            subject_name: Name of the subject
            current_score: Student's current score in the subject
            
        Returns:
            Predicted score (0-100)
        """
        if self.session is None or self.scaler is None:
            if not self.load_model():
                raise RuntimeError("Failed to load model")
        
        # Prepare features
        base_features = [
            student_features.get('attendance_rate', 0.0),
            student_features.get('quiz_attempts', 0),
            student_features.get('quiz_score_avg', 0.0),
            student_features.get('time_spent_on_platform', 0),
            student_features.get('login_frequency_per_week', 0),
            float(current_score)
        ]
        
        # Convert to numpy array and scale
        features = np.array([base_features], dtype=np.float32)
        features_scaled = self.scaler.transform(features)
        
        # Make prediction using ONNX model
        input_name = self.session.get_inputs()[0].name
        result = self.session.run(None, {input_name: features_scaled})
        predicted_score = float(np.clip(result[0][0], 0, 100))
        
        return predicted_score
    
    def predict_all_subjects(self, student_data: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
        """
        Predict scores for all subjects of a student
        
        Args:
            student_data: Complete student data including subjects
            
        Returns:
            Dict with predictions for each subject
        """
        subjects = student_data.get('subjects', {})
        predictions = {}
        
        for subject_name, current_score in subjects.items():
            if current_score is not None:
                predicted_score = self.predict_score(student_data, subject_name, current_score)
                
                predictions[subject_name] = {
                    "current_score": float(current_score),
                    "predicted_score": round(predicted_score, 2),
                    "predicted_grade": self.assign_grade(predicted_score)
                }
        
        return predictions
    
    @staticmethod
    def assign_grade(score: float) -> str:
        """Convert score to letter grade"""
        if score >= 90: return "A+"
        elif score >= 80: return "A"
        elif score >= 70: return "B+"
        elif score >= 60: return "C"
        elif score >= 50: return "D"
        else: return "F"
    
    def retrain(self, data_file: str = "MOCK_DATA.json") -> float:
        """
        Retrain the model with new data
        Returns: MSE of the retrained model
        """
        print("🔄 Retraining model...")
        return self.train_model(data_file)

# Standalone functions for easy import
def train_new_model(data_file: str = "MOCK_DATA.json", 
                   model_path: str = "student_model.onnx", 
                   scaler_path: str = "scaler.pkl") -> float:
    """
    Train a new model from scratch
    """
    predictor = GradePredictor(model_path, scaler_path)
    return predictor.train_model(data_file)

def predict_student_grades(student_data: Dict[str, Any], 
                         model_path: str = "student_model.onnx", 
                         scaler_path: str = "scaler.pkl") -> Dict[str, Dict[str, Any]]:
    """
    Predict grades for a student (convenient function)
    """
    predictor = GradePredictor(model_path, scaler_path)
    return predictor.predict_all_subjects(student_data)

# Example usage and testing
if __name__ == "__main__":
    # Initialize predictor
    predictor = GradePredictor()
    
    # Train model
    try:
        mse = predictor.train_model()
        print(f"🎉 Training completed with MSE: {mse:.2f}")
    except Exception as e:
        print(f"❌ Training failed: {e}")
        exit(1)
    
    # Test prediction
    test_student = {
        "id": 999,
        "attendance_rate": 0.85,
        "quiz_attempts": 8,
        "quiz_score_avg": 75.0,
        "time_spent_on_platform": 20,
        "login_frequency_per_week": 4,
        "subjects": {
            "java": 65,
            "python": 70,
            "database_management": 60
        }
    }
    
    try:
        predictions = predictor.predict_all_subjects(test_student)
        print("\n🔮 Test Prediction:")
        print(json.dumps(predictions, indent=2))
    except Exception as e:
        print(f"❌ Prediction failed: {e}")