// ============= STATIC DATA (replaces backend) =============

export const STATIC_USERS = {
  "student@test.com": {
    id: "student-001",
    email: "student@test.com",
    password: "student123",
    name: "Alex Johnson",
    role: "student",
    class_name: "AI Lab 2024",
    grade: "Grade 8",
    xp: 450,
    level: 5,
    streak: 7,
    current_project_id: "proj-002",
    completed_projects: ["proj-001"]
  },
  "ishan.shamra": {
    id: "student-002",
    email: "ishan.shamra",
    password: "ishan123",
    name: "Ishan Shamra",
    role: "student",
    class_name: "CI Class 3",
    grade: "Grade 9",
    xp: 450,
    level: 5,
    streak: 7,
    current_project_id: "proj-001",
    completed_projects: []
  },
  "teacher@test.com": {
    id: "teacher-001",
    email: "teacher@test.com",
    password: "teacher123",
    name: "Dr. Sarah Williams",
    role: "teacher",
    xp: 0, level: 1, streak: 0,
    completed_projects: []
  },
  "admin@test.com": {
    id: "admin-001",
    email: "admin@test.com",
    password: "admin123",
    name: "Principal Mark Davis",
    role: "admin",
    xp: 0, level: 1, streak: 0,
    completed_projects: []
  }
};

