import { INGREDIENT_COOCCURRENCE } from '../data/ingredientCooccurrence';

export interface IngredientSuggestion {
  ingredient: string;
  score: number;
}

// Map canonical ingredient keys to their common aliases (lowercase).
// Used so AI-vision results like "extra virgin olive oil" or "green onion"
// resolve to the canonical keys used in the co-occurrence graph.
const SYNONYMS: Record<string, string[]> = {
  garlic: ['garlic', 'garlic cloves', 'garlic clove'],
  onion: ['onion', 'onions', 'yellow onion', 'red onion'],
  'olive oil': ['olive oil', 'extra virgin olive oil', 'evoo'],
  tomato: ['tomato', 'tomatoes', 'cherry tomato', 'cherry tomatoes'],
  'bell pepper': ['bell pepper', 'bell peppers', 'capsicum'],
  'sweet potato': ['sweet potato', 'sweet potatoes', 'yam', 'yams'],
  'black bean': ['black bean', 'black beans'],
  'soy sauce': ['soy sauce', 'soya sauce', 'soy sauce (low sodium)'],
  'coconut milk': ['coconut milk', 'coconut cream'],
  'peanut butter': ['peanut butter'],
  scallion: ['scallion', 'scallions', 'green onion', 'green onions', 'spring onion'],
  chili: ['chili', 'chili flakes', 'chili pepper', 'chilli', 'red chili flakes'],
  mushroom: ['mushroom', 'mushrooms', 'button mushrooms'],
  cheese: ['cheese', 'cheddar', 'cheddar cheese'],
  oat: ['oat', 'oats', 'rolled oats', 'oatmeal'],
  pea: ['pea', 'peas', 'green peas'],
  shrimp: ['shrimp', 'shrimps', 'prawns', 'prawn'],
};

const PLURAL_RULES: [RegExp, string][] = [
  [/potatoes$/, 'potato'],
  [/tomatoes$/, 'tomato'],
  [/atoes$/, 'ato'],
  [/ies$/, 'y'],
  [/oes$/, 'o'],
  [/s$/, ''],
];

/** Normalize a raw ingredient string to a canonical co-occurrence key. */
export function normalizeIngredient(ingredient: string): string {
  let name = ingredient.trim().toLowerCase();
  name = name.replace(/\(.*?\)/g, '').replace(/[.,]/g, '').trim();

  for (const [canonical, aliases] of Object.entries(SYNONYMS)) {
    if (aliases.includes(name)) return canonical;
  }

  for (const [re, replacement] of PLURAL_RULES) {
    if (re.test(name)) {
      name = name.replace(re, replacement);
      break;
    }
  }

  for (const [canonical, aliases] of Object.entries(SYNONYMS)) {
    if (aliases.includes(name)) return canonical;
  }

  return name;
}

/**
 * Score additional ingredients based on how often they co-occur with the
 * given base ingredients (mirrors the association-mining approach in the
 * 64k-dishes notebook: sums pair weights, excludes what's already present).
 */
export function getIngredientSuggestions(
  baseIngredients: string[],
  n = 8
): IngredientSuggestion[] {
  const baseSet = new Set(baseIngredients.map(normalizeIngredient));
  baseSet.delete('');
  const scores = new Map<string, number>();

  for (const raw of baseIngredients) {
    const key = normalizeIngredient(raw);
    const pairs = INGREDIENT_COOCCURRENCE[key] ?? {};
    for (const [other, weight] of Object.entries(pairs)) {
      if (baseSet.has(other)) continue;
      scores.set(other, (scores.get(other) ?? 0) + weight);
    }
  }

  return [...scores.entries()]
    .map(([ingredient, score]) => ({ ingredient, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

/**
 * Find ingredients that can substitute for the given one, ranked by shared
 * co-occurrence context (a lightweight version of the notebook's co-occurrence
 * embeddings + cosine similarity).
 */
export function getSubstitutions(ingredient: string, n = 3): string[] {
  const target = normalizeIngredient(ingredient);
  const targetPairs = INGREDIENT_COOCCURRENCE[target] ?? {};
  if (Object.keys(targetPairs).length === 0) return [];

  const scored: { ingredient: string; score: number }[] = [];
  for (const [candidate, candidatePairs] of Object.entries(INGREDIENT_COOCCURRENCE)) {
    if (candidate === target) continue;
    let shared = 0;
    for (const other of Object.keys(targetPairs)) {
      if (candidatePairs[other]) shared += candidatePairs[other] * targetPairs[other];
    }
    if (shared > 0) scored.push({ ingredient: candidate, score: shared });
  }

  return scored.sort((a, b) => b.score - a.score).slice(0, n).map((s) => s.ingredient);
}
