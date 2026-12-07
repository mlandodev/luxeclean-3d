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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- The 3D hero scene (`src/components/site/HeroScene.tsx`) loads only through `React.lazy` inside `<ClientOnly>`; never import three.js or R3F statically from a route. Why: the page is server-rendered and WebGL needs a browser.
- Per-frame 3D and tilt motion writes to refs and CSS variables, never React state. Why: state updates in a frame loop re-render 60 times a second.
- Booking choices and rules live in `src/lib/booking.ts` and are shared by the form and the server function. Why: one source of truth for what can be booked.
- Visitors save bookings through `createBooking` (`src/lib/booking.functions.ts`) with the publishable key; the `bookings` table allows inserts only, with no public reads. Why: bookings hold personal details.
