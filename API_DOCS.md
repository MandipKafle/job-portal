Project API & Developer Documentation

Overview

This document describes the Job Portal app (Next.js + app router + TypeScript) APIs, data shapes, client usage patterns and developer notes. Keep this file up-to-date as the project evolves.

Quick start (dev)

- Ensure environment variables (e.g., MONGODB_URI, JWT_SECRET) are set.
- Install dependencies: npm install
- Start dev server: npm run dev
- The app runs locally (default: http://localhost:3002 in this workspace).

Auth summary

- Auth uses JWT stored in a cookie named `session-token`.
- `src/lib/auth.ts#getAuthenticatedUser(request)` reads and verifies the token. APIs use this helper to obtain the authenticated user payload.
- AuthService returns payload shaped as { userId, email, role }.

Models (short summary)

- User (src/models/User.ts)
  - Fields: name, email, password, role, candidateProfile, recruiterProfile, etc.

- Job (src/models/Job.ts)
  - Fields: title, company, recruiterId, description, location, salaryRange, type, etc.

- Application (src/models/Application.ts)
  - Fields: candidateId, jobId/reference, status, resumeUrl, coverLetter, timestamps.

- SavedJob (src/models/SavedJob.ts)
  - Fields: userId, jobId

- Conversation (src/models/Conversation.ts)
  - Fields: participants [User._id], lastMessage -> Message.\_id

- Message (src/models/Message.ts)
  - Fields: conversationId, senderId, receiverId, content, read, timestamps

- Notification (src/models/Notification.ts)
  - Fields: userId, title, message, read, timestamps

API response wrapper

All routes use `apiResponse` / `apiError` helper located at `src/lib/api-response.ts`.
Successful responses use the shape:

{
success: true,
data: <payload>
}

Error responses use:

{
success: false,
error: "message",
details?: ...
}

API Reference

Note: most server routes require authentication via `session-token` cookie. If the API returns 401 Unauthorized, ensure the cookie is present.

1. Authentication

- POST /api/auth/login
  - Body: { email, password }
  - Response: { data: { token, user } }
  - Client: sets `session-token` cookie (handled in auth route)

- POST /api/auth/logout
  - Clears session cookie

- POST /api/auth/register
  - Body: { name, email, password, role, ... }

2. User / Profile

- GET /api/users/me
  - Auth required.
  - Response: { data: User } (password excluded)

- PATCH /api/users/me
  - Auth required.
  - Body (partial): { resumeUrl?: string, name?: string }
  - Response: { data: updatedUser }
  - Use: profile page uses this to persist candidate resume URL.

3. Jobs

- GET /api/jobs
  - Returns jobs list: { data: Job[] }

- GET /api/jobs/:id
  - Returns single job

4. Applications

- GET /api/applications
  - Auth required (returns candidate's applications or admin/recruiter views depending on role).
  - Response: { data: Application[] }

- POST /api/applications
  - Auth required (candidate)
  - Body: { jobId, resumeUrl, coverLetter }
  - Response: { data: Application }
  - Note: Applications bypass admin reviews and are immediately routed to the recruiter with status `'forwarded'`.

- GET /api/applications/:id
  - Auth required; access controlled by job owner / candidate / admin

5. Saved jobs

- GET /api/saved
  - Auth required. Returns saved records populated with job details: { data: SavedJob[] }

- POST /api/saved
  - Auth required. Body: { jobId }
  - Creates a SavedJob for the authenticated user.
  - Response: { data: savedRecord }

- DELETE /api/saved?jobId=<id>
  - Auth required. Removes the saved job for the user.

6. Conversations & Messages (Messaging)

- GET /api/conversations
  - Auth required.
  - Returns conversations for authenticated user. Each conversation includes `participants` (populated) and `lastMessage` (populated where available).
  - Response: { data: Conversation[] }
  - Note: each conversation object now includes `unreadCount` (number of unread messages for the authenticated user in that conversation).

- POST /api/conversations
  - Auth required.
  - Body: { participantId }
  - Finds or creates a two-party conversation between authenticated user and `participantId`.
  - Response: { data: Conversation }

- GET /api/conversations/:id/messages
  - Auth required; user must be a participant.
  - Returns messages for a conversation sorted ascending by createdAt.
  - Response: { data: Message[] }

- POST /api/conversations/:id/messages
  - Auth required; user must be a participant.
  - Body: { content }
  - Creates a Message (conversationId, senderId, receiverId, content). Updates conversation.lastMessage. Also creates a Notification for the receiver.
  - Response: { data: Message }
  - Real-time: the server emits an immediate realtime event for the new message so connected clients receive it without polling. The realtime server will also emit an `unread_update` event with the new unread count for the receiver.

- PATCH /api/conversations/:id/messages
  - Auth required; user must be a participant.
  - Body: { messageIds: string[] }
  - Marks provided message IDs as read (sets read = true).
  - Response: { data: { modifiedCount: number } }
  - Real-time: after marking messages as read the server will emit an `unread_update` for the conversation and participant so clients can refresh unread counts.

Realtime events (Socket.IO)

- Connection/auth: clients connect to the realtime server with the `session-token` cookie. The realtime server verifies the JWT and attaches the user payload to the socket.

- message
  - Emitted by the realtime server when a new message is available for a conversation.
  - Payload: full Message document.

- unread_update
  - Emitted when the unread count for a conversation changes for a user.
  - Payload: { type: 'unread_update', conversationId: string, userId: string, unreadCount: number }

- message:delivered
  - Emitted by clients when a message has been delivered to an endpoint (optional). Re-broadcast by server to conversation room and sender sockets.
  - Payload: { messageId, conversationId, toUserId }

- message:read
  - Emitted by clients when a message has been read. Re-broadcast by server to conversation room and sender sockets.
  - Payload: { messageId, conversationId, readerId }

Realtime server notes

- The realtime server is implemented in `realtime-server.js` and listens on port 4000 by default.
- It authenticates socket connections using the `session-token` cookie and JWT_SECRET.
- CORS is controlled via the `REALTIME_CORS` environment variable; default allowed origins are `http://localhost:3002` and `http://localhost:3000`.
- The server accepts `server:message` events from trusted server-side emitters (the API uses a short-lived socket/emit helper) and broadcasts messages and unread updates.

7. Notifications

- GET /api/notifications
  - Auth required. Returns notifications for user: { data: Notification[] }

- There's an existing `NotificationService` with helper functions under `src/services/notification.service.ts`.

Client usage patterns / examples

- Fetch current user:

const res = await fetch('/api/users/me');
const json = await res.json();
const me = json.data;

- One-Click Apply (client):

fetch('/api/applications', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ jobId, resumeUrl, coverLetter }),
});

