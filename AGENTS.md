<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application rules
- Keep public pages in src/routes and signed-in pages under the managed _authenticated layout; TanStack Start is the sole router.
- Keep price calculation in src/lib/pricing.ts and application validation in src/lib/application-rules.ts, with tests in src/test, so simulation and server decisions stay aligned.
- Derive ownership from verified server auth and check admin roles through has_role; privileged writes import the generated server client inside handlers only.
- Enforce inspection capacity atomically in the database trigger and use Asia/Jakarta calendar dates in both UI and server validation, preventing concurrent overbooking and timezone drift.
- Keep official contacts and payment instructions consistent with project memory; deployment instructions must distinguish checked Lovable hosting from unverified VPS setup.
- For standalone VPS deployment, preserve the existing Auth/Data/Storage API contract with a compatible self-hosted stack rather than substituting plain PostgreSQL; keep Cloud unchanged until verified cutover.
- Keep VPS deployment templates in `deploy/hostinger/`; templates contain no secrets and must not alter the active Lovable Cloud connection.
