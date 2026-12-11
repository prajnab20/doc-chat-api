### AI tools used

- Gemini as my coding assistant for architecture planning, and suggestions on which platforms to use for RAG and document storage
- Google Gemini APIs in the RAG pipeline for answers and document summaries.
- LlamaParse v2 API for converting multi-page PDFs with tables into markdown(this was suggested by Gemini interms of cost)

### Project rules and guardrails

- TypeScript across Next.js and Express
- Layer backend structure: routes, controllers, services, and repositories
- Scope every query to the authenticated userId and pre-filter vector search by userId and active status
- Run version rollovers and document deletes inside MongoDB transactions
- Keep retrieved chunks in XML tags so uploaded text is treated only as data
- Return numbered inline citations mapped to filename, version, page number

### Main prompts used

- Provide me an architecture idea for a document chat RAG app where users can upload PDF, text, or markdown files and ask questions answered from those files.
- Explain how MongoDB Vector Search can be used to store and search chunks from large PDFs and other file types.
- Build a parser service that reads text and markdown files directly, parses PDFs, and preserves tables during chunking.


### Where the AI was wrong

- Stale JWT accepted after switching databases: The initial requireAuth middleware only verified the JWT signature and did not check if the user existed in the database. When I switched the MongoDB URI from the default database to docucha, an old cached token in my browser still passed auth middleware and caused downstream queries to fail. I caught this while testing protected routes and updated requireAuth to verify user on every request.

- Outdated LlamaParse v1 endpoint: The initial PDF parser code called v1 api, which newer LlamaCloud accounts reject with an error requiring v2. I caught this when testing real PDF uploads and updated  to use v2.