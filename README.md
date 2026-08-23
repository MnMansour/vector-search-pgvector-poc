# Vector Search & Document Ingestion Pipeline (PoC)

A lightweight, production-ready Proof of Concept (PoC) demonstrating how to transition from traditional SQL keyword queries to **Semantic Search** using **Node.js, TypeScript, OpenAI Embeddings, and PostgreSQL with pgvector**.

---

## System Architecture

1. Document Input (Runbooks / Logs / Markdown)
2. Recursive Text Splitter (@langchain/textsplitters)
3. Vector Embedding Generator (OpenAI text-embedding-3-small)
4. Persistent Storage (PostgreSQL + pgvector with HNSW Index)
5. Semantic Retrieval Engine (Cosine Distance Search <=>)

---

## Tech Stack & Key Components

- **Runtime Environment:** Node.js (v18+) with TypeScript
- **Execution Engine:** tsx (Direct TypeScript execution without build step overhead)
- **Vector Model:** OpenAI text-embedding-3-small (1,536-dimensional dense floating-point arrays)
- **Document Processing:** LangChain (@langchain/textsplitters) for header-aware recursive chunking
- **Database Engine:** PostgreSQL 16 equipped with the pgvector extension
- **Vector Indexing:** HNSW (Hierarchical Navigable Small World) for sub-millisecond nearest neighbor search
- **Containerization:** Docker & Docker Compose

---

## Repository Structure

```text
vector-search-pgvector-poc/
├── docker-compose.yml       # Postgres + pgvector service (Port 5435)
├── sample-runbook.txt       # Input document for demo ingestion
├── package.json             # NPM dependencies & scripts
├── tsconfig.json            # TypeScript configuration
├── .env.example             # Template for environment configuration
├── .gitignore               # Ignored runtime build artifacts & secrets
└── src/
    ├── db.ts                # Connection pool, pgvector extension & table creation
    ├── embedding.ts         # OpenAI API vector generation wrapper
    ├── chunker.ts           # Document text splitting logic
    └── index.ts             # Main application workflow & test query runner
```

---

## Quick Start & Setup

### 1. Prerequisites
Ensure you have the following installed locally:
- Node.js (v18 or higher)
- Docker Desktop
- An active OpenAI API Key

### 2. Installation & Environment Configuration

Clone the repository and install dependencies:

```bash
git clone [https://github.com/MnMansour/vector-search-pgvector-poc.git](https://github.com/MnMansour/vector-search-pgvector-poc.git)
cd vector-search-pgvector-poc
npm install
```

Create your .env file from the provided template:

```bash
cp .env.example .env
```

Open .env and insert your OpenAI API key:

```env
OPENAI_API_KEY=sk-proj-your-actual-api-key-here
DB_HOST=localhost
DB_PORT=5435
DB_USER=postgres
DB_PASSWORD=postgrespassword
DB_NAME=vectordb
```

---

### 3. Start Database Service

Spin up the Docker container running PostgreSQL with pgvector pre-configured on port 5435:

```bash
npm run db:up
```

---

### 4. Run the Pipeline

Execute the end-to-end ingestion and semantic search script:

```bash
npm start
```

---

## How It Works

1. **Schema Initialization (src/db.ts):** 
   Executes CREATE EXTENSION IF NOT EXISTS vector; and defines a table containing a vector(1536) column with an HNSW index configured for cosine ops (vector_cosine_ops).
2. **Text Chunking (src/chunker.ts):** 
   Splits large documents into manageable logical chunks using paragraph/header boundaries (chunkSize: 500, chunkOverlap: 50) to preserve operational context.
3. **Vector Embedding (src/embedding.ts):** 
   Transforms text chunks into dense float arrays via OpenAI's text-embedding-3-small.
4. **Semantic Retrieval (src/index.ts):** 
   Performs Cosine Distance calculations using PostgreSQL's <=> operator (Similarity = 1 - Distance).

---

## Cleanup

To stop and wipe the local vector database container:

```bash
npm run db:down
```

---

## License

This project is open-source and available under the MIT License.
