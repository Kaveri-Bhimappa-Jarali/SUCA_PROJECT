import firebase_admin
from firebase_admin import credentials

cred = credentials.Certificate("utils/firebase-adminsdk.json")  # relative path to your JSON file
firebase_admin.initialize_app(cred)
