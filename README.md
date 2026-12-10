# doc-chat-api — Backend application

A TypeScript + Express retrieval-augmented generation backend that lets users upload documents (PDFs with complex tables and plain text) and ask questions with strict tenant isolation, atomic versioning, and hard deletes.

- **Live API:** `<>`
- **Frontend URL:** `<>`

---

## How It Works

The backend follows a layerd architecture (`Routes → Controllers → Services → Repos`):

1. **Ingestion (`POST /api/documents/upload`)**:
   - Files are buffered in memory via `multer`.
   - PDFs are parsed into structured Markdown via **LlamaParse** to preserve multi-column tables and page boundaries.
   - A table-aware chunker splits prose while keeping Markdown tables intact, attaching `pageNumber` metadata.
   - Chunks are embedded with **Gemini (`gemini-embedding-001`, 1536 dims, `RETRIEVAL_DOCUMENT`)** and stored in **MongoDB Atlas**.
2. **Atomic Versioning**:
   - Re-uploading a file with an existing `filename` for the same `userId` runs a MongoDB transaction that marks prior versions (`Doc` and `Chunk`) `isActive: false` and inserts `version + 1` as `isActive: true`.
3. **Grounded Retrieval & Q&A (`POST /api/chat`)**:
   - Queries are embedded (`RETRIEVAL_QUERY`) and searched via **MongoDB Atlas `$vectorSearch`**, pre-filtered strictly by `userId` and `isActive: true`.
   - If no chunk passes the similarity threshold (`0.55`), the API abstains rather than hallucinating.
   - Retrieved chunks are wrapped in `<untrusted_document_chunk>` XML tags with system instructions treating document text strictly as data (preventing prompt injection) and returned with inline `[1]` citations.
4. **Hard Deletes (`DELETE /api/documents/:id`)**:
   - Deletes all versions of the document and every associated vector chunk for that `userId` inside an atomic transaction.

---

## Running Locally

### Prerequisites
- Node.js 20+
- MongoDB Atlas free M0 cluster with a Vector Search index 
- Google AI Studio API key (`GEMINI_API_KEY`) & LlamaCloud API key (`LLAMA_CLOUD_API_KEY`)

### Setup & Start
```bash
npm install
cp .env.example .env   # Fill in your keys
npm run dev            # Runs on http://localhost:4000