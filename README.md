# Document Intelligence and Knowledge Search Hub

## About This Project

This is my first full-stack MERN project built for a technical assessment. It's a document search and question-answering system where you can upload PDF and TXT files and ask questions about them using AI.

I'm still learning, so the code might not be perfect, but I tried my best to make it work.

## Features

- User authentication with JWT
- Upload PDF or TXT files (max 5MB)
- AI-powered question answering about uploaded documents
- Query history to view previous questions and answers
- Document management (view and delete)

## Tech Stack

- Frontend: React.js
- Backend: Node.js + Express.js
- Database: MongoDB
- AI: Google Gemini API (with fallback)
- File Processing: pdf-parse for PDFs, fs for TXT files

## How to Run

### Prerequisites

- Node.js (v16+)
- MongoDB (local or Atlas)
- Google Gemini API key (free tier available)

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd spotmies
```

2. Setup Backend
```bash
cd backend
npm install
```

Create `.env` file in backend folder:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/document-hub
JWT_SECRET=your_secret_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

3. Setup Frontend
```bash
cd ../frontend
npm install
```

Create `.env` file in frontend folder:
```
REACT_APP_API_URL=http://localhost:5000
```

4. Run the Application

Terminal 1 (Backend):
```bash
cd backend
npm start
```

Terminal 2 (Frontend):
```bash
cd frontend
npm start
```

App opens at http://localhost:3000

## Project Structure

```
spotmies/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── middleware/      # Auth middleware
│   ├── utils/           # Helper functions
│   ├── uploads/         # Uploaded files
│   └── server.js        # Main server file
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── services/    # API calls
│   │   └── App.js       # Main app
│   └── public/
└── README.md
```

## How It Works

### Authentication
Simple JWT-based login and signup. Passwords are hashed using bcrypt.

### Document Upload
- Accepts PDF and TXT files only
- Extracts text from documents
- Splits text into chunks (400 characters each)
- Stores in MongoDB

### AI Question Answering
- Uses Google Gemini API
- Sends document text with question to AI
- AI answers based only on uploaded documents
- Shows which document the answer came from
- Has fallback keyword search if API fails

### Query History
Saves all questions and answers for later review.

## Known Limitations

- File size limited to 5MB
- Only PDF and TXT files supported
- Basic UI, no fancy animations
- Simple error handling
- No file preview
- No refresh token implementation

## What I Learned

This was my first time:
- Building a complete MERN stack app
- Working with file uploads in Node.js
- Integrating an AI API
- Implementing JWT authentication
- Processing and chunking text

## Future Improvements

- Better error messages
- File preview
- Support for more file types (DOCX, images)
- Improved UI
- Pagination
- Better search
- Unit tests

## Environment Variables

### Backend
```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

### Frontend
```
REACT_APP_API_URL=http://localhost:5000
```

## Troubleshooting

**MongoDB Error**: Make sure MongoDB is running

**Gemini API Error**: Get free API key at https://makersuite.google.com/app/apikey

**Port Error**: Change PORT in backend .env

**CORS Error**: Make sure backend runs on port 5000, frontend on 3000

## Credits

This project was built as part of a learning and assessment process while practicing MERN stack development.

I referred to official documentation and community resources whenever I was stuck, especially:
- Google Gemini documentation
- npm package documentation
- Stack Overflow

This project helped me understand how different parts of a full-stack application work together.
