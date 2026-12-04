---
name: signature-audit-trail
description: Use when designing or building e-signature flow for Aqdi: signing links, OTP, signature capture, audit log, optional biometric or ID evidence.
---

# E-signature with an audit trail

Claim only "simple electronic signature with audit trail". Do not promise legal validity; rules differ by country (in Egypt a full-effect signature may need a licensed authority). Say this in the UI footer and README.

- Signing link: random 128-bit token, stored hashed, expires (default 14 days), single use per signer, revocable by the sender. No account needed for the signer.
- Identity checks, cheapest first: OTP by email or WhatsApp; then optional WebAuthn (device biometric unlock is proof the signer unlocked their device, it is not a stored fingerprint); ID card photo + selfie only as a later optional phase.
- Sensitive data (ID photos): private storage bucket, signed URLs with short expiry, explicit consent text, delete on request, never in logs.
- Capture: drawn or typed signature as image, plus signer name, timestamp (UTC), IP, user agent, OTP verified flag, consent checkbox text and version.
- Audit table is append-only (RLS: insert only, no update or delete for users). Record events: created, sent, opened, otp_sent, otp_ok, signed, downloaded, voided.
- At completion: freeze contract content, hash it (SHA-256), store hash, generate PDF, email both parties the PDF and verification code.
- Use the `supabase-rls` and `security-no-secrets` skills. Service role key only in server functions.
