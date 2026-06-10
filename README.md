# InputGuard

InputGuard is an interactive Node.js and Next.js playground for learning input validation and injection prevention.

## Labs

- Login form: schema validation and parameterized SQL concepts
- Comment box: HTML output encoding and XSS prevention
- Search bar: normalization, character allowlisting, length limits, and parameterized queries

Attack samples are displayed only as inert text. The app never executes user-provided SQL, HTML, JavaScript, or shell commands.

## Security approach

- Client-side checks for usability
- Server-side Zod validation for enforcement
- Context-aware HTML encoding
- Unicode normalization
- Length limits
- Parameterized-query demonstrations
- Strict security headers

Run locally with `npm install` and `npm run dev`.
