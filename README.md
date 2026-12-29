# Veritrail example: a booking app with GDPR findings

A small booking app – the kind Lovable, Bolt, Cursor or Claude Code writes in an afternoon – with the mistakes such apps
often have. Run [Veritrail](https://veritrail.eu/?utm_source=github&utm_medium=example-repo) on it to see where
personal data goes and what to fix.

Veritrail maps where personal data goes in your code and turns it into GDPR documentation.

```bash
git clone https://github.com/pstuhr666-cloud/veritrail-example-booking
cd veritrail-example-booking
npx veritrail-cli scan
```

Output (Veritrail 1.1.1, 28 December 2026):

```text
✗ risk  VT-LOG-001   Personal data written to logs
        src/app/api/bookings/route.ts:6  console.log(email…) – email
        path: src/app/api/bookings/route.ts:5 req.json(…) → src/app/api/bookings/route.ts:6 console.log(…)
✗ risk  VT-RLS-001   Table with personal data and no Row Level Security
        supabase/migrations/001_init.sql:2  Table bookings (name, email, phone)
! warn  VT-AI-001    Data sent to an AI model provider
        src/app/api/assistant/route.ts:1  Prompts go to OpenAI (US) · personal fields in the prompt: name · transfer basis not verified
        path: src/app/api/assistant/route.ts:7 req.json(…) → src/app/api/assistant/route.ts:8 openai.chat.completions.create(…)
! warn  VT-RET-001   Personal data with no retention rule
        supabase/migrations/001_init.sql:2  Table bookings (name, email, phone)
! warn  VT-RET-001   Personal data with no retention rule
        supabase/migrations/001_init.sql:12  Table staff_notes (health)
! warn  VT-SPECIAL-001 Special category data (Art. 9)
        supabase/migrations/001_init.sql:12  Table staff_notes: health (allergies)
! warn  VT-VEN-001   Non-EU vendor without a verified transfer basis
        src/lib/supabase.ts:1  Supabase – US (EU region selectable)
· info  VT-AIACT-001 Generative AI shown to users (AI Act)
        src/app/api/assistant/route.ts:8  OpenAI generates content for users

Personal data to others  followed through the code; a path that is not found does not mean that no data is sent
        name → OpenAI  src/app/api/assistant/route.ts:8
        email, name → Resend  src/lib/mail.ts:6

Data map  2 processing activities · 3 vendors (Supabase, Resend, OpenAI)
Findings  2 risk · 5 warn · 1 info
```

The scan also writes [`privacy.yaml`](privacy.yaml): the data map as a file in git – tables with personal data, vendors
with country and transfer basis, and a summary of the findings. Lines marked `# detected` are rewritten on every scan.
Lines marked `# human` (purpose, legal basis, retention, data processing agreement) are for you to fill in, and are
kept on every rescan.

## What is wrong, and how to fix it

| Finding | Why it matters | Fix |
|---|---|---|
| **VT-RLS-001** `bookings` has no Row Level Security | With Supabase the browser can talk to the database with the public anon key. Without RLS, and with the default grants, anyone with that key can read every booking. | `alter table public.bookings enable row level security;` plus a policy for the staff who may read bookings. |
| **VT-LOG-001** Email (and phone) in `console.log` | Logs go to the hosting provider, are often kept for weeks and can be read by the whole team. | Log the booking id, not the person. |
| **VT-AI-001** Customer name and note sent to OpenAI | The AI provider becomes a recipient of personal data. It belongs in your records, and outside the EU it needs a transfer basis. | Send only what the reply needs, record the vendor in `privacy.yaml`, or use a provider in the EU. |
| **VT-SPECIAL-001** Allergies in `staff_notes` | Health data is a special category (Art. 9) with stricter rules, on top of a legal basis under Art. 6. | Keep it only if you need it, with a clear purpose, narrow access and deletion. |
| **VT-RET-001** No retention rule | Bookings are kept forever. | A scheduled delete, e.g. `delete from public.bookings where starts_at < now() - interval '<your period>';` The period is your decision. |
| **VT-VEN-001** Supabase without a verified transfer basis | A US company that lets you pick an EU region, but the region is not in the code. (Resend is also in the US; `privacy.yaml` lists it with the EU-US Data Privacy Framework as its transfer basis.) | Set the region and the transfer basis in `privacy.yaml`, and check that you have a data processing agreement. |

Each rule is explained in the terminal: `npx veritrail-cli explain VT-RLS-001`. All rules: `npx veritrail-cli rules`.

A finding means "look here", not "this breaks the law". If a finding is acceptable, silence it with a reason in the
code – `// veritrail-ignore VT-LOG-001: logs a count, not a person` – or in the `ignore:` list in `privacy.yaml`.

## In CI

[`.github/workflows/privacy.yml`](.github/workflows/privacy.yml) runs the scan on every push and pull request and
uploads the findings as SARIF to GitHub code scanning, so they show up in the **Security** tab and as annotations on
pull requests – next to CodeQL's, if you use it.

This repository keeps its findings on purpose, so the workflow uses `--fail-on never` and stays green. In your own
repository, leave it at `--fail-on risk` (the default): a pull request that adds a risk then fails the check.

## About

- The CLI runs locally: no account, no network calls (unless you choose `--upload`), rule-based – the same commit gives the same findings.
- It reads names and patterns, not runtime behaviour. It cannot see settings made only in a dashboard (an RLS policy
  added by hand, a region chosen in the Supabase console) – that is what the `# human` lines are for.
- Docs: https://veritrail.eu/docs/cli/ · MCP server for your AI assistant: https://veritrail.eu/docs/mcp/
- This example contains no real personal data. Names, addresses and keys are placeholders.
- License: MIT No Attribution – copy anything you like.
