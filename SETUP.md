# Quick Setup Guide

## Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

## Step 2: Setup Backend Environment
Create `.env` file in backend folder:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/document-hub
JWT_SECRET=my_secret_key_12345
GEMINI_API_KEY=your_gemini_api_key_here
```

## Step 3: Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

## Step 4: Setup Frontend Environment
Create `.env` file in frontend folder:
```
REACT_APP_API_URL=http://localhost:5000
```

## Step 5: Start MongoDB
Make sure MongoDB is running.

## Step 6: Run the Application

Terminal 1 - Backend:
```bash
cd backend
npm start
```

Terminal 2 - Frontend:
```bash
cd frontend
npm start
```

App opens at http://localhost:3000

## Testing

1. Sign up with a new account
2. Upload a PDF or TXT file
3. Wait for processing
4. Go to "Ask Questions" and ask about your document
5. Check "History" to see queries

## Troubleshooting

- **MongoDB Error**: Make sure MongoDB is installed and running
- **Gemini API Error**: Get free key at https://makersuite.google.com/app/apikey
- **Port Error**: Change PORT in backend .env if 5000 is in use
