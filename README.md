# Payload Bench

**Design API scenarios. Generate tests. Catch frontend failures.**

Payload Bench is a developer workbench for frontend engineers who build API-driven applications. It helps you import an OpenAPI specification, inspect endpoints, test real API responses, create realistic edge-case scenarios, and export ready-to-use MSW, Vitest, and Playwright test files.

---

## Why Payload Bench Exists

Most frontend developers test their UI against the **happy path** — the successful API response.

For example, you build an Orders dashboard around this response:

```json
{
  "orders": [
    { "id": 101, "status": "completed", "total": 250 }
  ]
}
