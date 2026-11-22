# Acadexa — Google Stitch MCP Integration & Setup

**Date:** 2026-11-22  
**Status:** CONFIGURED / REQUIRES USER OAUTH AUTHENTICATION  
**Integration:** Google Stitch AI Design System & Screen Generation Tool

---

## 1. Overview & Current Status

Google Stitch is the design platform selected to generate modern, role-specific UI prototypes, design systems, and frontend components for Acadexa.

During the Phase 0 MCP connection diagnostic, the following status was determined:
* **Server Discovery:** **SUCCESS** — Stitch MCP toolset is registered in Antigravity (`17` tools discoverable, including `create_project`, `create_design_system`, `generate_screen_from_text`, `list_screens`, etc.).
* **Process Execution:** **SUCCESS** — Spawns via `npx -y mcp-remote https://stitch.googleapis.com/mcp`.
* **API Authentication:** **REQUIRES AUTHENTICATION CREDENTIAL**
  * When executing `list_projects`, the endpoint returned:
    ```
    Request is missing required authentication credential. 
    Expected OAuth 2 access token, login cookie or other valid authentication credential. 
    See https://developers.google.com/identity/sign-in/web/devconsole-project.
    ```

---

## 2. Root Cause Analysis

In `C:\Users\Windows\.gemini\config\mcp_config.json`, the Stitch server is currently configured with:
```json
"StitchMCP": {
  "$typeName": "exa.cascade_plugins_pb.CascadePluginCommandTemplate",
  "command": "npx",
  "args": [
    "-y",
    "mcp-remote",
    "https://stitch.googleapis.com/mcp",
    "--header",
    "X-Goog-Api-Key: [API_KEY]"
  ]
}
```

Google's `stitch.googleapis.com/mcp` endpoint enforces Google OAuth2 authorization (user bearer token or authenticated developer cookie) to access user design projects. An API key (`X-Goog-Api-Key`) alone is insufficient for user-scoped design project access.

---

## 3. Instructions to Authenticate Stitch MCP

To enable automated screen and variant generation for Phase 1:

1. **Sign in to Google Stitch Web Console:**
   * Open [https://stitch.withgoogle.com](https://stitch.withgoogle.com) in your browser.
   * Sign in with your authorized Google developer account.
2. **Authorize the Antigravity Plugin / MCP Integration:**
   * If using Google Cloud project OAuth credentials:
     * Generate an OAuth2 access token with Stitch API scopes.
     * Configure the authorization header in `~/.gemini/config/mcp_config.json`:
       ```json
       "Authorization": "Bearer <YOUR_OAUTH_ACCESS_TOKEN>"
       ```
   * Alternatively, if using the Stitch Web UI:
     * Create the base **"Acadexa Design System"** project directly at [https://stitch.withgoogle.com](https://stitch.withgoogle.com).
     * Screens can be exported or synced via the design system specifications detailed in `docs/UI_DESIGN_SYSTEM.md`.

---

## 4. Phase 0 Workaround & Fallback Strategy

Stitch MCP is not a blocker for Phase 0 planning, data modeling, architecture, or documentation.

All foundational design guidelines, typography, component hierarchies, and responsive specifications have been fully codified in:
* [`docs/UI_DESIGN_SYSTEM.md`](file:///e:/SAAS/nexora/docs/UI_DESIGN_SYSTEM.md)

Phase 1 screen generation can proceed either:
1. Programmatically via Stitch MCP once OAuth authentication is refreshed.
2. Directly inside Next.js using Tailwind CSS and Radix UI primitives built to match the design system tokens.
