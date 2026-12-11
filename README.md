# doc-chat-api

Backend API for uploading documents (PDFs with complex tables and plain text) and asking questions against them. Built with TypeScript, Express, MongoDB Atlas, LlamaParse, and Gemini.


## Architecture

Standard layered setup: routes -> controllers -> services -> repos.

- Auth: JWT-based user auth. Every document and vector chunk is scoped to userId.
- Parsing & Embeddings: PDFs are converted to Markdown via LlamaParse and embedded with Gemini.
- Versioning: Re-uploading a file with the same filename runs a MongoDB transaction that marks older versions as isActive: false and saves new version as active.
- Grounded Answers: Vector search runs and if nothing matches, the API abstains.

## API Endpoints

Protected routes require "Authorization: Bearer <token>".

### Auth
- `POST /api/auth/signup` - Register a new user.
  - Body: `{ "name": "Jane", "email": "test@example.com", "password": "secret1234" }`
- `POST /api/auth/login` - Authenticate and get a JWT token.
  - Body: `{ "email": "test@example.com", "password": "secret1234" }`

### Documents
- `POST /api/documents/upload` (Auth required) - Upload a PDF or TXT file (multipart/form-data, field: file). Parses, chunks, embeds, and indexes the document.
- `DELETE /api/documents/:id` (Auth required) - Hard-deletes all versions and vector chunks for that document in a single transaction.

### Chat
- `POST /api/chat` (Auth required) - Ask a question across your active documents.
  - Body: `{ "question": "What was the Q3 revenue?" }`

## Running Locally

### Prerequisites
- Node.js 20+
- MongoDB Atlas M0 cluster with a Vector Search index
- GEMINI_API_KEY, LLAMA_CLOUD_API_KEY, and JWT_SECRET

### Setup
```bash
npm install
cp .env.example .env   # API keys and MongoDB URI
npm run dev            # Starts server on http://localhost:4000