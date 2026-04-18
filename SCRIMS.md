1. Title  
   Scrim 4.3: Fail-First Frontend Auth Flow, Then Call Protected API

2. Goal  
   Build a minimal login flow in the frontend and use the user’s Supabase access token to call your protected recipe APIs.

3. Concept (NEW ONLY)  
   Access-token propagation: signing in is not enough; the client must send the `access_token` in `Authorization: Bearer ...` for protected backend routes.  
   Why: In real SaaS apps, this is how backend ownership checks and usage limits are enforced per user on every request.

4. What to implement

- First reproduce the `401` from frontend without auth header.
- Add Supabase browser client + email/password login form.
- Read session token and call `GET /api/recipes` with bearer token.

5. Files to create/modify

- Create `lib/auth/supabase-browser.ts`
- Modify page.tsx

6. Step-by-step instructions
1. Fail-first check in page.tsx: add a temporary button that calls `/api/recipes` without headers and log response status. Confirm `401`.
1. Create `lib/auth/supabase-browser.ts`:

```ts
import { createClient } from "@supabase/supabase-js";

export const supabaseBrowser = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);
```

3. Update page.tsx to include:

- email input
- password input
- `signInWithPassword`
- button to fetch recipes using token from session

4. Core fetch logic after login:

```ts
const { data } = await supabaseBrowser.auth.getSession();
const token = data.session?.access_token;

const res = await fetch("/api/recipes?page=1&limit=5", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

5. Render response JSON on screen (or console) so you can verify `200` after login.

6. Expected outcome

- Without login/token: protected endpoint returns `401`.
- After login and token propagation: endpoint returns `200` with user-scoped recipes.
- You now understand the complete auth chain: sign-in -> session token -> protected API access.

8. Test step
1. Run app and open page.
1. Click fetch before login -> expect `401`.
1. Log in with a valid Supabase user and fetch again -> expect `200`.
1. Confirm response only contains current user’s recipes.

When done, say `validate scrim` and I’ll validate it in your short format.


Payload
{
    "title": "Description 3",
    "description": "Title 2",
    "ingredients": ["int1"],
    "cookTime": 12,
    "servings": 12
}