- Save/Unsave Job:

POST /api/saved -> body { jobId }
DELETE /api/saved?jobId=<id>

- Start or open conversation (from a profile):

const res = await fetch('/api/conversations', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ participantId: '<user-id>' }),
});
const convo = (await res.json()).data;
window.location.href = `/candidate/messages?convo=${convo._id}`;

- Send message:

POST /api/conversations/:id/messages { content }

Developer notes & conventions

- API handlers use Next.js route handlers under `src/app/api/*`.
- Database connection helper: `src/lib/mongodb.ts` exposes `dbConnect()`.
- Use `apiResponse({ data })` and `apiError(message, status?)` for consistent JSON responses.
- For models, follow `mongoose` patterns already in `src/models/*`. Prevent double-compilation during dev by using `mongoose.models.ModelName || mongoose.model('ModelName', Schema)`.
- Validation: `src/lib/validation.ts` uses zod for request validation in some services — reuse these for new endpoints.

Testing & manual checks

- Type-check: npx tsc --noEmit
- Run dev server: npm run dev
- Use browser devtools or curl/postman to exercise endpoints. Remember to include the `session-token` cookie for authenticated endpoints.

How to keep this doc updated

- When you add or change any API route, update the corresponding section in this `API_DOCS.md` with the path, method, auth requirement, request body, and response shape.
- Add examples of common client flows where helpful (apply, save, message, profile update).

Future work suggestions (prioritized)

1. Add real-time messaging (Socket.IO or WebSocket) for live conversation updates.
2. Implement resume file upload with server storage (S3/Cloudinary/local) and an upload API.
3. Improve unread counts: add server-side unread counters per conversation and return them in `GET /api/conversations`.
4. Add client-side route guards to redirect unauthorized users to `/login`.
5. Add unit/integration tests for critical APIs.

Contact / contributor instructions

- Code is under `main` branch. Make small, focused commits per feature.
- Run `npx tsc --noEmit` and `npm run dev` locally before pushing.

---

Generated: 2026-06-04 — Update this file when APIs or shapes change.
