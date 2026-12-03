# PolyglotMesh — GraalVM Multi-Language Runtime Sandbox

Full-stack demo: Spring Boot backend + React/Vite frontend + GraalVM Polyglot API.

## Features
- Run JavaScript and Python code through GraalVM Polyglot
- Code editor (textarea), language picker, Run button
- Captured stdout, result, error, and execution time
- Basic restrictive context configuration
- Health and supported-languages API

> **Security note:** This is an educational/local demo, not a production-grade sandbox for hostile code. GraalVM context restrictions alone are not a substitute for OS/container isolation, CPU/memory quotas, network restrictions, and a hardened execution service. Do not expose this endpoint publicly.

## Requirements
- JDK 17+
- Maven 3.9+
- Node.js 18+
- Internet access on first build so Maven/npm can download dependencies

## Run backend
Open terminal in `backend`:
```bash
mvn spring-boot:run
```
Backend: `http://localhost:8080`

## Run frontend
Open a second terminal in `frontend`:
```bash
npm install
npm run dev
```
Frontend: `http://localhost:5173`

## API
### `GET /api/health`
### `GET /api/languages`
### `POST /api/execute`
Request:
```json
{
  "language": "javascript",
  "code": "console.log('Hello PolyglotMesh');\\n2 + 3"
}
```
Response:
```json
{
  "language": "javascript",
  "output": "Hello PolyglotMesh\\n5",
  "error": null,
  "executionTimeMs": 32
}
```

Supported language IDs: `javascript`, `python`.

## Project layout
```
PolyglotMesh/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/polyglotmesh/
│       ├── PolyglotMeshApplication.java
│       ├── controller/ExecutionController.java
│       ├── dto/ExecuteRequest.java
│       ├── dto/ExecuteResponse.java
│       └── service/PolyglotExecutionService.java
└── frontend/
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── styles.css
```


## Sample outputs
See [`OUTPUTS.md`](OUTPUTS.md) for JavaScript and Python sample programs, expected console output, a syntax-error example, and an API response example.
