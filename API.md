# API Reference

Base URL (local): `http://localhost:4000`

## Health Check

### `GET /health`
Returns server health status.

**Response (`200 OK`):**
```json
{ "status": "ok" }
```

---

## Practice Chat Endpoints (`/api/runs`)

### `POST /api/runs`
Creates a new 3-turn Binary Search Practice Chat session.

**Response (`201 Created`):**
```json
{
  "concept": {
    "id": "binary-search-trace-31",
    "title": "Binary Search",
    "topic": "Divide & Conquer Search on Sorted Arrays",
    "notes": ["..."],
    "array": [3, 8, 12, 17, 23, 31, 38, 42, 56],
    "target": 31,
    "prompt": "Trace binary search..."
  },
  "run": {
    "sessionId": "uuid",
    "status": "active",
    "turnCount": 0,
    "maxTurns": 3,
    "hintCount": 0,
    "maxHints": 2,
    "clarificationUsed": false,
    "messages": [],
    "summary": null
  }
}
```

### `GET /api/runs/:runId`
Fetches the current state of an active or completed run.
- **Errors:** `404` if run not found or expired.

### `POST /api/runs/:runId/turns`
Submits a learner turn (empty string `""` is accepted and consumes 1 turn).

**Request Body (`zod`):** `{ message: z.string() }`
```json
{ "message": "Iteration 1: low=0, high=8, mid=4, array[4]=23" }
```

**Response (`200 OK`):**
```json
{
  "run": { "sessionId": "uuid", "status": "active", "turnCount": 1, "hintCount": 1, "messages": ["..."], "summary": null },
  "fallbackUsed": false
}
```
- **Errors:** `400` (invalid body), `404` (run not found/expired), `409` (run already completed), `500` (internal error).

### `POST /api/runs/:runId/show-solution`
Ends the run immediately, reveals the worked reference solution, and assigns `"Getting Started"`.

**Response (`200 OK`):** `{ "run": { "status": "completed", "solutionRevealed": true, "summary": { "label": "Getting Started", "reason": "...", "nextStep": "..." } } }`
- **Errors:** `404` (run not found/expired), `409` (run already completed).

---

## Learning AI Teacher Endpoints (`/api/learn`)

### `POST /api/learn/start`
Starts an isolated beginner-friendly Binary Search learning session.

**Request Body (`zod`, optional):** `{ startingTopic?: string }`
```json
{}
```

**Response (`201 Created`):**
```json
{
  "sessionId": "uuid",
  "welcomeMessage": "Welcome! I'm your Binary Search teacher...",
  "lessonTopic": "Lesson 1: What is searching?"
}
```

### `POST /api/learn/message`
Sends a message to the beginner AI teacher.

**Request Body (`zod`):** `{ sessionId: string, message: string, history?: Array<{ role: "user" | "teacher", content: string, timestamp?: number }> }`
```json
{
  "sessionId": "uuid",
  "message": "What is binary search?"
}
```

**Response (`200 OK`):**
```json
{
  "sessionId": "uuid",
  "reply": "Binary Search is a fast way to find an item in a sorted list...",
  "lessonTopic": "Lesson 1: What is searching?"
}
```
- **Errors:** `400` (invalid body or empty message), `500` (internal error).
