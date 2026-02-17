# Specification

## Summary
**Goal:** Fix production routing so the app no longer shows a generic “No page found” at the root URL or on deep/unknown links, and ensure the index route shows a loading state while Internet Identity auth initializes.

**Planned changes:**
- Update client-side routing to reliably handle the index ("/") route and deep links, redirecting users to /auth when logged out or /dashboard when logged in.
- Add an in-app Not Found fallback for unknown paths, including a clear way to navigate back to a valid route based on auth state.
- Ensure the index route renders a visible loading UI while authentication status is still initializing, and only redirects once auth state is known.

**User-visible outcome:** Visiting the base URL or navigating directly to any valid route loads correctly without “No page found”; invalid URLs show a friendly in-app Not Found page or redirect appropriately, and users see a loading indicator while login status is initializing.