export const STATIC_PROJECTS = [
  {
    id: "proj-001",
    title: "The 'If-Then' Robot",
    description: "Learn the basics of algorithms by commanding a robot using only code!",
    mission: "Your mission is to command a robot using only code!",
    learning_objectives: ["Understand what an algorithm is", "Learn conditional logic", "Practice step-by-step thinking"],
    key_concepts: ["Algorithms", "Conditionals", "Sequencing"],
    ai_tools: ["Pen & Paper", "Scratch"],
    year: 1, order: 1,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "An algorithm is like a recipe - a set of step-by-step instructions to accomplish a task. In this project, you'll learn how to create simple algorithms using if-then statements.",
    instructions: "1. Draw a simple maze\n2. Create step-by-step instructions to solve it\n3. Add 'if-then' rules (e.g., 'If wall ahead, then turn right')\n4. Test your algorithm with a friend",
    estimated_time: "2 hours",
    difficulty: "Beginner",
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: "proj-002",
    title: "Quick, Draw! Challenge",
    description: "Explore how AI recognizes drawings and patterns.",
    mission: "Teach an AI to recognize your drawings!",
    learning_objectives: ["Understand image recognition", "Learn about training data", "Experience AI limitations"],
    key_concepts: ["Machine Learning", "Pattern Recognition", "Training Data"],
    ai_tools: ["Google Quick Draw", "Teachable Machine"],
    year: 1, order: 2,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "AI can learn to recognize images by looking at thousands of examples. In this project, you'll train your own image recognition model.",
    instructions: "1. Visit Google's Quick Draw\n2. Draw 10 different objects\n3. Use Teachable Machine to create your own model\n4. Test it with new drawings",
    estimated_time: "3 hours",
    difficulty: "Beginner",
    created_at: "2024-01-02T00:00:00Z"
  },
  {
    id: "proj-003",
    title: "AI in My World",
    description: "Discover AI applications in your daily life.",
    mission: "Find and document 10 AI applications you use every day!",
    learning_objectives: ["Identify AI in everyday applications", "Understand practical AI use cases"],
    key_concepts: ["AI Applications", "Real-world AI", "Technology Awareness"],
    ai_tools: ["Research", "Camera", "Presentation software"],
    year: 1, order: 3,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "AI is everywhere! From voice assistants to recommendation systems, AI powers many tools we use daily.",
    instructions: "1. Spend a day noting every AI interaction\n2. Research how each one works\n3. Create a presentation\n4. Share your findings",
    estimated_time: "4 hours",
    difficulty: "Beginner",
    created_at: "2024-01-03T00:00:00Z"
  },
  {
    id: "proj-004",
    title: "Chatbot Builder",
    description: "Create your first conversational AI assistant.",
    mission: "Build a chatbot that can answer questions about your favorite topic!",
    learning_objectives: ["Understand Natural Language Processing", "Learn conversation design", "Build a simple chatbot"],
    key_concepts: ["NLP", "Chatbots", "Conversation Flow"],
    ai_tools: ["Scratch", "Dialogflow"],
    year: 1, order: 4,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "Chatbots use Natural Language Processing to understand and respond to human language. You'll create your own!",
    instructions: "1. Choose a topic for your chatbot\n2. Write 10 common questions and answers\n3. Use a chatbot builder tool\n4. Test and improve your bot",
    estimated_time: "5 hours",
    difficulty: "Intermediate",
    created_at: "2024-01-04T00:00:00Z"
  },
  {
    id: "proj-005",
    title: "Face Recognition Explorer",
    description: "Learn how AI identifies faces and emotions.",
    mission: "Explore how AI detects faces and recognizes emotions!",
    learning_objectives: ["Understand facial recognition", "Learn about emotion AI", "Discuss privacy concerns"],
    key_concepts: ["Computer Vision", "Facial Recognition", "Ethics in AI"],
    ai_tools: ["Face-API.js", "ML5.js"],
    year: 1, order: 5,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "Facial recognition technology can identify people and detect emotions. But how does it work, and what are the implications?",
    instructions: "1. Use a face detection demo\n2. Test it with different expressions\n3. Research privacy concerns\n4. Present your findings",
    estimated_time: "3 hours",
    difficulty: "Intermediate",
    created_at: "2024-01-05T00:00:00Z"
  },
  {
    id: "proj-006",
    title: "Music with AI",
    description: "Compose music using artificial intelligence.",
    mission: "Create an original song using AI music tools!",
    learning_objectives: ["Understand AI in creative fields", "Learn about generative AI", "Create AI-assisted art"],
    key_concepts: ["Generative AI", "Creative AI", "Pattern Generation"],
    ai_tools: ["AIVA", "Magenta Studio"],
    year: 1, order: 6,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "AI can create music by learning patterns from existing songs. You'll compose your own AI-assisted melody!",
    instructions: "1. Explore AI music tools\n2. Experiment with different styles\n3. Create a 1-minute composition\n4. Share your creation",
    estimated_time: "4 hours",
    difficulty: "Intermediate",
    created_at: "2024-01-06T00:00:00Z"
  },
  {
    id: "proj-007",
    title: "Smart Sorting Game",
    description: "Build a game that uses AI to sort and classify objects.",
    mission: "Create a game where AI sorts objects into categories!",
    learning_objectives: ["Learn classification algorithms", "Understand supervised learning", "Build an interactive game"],
    key_concepts: ["Classification", "Supervised Learning", "Training Models"],
    ai_tools: ["Teachable Machine", "Scratch"],
    year: 2, order: 7,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "Classification is one of the most common AI tasks. Your game will use a trained model to sort objects automatically!",
    instructions: "1. Decide what to classify (animals, shapes, etc.)\n2. Collect training images\n3. Train a model\n4. Build a Scratch game using your model",
    estimated_time: "6 hours",
    difficulty: "Intermediate",
    created_at: "2024-01-07T00:00:00Z"
  },
  {
    id: "proj-008",
    title: "Recommendation Engine",
    description: "Build a simple recommendation system like Netflix or Spotify.",
    mission: "Create a system that recommends movies or songs based on preferences!",
    learning_objectives: ["Understand recommendation algorithms", "Learn collaborative filtering", "Build a recommendation system"],
    key_concepts: ["Recommendation Systems", "Collaborative Filtering", "User Preferences"],
    ai_tools: ["Python", "Pandas"],
    year: 2, order: 8,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "Recommendation systems analyze patterns in user behavior to suggest content. You'll build your own!",
    instructions: "1. Collect data on preferences\n2. Find patterns\n3. Write simple recommendation logic\n4. Test with friends",
    estimated_time: "7 hours",
    difficulty: "Advanced",
    created_at: "2024-01-08T00:00:00Z"
  },
  {
    id: "proj-009",
    title: "AI Art Generator",
    description: "Use AI to create unique digital artwork.",
    mission: "Generate stunning artwork using AI image generation tools!",
    learning_objectives: ["Understand text-to-image AI", "Learn prompt engineering", "Explore AI creativity"],
    key_concepts: ["Generative AI", "Text-to-Image", "Prompt Engineering"],
    ai_tools: ["DALL-E", "Stable Diffusion"],
    year: 2, order: 9,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "Modern AI can create images from text descriptions. Master the art of prompt writing to generate amazing art!",
    instructions: "1. Learn about prompt engineering\n2. Experiment with different prompts\n3. Create a series of 5 artworks\n4. Explain your creative process",
    estimated_time: "5 hours",
    difficulty: "Advanced",
    created_at: "2024-01-09T00:00:00Z"
  },
  {
    id: "proj-010",
    title: "AI Ethics Debate",
    description: "Explore ethical challenges in artificial intelligence.",
    mission: "Research and present on a major ethical issue in AI!",
    learning_objectives: ["Understand AI ethics", "Analyze real-world AI issues", "Develop critical thinking"],
    key_concepts: ["AI Ethics", "Bias in AI", "Privacy", "Responsibility"],
    ai_tools: ["Research", "Presentation tools"],
    year: 2, order: 10,
    video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    content: "As AI becomes more powerful, ethical questions become more important. Research major ethical concerns in AI.",
    instructions: "1. Choose an AI ethics topic\n2. Research multiple perspectives\n3. Prepare a debate presentation\n4. Discuss with classmates",
    estimated_time: "6 hours",
    difficulty: "Advanced",
    created_at: "2024-01-10T00:00:00Z"
  }
];

