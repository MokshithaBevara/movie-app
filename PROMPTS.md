# AI-Assisted Development — Movie Search App

## Prompts Used

1. **Initial component generation:**
   "I'm building a React app (Vite + React, JavaScript, not TypeScript) that searches
   movies using the OMDB API. Create a single component called MovieSearch that: has a
   text input and search button, fetches from OMDB on search, shows loading/error
   states, displays results as a grid of cards with poster/title/year, uses only
   useState hooks. Write clean code with comments."

2. **Firebase favorites feature:**
   "I have a React app with a MovieSearch component. I've set up Firebase Firestore
   in firebase.js exporting `db`. Add a favorite feature: heart button on each card,
   clicking saves the movie to a Firestore 'favorites' collection, clicking again
   removes it, button reflects favorited state on load. Use Firestore modular SDK
   (setDoc, deleteDoc, doc, getDocs, collection)."

3. **Default landing page fix:**
   "Right now the page is blank until the user searches. Update it so on initial
   load (useEffect) it automatically searches a default term like 'Batman' so the
   landing page isn't empty. Keep favorites and error handling working the same way."

## How AI Assisted

AI generated the full first draft of both the search component and the Firebase
integration, including state management (useState/useEffect), API error handling,
and Firestore read/write logic. This saved significant time on boilerplate — the
overall structure, styling, and grid layout were usable with minimal changes. AI
was especially useful for correctly using the Firestore modular SDK functions
(setDoc, deleteDoc, getDocs), which I hadn't used before.

## Manual Corrections After Reviewing AI Code

1. **API key bug**: After pasting my OMDB key into the generated code, searches
   failed with a 401 error. Inspecting the network request in DevTools showed the
   key was being sent as `%20b2a11dec` — a leading space had been accidentally
   included when I pasted the key. AI's code was correct; the bug was in my own
   paste, but I only found it by manually checking the actual network request,
   not by reading the code.

2. **Empty landing page**: The first version of the app showed a completely blank
   page until the user manually searched, which felt broken/unfinished on first
   load. I asked AI to add a default search on mount, and manually verified the
   fix worked by reloading the page.

3. **Verified Firestore writes manually**: Rather than trusting the "favorite"
   button worked just because it looked right in the UI, I checked the Firebase
   Console's Firestore data tab directly to confirm documents were actually being
   created/deleted, not just updating local state.