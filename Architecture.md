### Backend Architecture

The backend is an Express and TypeScript REST API that handles 
1. User authentication
2. File ingestion, vector search
3. Grounded question answering. 

It connects to MongoDB Atlas for storage and vector search, LlamaParse v2 for PDF table extraction, and Google Gemini for embeddings and answer generation.

### High-level backend overview

    Client[Client Request + JWT] --> Routes[Routes & Middleware]
    Routes --> Controllers
    Controllers --> Services
    Services --> Repos

    Services --> LlamaParse
    Services --> Gemini
    Repos --> MongoDB

All document metadata and vector embeddings live in a single MongoDB Atlas database (docuchat) across three collections:

- users: stores user email addresses and hashed passwords.
- docs: stores document metadata, version numbers, active status, summaries, and starter questions.
- chunks: stores parsed text chunks, page numbers, and 1536-dimension embeddings indexed by autoembed_index.

### Layered architecture

The codebase is split into four layers under src` so HTTP handling, business rules, and database queries stay separate:

### API Contracts

1. Sign up and sign in
   - `POST /api/auth/signup` hashes the password with bcryptjs, saves the user, and returns a signed JWT.
   - `POST /api/auth/login` verifies the credentials and returns a JWT.
   - Every protected route runs requireAuth, which validates the JWT.

2. Document upload and version rollover
   - `POST /api/documents/upload` accepts '.pdf', '.md', or '.txt' files in memory.
   - PDFs are uploaded to `https://api.cloud.llamaindex.ai/api/v2/parse/upload` and polled until markdown pages are ready.
   - Inside a MongoDB transaction, any earlier version with the same (userId, filename) is set to isActive: false in both docs and chunks, and the new version is inserted with isActive: true.

3. Grounded question answering
   - `POST /api/chat` embeds the question with gemini-embedding
   - `vector.repository.ts` runs $vectorSearch with pre-filters 
   - If no chunk scores at least 0.55, the service returns an abstention message without calling the generative model.

4. Document deletion
   - `DELETE /api/documents/:id` verifies the document belongs to req.userId and runs a MongoDB transaction that deletes all versions of that file from both docs and chunks.