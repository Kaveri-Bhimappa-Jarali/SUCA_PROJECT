import random


def generate_questions_from_topics(topics: list, difficulty: str, num_questions: int = 5):
    # Sample questions mapped by topic
    sample_questions = {
        "recursion": [
            {
                "question": "What is the base case in recursion?",
                "options": ["Looping", "Termination condition", "Conditionless", "Compilation"],
                "answer": "Termination condition"
            },
            {
                "question": "Which data structure is used in recursion internally?",
                "options": ["Queue", "Stack", "Array", "Linked List"],
                "answer": "Stack"
            }
        ],
        "sorting": [
            {
                "question": "What is the worst-case time complexity of QuickSort?",
                "options": ["O(n log n)", "O(n^2)", "O(n)", "O(log n)"],
                "answer": "O(n^2)"
            },
            {
                "question": "Which sorting algorithm is stable?",
                "options": ["QuickSort", "HeapSort", "MergeSort", "SelectionSort"],
                "answer": "MergeSort"
            }
        ],
        "greedy": [
            {
                "question": "What strategy does Greedy Algorithm follow?",
                "options": ["Divide & Conquer", "Bottom-Up", "Top-Down", "Best for current"],
                "answer": "Best for current"
            }
        ]
    }

    all_questions = []
    for topic in topics:
        topic = topic.strip().lower()
        all_questions.extend(sample_questions.get(topic, []))

    if not all_questions:
        return []

    return random.sample(all_questions, min(len(all_questions), num_questions))
