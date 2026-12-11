# doc-chat-api

Backend API for DocChat, an app where users can sign up, upload their own documents (PDF, Markdown, or text), and ask questions with source citations.

- API health check: https://doc-chat-api-onkz.onrender.com/health
- Repo: https://github.com/prajnab20/doc-chat-api
- Architecture (HLD and LLD): ./ARCHITECTURE.md
- AI setup and prompts: ./GEMINI.md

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

## How to run it locally
Stacks
- Node.js 20+ (Express and TypeScript)
- MongoDB Atlas cluster
- Google Gemini API key
- LlamaCloud API key (used for parsing PDFs).

### Setup
```bash
npm install
cp .env.example .env   # API keys and MongoDB URI
npm run dev            # Starts server on http://localhost:4000
```

### Future Enhancements

- Rate limiting on auth, upload, and chat routes to prevent abuse and protect Gemini and LlamaParse quotas
- Refresh tokens, email verification, and password reset flows instead of relying on a single JWT
- Hybrid search (combining keyword search with vector search)
- Automated unit and integration tests covering tenant isolation, version rollovers, and abstention thresholds
- Input sanitization middlware and centrallized success and error handler