export const STATIC_PROGRESS = {
  "student-001": [
    { id: "prog-001", user_id: "student-001", project_id: "proj-001", status: "completed", started_at: "2024-01-01T00:00:00Z", completed_at: "2024-01-03T00:00:00Z", submission_url: "https://example.com/proj1", grade: "A" },
    { id: "prog-002", user_id: "student-001", project_id: "proj-002", status: "in_progress", started_at: "2024-01-04T00:00:00Z", completed_at: null, submission_url: null, grade: null },
    { id: "prog-003", user_id: "student-001", project_id: "proj-003", status: "locked", started_at: null, completed_at: null, submission_url: null, grade: null },
  ]
};

const assessmentQuestions = [
  { id: "q1", question: "A self-driving car's AI identifies a stop sign in a photo. This core task is an example of:", options: ["Generative AI", "Image Classification", "Reinforcement Learning", "Text Summarization"], correct_answer: "Image Classification" },
  { id: "q2", question: "To teach an AI to distinguish between a 'cat' and a 'dog,' you must provide it with:", options: ["A faster computer", "The dictionary definition of 'cat' and 'dog'", "Many labeled pictures of cats and dogs", "A set of 'if-then' rules"], correct_answer: "Many labeled pictures of cats and dogs" },
  { id: "q3", question: "The instruction you give to an AI like ChatGPT to generate a story is called a:", options: ["Command", "Function", "Prompt", "Variable"], correct_answer: "Prompt" },
  { id: "q4", question: "A model trained only on photos of red sports cars fails to recognize a blue truck. This is a problem of:", options: ["A slow algorithm", "A biased or non-diverse training dataset", "Insufficient RAM in the computer", "A computer virus"], correct_answer: "A biased or non-diverse training dataset" },
  { id: "q5", question: "Which tool is most appropriate for a 4th-grade student to build their first image classifier with no coding?", options: ["Python with TensorFlow", "Google's Teachable Machine", "A Raspberry Pi", "Visual Studio Code"], correct_answer: "Google's Teachable Machine" },
  { id: "q6", question: "A 'black box' AI model is one where:", options: ["The computer's physical casing is black", "An AI has not been trained yet", "We cannot understand or explain its reasoning", "The dataset contains missing information"], correct_answer: "We cannot understand or explain its reasoning" },
  { id: "q7", question: "An AI that predicts a house's price in rupees is performing:", options: ["Classification", "Regression", "Clustering", "Generation"], correct_answer: "Regression" },
  { id: "q8", question: "The Python library Pandas is primarily used for:", options: ["Creating 3D graphics and games", "Building and training neural networks", "Loading, cleaning, and analyzing data in tables (DataFrames)", "Generating realistic images from text"], correct_answer: "Loading, cleaning, and analyzing data in tables (DataFrames)" },
  { id: "q9", question: "'Collaborative Filtering' is a technique used to build:", options: ["A music or movie recommendation engine", "A spam filter", "A self-driving car's navigation", "A medical diagnosis tool"], correct_answer: "A music or movie recommendation engine" },
  { id: "q10", question: "An 'API' allows a simple Scratch project to:", options: ["Run much faster on the computer", "Use the power of a large, pre-trained AI model (like Google Translate)", "Store more files and images", "Work when the internet is offline"], correct_answer: "Use the power of a large, pre-trained AI model (like Google Translate)" },
  { id: "q11", question: "When a student uses the model.fit() command in Python, they are:", options: ["Checking the model's final accuracy score", "Starting the process of training the model on the data", "Preparing and cleaning the data for use", "Saving the finished model to a file"], correct_answer: "Starting the process of training the model on the data" },
  { id: "q12", question: "The main lesson from the 'Stock Trend Predictor' project is that simple models are:", options: ["A guaranteed way to get rich", "Unreliable for complex, random systems like the stock market", "More accurate than complex models", "Only useful for predicting long-term trends"], correct_answer: "Unreliable for complex, random systems like the stock market" },
  { id: "q13", question: "An 'unplugged' activity is one that:", options: ["Uses a laptop that is not plugged into the wall", "Teaches a core AI concept without using a computer at all", "Is an optional, extra-credit project", "Has not been tested by the trainers yet"], correct_answer: "Teaches a core AI concept without using a computer at all" },
  { id: "q14", question: "A 'False Negative' in a medical AI that detects disease means:", options: ["A healthy person is correctly told they are healthy", "A healthy person is incorrectly told they are sick", "A diseased person is incorrectly told they are healthy", "A diseased person is correctly told they are sick"], correct_answer: "A diseased person is incorrectly told they are healthy" },
  { id: "q15", question: "An AI that learns to play a game by getting points (rewards) for good moves is using:", options: ["Supervised Learning", "A rule-based system", "Generative AI", "Reinforcement Learning"], correct_answer: "Reinforcement Learning" },
  { id: "q16", question: "The Python library Scikit-learn is a powerful tool for:", options: ["Creating websites", "Editing images", "Building classification and regression models", "Generating music scores"], correct_answer: "Building classification and regression models" },
  { id: "q17", question: "The main purpose of a 'train-test split' in a machine learning project is to:", options: ["Make the model train faster by using less data", "Create a backup of the dataset in case of errors", "Evaluate the model's performance on data it has never seen before", "Train two different models at the same time"], correct_answer: "Evaluate the model's performance on data it has never seen before" },
  { id: "q18", question: "A 'Convolutional Neural Network' (CNN) is a specialized AI best for:", options: ["Analyzing images", "Predicting stock prices", "Understanding the meaning of text", "Controlling a robot arm"], correct_answer: "Analyzing images" },
  { id: "q19", question: "In the context of AI, 'NLP' stands for:", options: ["Neural Logic Programming", "Non-Linear Prediction", "Natural Language Processing", "Network Layer Protocol"], correct_answer: "Natural Language Processing" },
  { id: "q20", question: "In the 'AI Musicologist' project, the AI analyzes music to find:", options: ["The lyrics of the song", "The name of the artist who performed it", "Underlying mathematical patterns in melodies and chords", "The cost of the song on a streaming service"], correct_answer: "Underlying mathematical patterns in melodies and chords" },
  { id: "q21", question: "'Data' is best described as:", options: ["The final answer to a problem", "The opinion of an expert", "Raw facts and figures, like numbers and words", "The instructions given to a computer"], correct_answer: "Raw facts and figures, like numbers and words" },
  { id: "q22", question: "In the 'Sign Language Alphabet Trainer' project, having consistent lighting is important for:", options: ["Good dataset quality and model accuracy", "Making the showcase video look professional", "Reducing the computer's processing power", "Making the project easier for the trainer to grade"], correct_answer: "Good dataset quality and model accuracy" },
  { id: "q23", question: "'Stylometry,' the concept used to analyze an author's writing, is a form of:", options: ["Generative AI", "Pattern Recognition", "Reinforcement Learning", "Rule-based AI"], correct_answer: "Pattern Recognition" },
  { id: "q24", question: "A 'human-in-the-loop' system means:", options: ["The AI has become conscious and acts like a human", "A human verifies the AI's work and handles exceptions", "Humans are a source of error in an otherwise perfect AI system", "The AI is physically inside a robot that looks like a human"], correct_answer: "A human verifies the AI's work and handles exceptions" },
  { id: "q25", question: "A 'Regression' model would be used to answer which question?", options: ["Is this email spam or not spam?", "Which of these three bird species is in the photo?", "Based on its size and location, how much will this house sell for?", "What should I write next in this story?"], correct_answer: "Based on its size and location, how much will this house sell for?" },
  { id: "q26", question: "Which tool is best for creating a chatbot that can remember your name in a conversation?", options: ["Teachable Machine", "Python with Scikit-learn", "Midjourney", "Voiceflow or Botpress"], correct_answer: "Voiceflow or Botpress" },
  { id: "q27", question: "'Feature Engineering' is the process of:", options: ["Designing new features for an app's user interface", "Creating new data columns from the original data to help the model find patterns", "Adding more processing power to the computer", "Selecting which features of the AI model to turn on or off"], correct_answer: "Creating new data columns from the original data to help the model find patterns" },
  { id: "q28", question: "The main risk of a 'Deepfake' is that it can be used to:", options: ["Create art that is not protected by copyright", "Create realistic fake videos to spread misinformation", "Take up too much storage space on a computer", "Slow down the internet"], correct_answer: "Create realistic fake videos to spread misinformation" },
  { id: "q29", question: "An AI describes an image as 'lonely' because:", options: ["The AI has real feelings of loneliness", "The image file is corrupted or has an error", "It has learned a statistical association between certain colors, shapes, and the word 'lonely' from text data", "It was a completely random guess"], correct_answer: "It has learned a statistical association between certain colors, shapes, and the word 'lonely' from text data" },
  { id: "q30", question: "The most important skill for a student to learn in the AI lab is:", options: ["The ability to type very quickly", "Resilience and a systematic approach to debugging problems", "How to memorize Python commands", "How to work alone without asking for help"], correct_answer: "Resilience and a systematic approach to debugging problems" }
];

export const STATIC_ASSESSMENTS = [
  {
    id: "assessment-001",
    title: "AI Fundamentals Assessment",
    description: "Test your knowledge of basic AI concepts",
    questions: assessmentQuestions.slice(0, 10),
    passing_score: 70,
    related_projects: ["proj-001", "proj-002", "proj-003"],
    created_at: "2024-01-01T00:00:00Z"
  },
  {
    id: "assessment-002",
    title: "Machine Learning Concepts",
    description: "Dive deeper into machine learning principles",
    questions: assessmentQuestions.slice(10, 20),
    passing_score: 70,
    related_projects: ["proj-004", "proj-005", "proj-006"],
    created_at: "2024-01-02T00:00:00Z"
  },
  {
    id: "assessment-003",
    title: "Advanced AI Topics",
    description: "Challenge yourself with advanced AI concepts",
    questions: assessmentQuestions.slice(20, 30),
    passing_score: 70,
    related_projects: ["proj-007", "proj-008", "proj-009", "proj-010"],
    created_at: "2024-01-03T00:00:00Z"
  }
];
