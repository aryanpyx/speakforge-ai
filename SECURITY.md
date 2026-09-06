# Security Policy

## Reporting Security Vulnerabilities

We take the security of SpeakForge AI seriously. If you discover a vulnerability or security risk, please do not disclose it publicly or create an issue in the public issue tracker.

Instead, please report it privately:
- Email: **aryanpandey52355@gmail.com**
- Subject: `[SECURITY] SpeakForge Vulnerability Report`

Please include:
1. Detailed description of the vulnerability.
2. Steps to reproduce or proof-of-concept payload.
3. Potential impact of the issue.

We will review reports promptly, investigate the root cause, and release a security fix.

## Security Best Practices in SpeakForge AI

- **Environment Variables**: All sensitive credentials, API keys, and certificates (`NEXT_AGORA_APP_CERTIFICATE`, service keys) must strictly remain on server-side runtimes and never be committed to git or exposed to client-side bundles.
- **Client Keys**: Only public publishable keys (`NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_AGORA_APP_ID`) are used in browser contexts.
- **Row-Level Security (RLS)**: PostgreSQL database tables use Supabase Row-Level Security policies to restrict data access to authenticated users.
- **HTTP Security Headers**: Next.js configurations enforce strict HTTP response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`).
