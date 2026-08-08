# AGENTS.md

## Project Overview

ChefX is a React 19 mobile-first web app that helps users discover recipes from pantry ingredients.
Users scan or upload a photo of ingredients (AI vision identifies them), the app generates recipes
via AI, and users can browse, save, and view detailed nutrition/calorie info.

## Commands

```bash
npm install        # install dependencies
npm run dev        # start dev server on port 3000 (host 0.0.0.0)
npm run build      # production build to dist/
npm run preview    # preview the production build
npm run lint       # typecheck with tsc --noEmit
```

Always run `npm run lint` after making changes.

## Tech Stack

- React 19 + Vite 6 + TypeScript
- Tailwind CSS v4 (via `@tailwindcss/vite` plugin, no config file)
- `motion/react` for animations
- `lucide-react` for icons
- AI via OpenRouter (OpenAI-compatible chat completions), keyed by `VITE_OPENROUTER_API_KEY`

## Project Structure

- `src/App.tsx` — root component, owns all navigation state and screen routing (`currentScreen`).
- `src/main.tsx` — React entry point.
- `src/screens/` — one file per screen: `WelcomeScreen`, `PreferencesScreen`, `CameraScreen`,
  `RecipesScreen`, `RecipeDetailsScreen`, `ProfileScreen`, `PremiumScreen`.
- `src/lib/gemini.ts` — all AI logic (image ingredient recognition, recipe generation, JSON
  parsing/normalization). Defines the `GeneratedRecipe` interface.
- `src/lib/ingredientSuggestions.ts` — ingredient suggestion/substitution logic based on a
  co-occurrence graph (`getIngredientSuggestions`, `getSubstitutions`, `normalizeIngredient`).
- `src/data/` — static data: `curatedRecipes.ts` (curated recipe collections grouped by dietary
  category) and `ingredientCooccurrence.ts` (weighted ingredient-pairing graph used for
  ingredient suggestions on the scan screen).
- `src/index.css` — global styles.

## Key Conventions

- **Mobile-first layout**: screens render inside a `max-w-md mx-auto` container in `App.tsx`.
- **Styling**: Tailwind utility classes with the stone/orange palette (`stone-900`, `orange-500`).
- **Screen navigation**: screens are rendered conditionally in `App.tsx` with `AnimatePresence`
  transitions; screens call callbacks (e.g. `onBack`, `onSelectRecipe`) rather than importing router.
- **Recipe data shape**: all recipes use the `GeneratedRecipe` interface from `src/lib/gemini.ts`
  (`title`, `description`, `cuisine`, `ingredients`, `instructions`, `nutritionalInfo`,
  `prepTimeMinutes`, `servings`, `difficulty`).

## AI Integration Notes

- Do not hardcode API keys. The app reads `VITE_OPENROUTER_API_KEY` at runtime; see `.env.example`.
- When the AI call fails (no key, network error), `generateRecipes` returns fallback data so the UI
  does not break. `RecipesScreen` also falls back to curated recipes from `src/data/curatedRecipes.ts`
  when AI returns nothing.
- New dietary recipe collections belong in `src/data/curatedRecipes.ts` using the `CuratedRecipe`
  shape (`GeneratedRecipe` + a `category` from `'vegetarian' | 'diet' | 'diabetes'`).
- Keep existing fallback behavior intact when modifying AI code — the app must render without a key.
