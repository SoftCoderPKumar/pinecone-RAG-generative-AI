## Pinecone RAG Generative AI

This repository contains a Node.js project implementing a Retrieval-Augmented Generation (RAG) system using Pinecone and various AI tools. The application combines user data, document embeddings and domain knowledge stored in a vector database to generate contextually relevant AI responses.

## Project Structure

*   `server.js` - Entry point for the server
*   `config/` - Configuration files
*   `modules/` - Core modules including authentication, AI controllers, user management, and utilities
*   `public/` - Public assets (e.g., medical assistant UI)
*   `routes/` - Application routes

## Features

*   User authentication (signup, login)
*   AI-generated responses using RAG with Pinecone
*   Modular structure for scalability

## Setup

1.  Install dependencies:
2.  Configure environment variables in `config/config.js` (API keys for Pinecone, database URI, etc.).
3.  Start the server:

## Usage

*   Visit `http://localhost:4002` (or the configured port).
*   Use API endpoints defined in `routes/`.

### Run Scripts

The `package.json` includes a basic script:

```plaintext
"scripts": {
    "start": "node server.js",
    "start:dev": "node --watch server.js"
  }
```

Run `npm run start` to launch in production or `npm run start:dev` during development.

### API Endpoints (module-wise)

Endpoints are grouped according to the modules directory:

| Module | Route Prefix | Description |
| --- | --- | --- |
| auth | `/auth` | `POST /signup`, `POST /login` for users |
| gen-AI | `/gen-ai` | AI generation endpoints (RAG queries, etc.) |
| user | `/user` | `GET /profile` and other user actions |

Each module has a `routes/index.js` file which mounts controllers found in the corresponding `controllers` folder.

### Package & Dependencies

The project relies on several key packages:

*   `express` – web server framework
*   `mongoose` (or similar) – MongoDB object modeling (if used for user DB)
*   `pinecone-client` – interaction with the Pinecone vector database
*   `axios` / `node-fetch` – HTTP requests to AI services
*   `bcrypt` – password hashing for auth

### Database

User data, session info and metadata are stored in a MongoDB database (`models/user.js`). The connection is configured via `config/dbConnection.js` and referenced in `config/config.js`.

### RAG Functionality

Retrieval-Augmented Generation is implemented by:

1.  Indexing documents or user messages as embeddings in a Pinecone vector index.
2.  When the `/gen-ai` endpoint is hit, the app queries Pinecone with the incoming prompt to find the most relevant vectors.
3.  The retrieved context is combined with the user prompt and forwarded to an LLM or other AI service to generate a response.
4.  Optionally, new information can be added back to the index for future lookups.

This pattern allows the model to ground its output in external knowledge stored in the vector store instead of relying solely on the LLM's internal weights.

## License

MIT

```plaintext
node server.js
```

```plaintext
npm install
```

```plaintext
npm run start
# or
node server.js
```

```plaintext
npm install
```