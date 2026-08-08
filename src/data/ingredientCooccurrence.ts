// Hand-curated ingredient co-occurrence graph, inspired by association mining
// over a large recipe corpus (see lucas-bruzzone/Recipes-Dataset-64k-Dishes).
// Each entry maps a normalized ingredient (see src/lib/ingredientSuggestions.ts)
// to the ingredients it commonly appears with, weighted by how strongly they
// pair (1 = mild, 2 = strong, 3 = classic pairing). `mirror` expands the map
// symmetrically so suggestions work regardless of which ingredient is scanned
// first.

const RAW_COOCCURRENCE: Record<string, Record<string, number>> = {
  garlic: { onion: 3, 'olive oil': 3, tomato: 2, lemon: 2, parsley: 2, butter: 2, chicken: 2, ginger: 1, chili: 1 },
  onion: { tomato: 3, garlic: 3, 'olive oil': 2, butter: 2, chicken: 2, beef: 2, 'bell pepper': 2, celery: 1, mushroom: 2, carrot: 1 },
  'olive oil': { garlic: 3, lemon: 2, tomato: 2, basil: 2, oregano: 1, feta: 2, parmesan: 1, chili: 1, cumin: 1 },
  tomato: { basil: 3, mozzarella: 3, onion: 3, garlic: 2, 'olive oil': 2, pasta: 2, oregano: 2, 'bell pepper': 1, cucumber: 1, avocado: 2 },
  basil: { tomato: 3, mozzarella: 3, 'olive oil': 2, garlic: 1, parmesan: 2, zucchini: 1, eggplant: 1 },
  mozzarella: { tomato: 3, basil: 3, 'olive oil': 2, parmesan: 1, oregano: 2, cauliflower: 1 },
  parmesan: { pasta: 2, butter: 1, basil: 2, egg: 1, garlic: 1, zucchini: 1, asparagus: 1 },
  pasta: { tomato: 2, parmesan: 2, 'olive oil': 2, garlic: 2, basil: 2, butter: 1 },
  chicken: { garlic: 2, onion: 2, lemon: 2, 'olive oil': 2, paprika: 2, thyme: 2, rosemary: 1, 'soy sauce': 1, mushroom: 1, butter: 1 },
  beef: { onion: 2, garlic: 2, mushroom: 2, thyme: 1, butter: 2, carrot: 1, celery: 1 },
  pork: { apple: 2, garlic: 1, onion: 1, 'soy sauce': 1, rosemary: 1, honey: 1 },
  salmon: { lemon: 2, dill: 3, garlic: 1, 'olive oil': 2, butter: 2, asparagus: 2, 'soy sauce': 1 },
  shrimp: { garlic: 3, lemon: 2, butter: 3, chili: 1, parsley: 1, 'olive oil': 1, ginger: 1 },
  egg: { butter: 2, milk: 2, cheese: 2, onion: 1, spinach: 2, tomato: 1, mushroom: 2, 'bell pepper': 2, rice: 2, avocado: 2 },
  milk: { butter: 2, egg: 2, flour: 2, sugar: 2, cinnamon: 1, vanilla: 2, honey: 1, blueberry: 1, oat: 1 },
  butter: { garlic: 2, egg: 2, flour: 2, sugar: 2, honey: 1, cinnamon: 1, lemon: 1, mushroom: 2, shrimp: 3, salmon: 2, potato: 3, apple: 1 },
  cheese: { egg: 2, pasta: 1, milk: 1, tomato: 1, cauliflower: 1, broccoli: 1 },
  rice: { 'soy sauce': 2, egg: 2, chicken: 2, onion: 1, garlic: 1, ginger: 1, pea: 1, 'black bean': 1, turmeric: 1, scallion: 1 },
  quinoa: { chickpea: 2, 'black bean': 2, avocado: 2, lime: 2, cilantro: 2, cucumber: 1 },
  potato: { butter: 3, rosemary: 2, garlic: 2, onion: 1, parsley: 1, thyme: 1, dill: 1 },
  'sweet potato': { cinnamon: 2, butter: 2, honey: 1, chili: 1, paprika: 1 },
  carrot: { ginger: 2, honey: 1, butter: 1, onion: 1, celery: 1, coriander: 1, lentil: 2, pea: 1 },
  celery: { onion: 2, carrot: 2, chicken: 1, butter: 1, thyme: 1, lentil: 1 },
  'bell pepper': { onion: 2, garlic: 2, 'olive oil': 1, chili: 1, egg: 2, mushroom: 1, tomato: 1, paprika: 1 },
  mushroom: { garlic: 2, butter: 3, onion: 2, thyme: 2, chicken: 1, beef: 2, egg: 2, spinach: 1, tofu: 1 },
  spinach: { garlic: 2, 'olive oil': 2, feta: 3, mushroom: 1, egg: 2, lemon: 1, chickpea: 1, lentil: 1, strawberry: 1 },
  broccoli: { garlic: 2, lemon: 1, 'olive oil': 1, sesame: 1, chili: 1, 'soy sauce': 1, tofu: 1, cheese: 1 },
  cauliflower: { garlic: 2, 'olive oil': 1, lemon: 1, turmeric: 1, paprika: 1, cheese: 1, mozzarella: 1 },
  zucchini: { garlic: 2, tomato: 1, 'olive oil': 2, basil: 1, lemon: 1, parmesan: 1 },
  cucumber: { dill: 3, yogurt: 2, lemon: 1, tomato: 1, mint: 1, 'olive oil': 1, quinoa: 1 },
  avocado: { lime: 3, cilantro: 3, onion: 1, tomato: 2, 'black bean': 2, egg: 2, chili: 1, quinoa: 2 },
  lemon: { garlic: 2, 'olive oil': 2, dill: 2, chicken: 2, salmon: 2, butter: 1, parsley: 1, honey: 1, blueberry: 1 },
  lime: { cilantro: 3, avocado: 3, chili: 1, ginger: 1, honey: 1, 'black bean': 1, quinoa: 2 },
  parsley: { garlic: 2, lemon: 1, butter: 1, 'olive oil': 1, tomato: 1, shrimp: 1, potato: 1 },
  cilantro: { lime: 3, avocado: 3, onion: 2, tomato: 1, garlic: 1, cumin: 2, 'black bean': 2, chili: 1 },
  thyme: { mushroom: 2, chicken: 2, lemon: 1, garlic: 1, butter: 1, rosemary: 2, celery: 1 },
  rosemary: { potato: 2, chicken: 1, 'olive oil': 2, garlic: 1, pork: 1, thyme: 2 },
  dill: { salmon: 3, cucumber: 3, yogurt: 2, lemon: 2, potato: 1 },
  ginger: { 'soy sauce': 3, garlic: 2, sesame: 1, carrot: 2, scallion: 1, honey: 1, tofu: 2, lime: 1 },
  'soy sauce': { ginger: 3, garlic: 2, rice: 2, sesame: 2, honey: 2, scallion: 2, chicken: 1, broccoli: 1, tofu: 2, pork: 1 },
  sesame: { 'soy sauce': 2, ginger: 1, broccoli: 2, 'olive oil': 1, tofu: 1 },
  scallion: { ginger: 1, 'soy sauce': 2, egg: 1, rice: 1 },
  'coconut milk': { lime: 1, cilantro: 1, ginger: 1, chickpea: 2, onion: 1, garlic: 1, turmeric: 1, lentil: 1 },
  chickpea: { garlic: 2, onion: 2, cumin: 2, 'olive oil': 2, lemon: 1, 'coconut milk': 2, spinach: 1, tomato: 1, quinoa: 2 },
  'black bean': { avocado: 2, lime: 2, cilantro: 2, onion: 2, cumin: 2, rice: 1, tomato: 1, quinoa: 2 },
  lentil: { carrot: 2, onion: 2, celery: 1, garlic: 2, cumin: 1, tomato: 1, 'coconut milk': 1, spinach: 1 },
  tofu: { 'soy sauce': 2, ginger: 2, sesame: 1, garlic: 1, broccoli: 1, mushroom: 1 },
  feta: { spinach: 3, 'olive oil': 2, tomato: 1, oregano: 1, onion: 1, mint: 1 },
  yogurt: { cucumber: 2, dill: 2, garlic: 1, lemon: 1, honey: 2, mint: 1, strawberry: 1 },
  mint: { cucumber: 1, yogurt: 2, lemon: 1, honey: 1, pea: 1, feta: 1 },
  oat: { banana: 3, cinnamon: 2, milk: 2, honey: 2, blueberry: 2, 'peanut butter': 2, apple: 1 },
  honey: { ginger: 1, lemon: 1, 'soy sauce': 2, yogurt: 2, oat: 2, banana: 1, cinnamon: 1, 'peanut butter': 2 },
  cinnamon: { 'sweet potato': 2, apple: 3, oat: 3, banana: 2, honey: 1, vanilla: 2, sugar: 1, milk: 1 },
  vanilla: { milk: 2, sugar: 2, flour: 2, egg: 2, cinnamon: 2, butter: 1, strawberry: 1 },
  flour: { sugar: 2, butter: 2, egg: 2, milk: 2, vanilla: 1, cinnamon: 1 },
  sugar: { flour: 2, butter: 2, egg: 2, milk: 2, vanilla: 2, cinnamon: 1, strawberry: 2, chocolate: 2 },
  apple: { cinnamon: 3, pork: 2, honey: 1, oat: 1, walnut: 2, butter: 1 },
  banana: { oat: 3, 'peanut butter': 3, cinnamon: 2, milk: 1, honey: 1, strawberry: 1 },
  strawberry: { sugar: 2, vanilla: 1, oat: 1, banana: 1, yogurt: 1, spinach: 1 },
  blueberry: { oat: 3, banana: 1, cinnamon: 1, lemon: 1, milk: 1, walnut: 1 },
  'peanut butter': { banana: 3, oat: 2, honey: 2, chocolate: 2 },
  chocolate: { sugar: 2, butter: 2, egg: 2, flour: 1, vanilla: 1, 'peanut butter': 2 },
  cumin: { 'black bean': 3, chickpea: 3, cilantro: 2, onion: 1, garlic: 1, chili: 1, tomato: 1, turmeric: 1 },
  paprika: { chicken: 2, potato: 1, 'sweet potato': 1, onion: 1, garlic: 1, 'bell pepper': 1, cauliflower: 1 },
  chili: { garlic: 1, lime: 2, cumin: 1, tomato: 1, onion: 1, cilantro: 1, avocado: 1 },
  oregano: { tomato: 2, mozzarella: 2, 'olive oil': 1, feta: 1, basil: 1 },
  turmeric: { ginger: 1, 'coconut milk': 1, cauliflower: 1, rice: 1, cumin: 1 },
  walnut: { apple: 2, oat: 1, honey: 1, blueberry: 1, banana: 1 },
  pea: { carrot: 1, butter: 1, onion: 1, mint: 1, rice: 1 },
  asparagus: { salmon: 2, lemon: 1, butter: 2, garlic: 1, parmesan: 1 },
  eggplant: { garlic: 2, tomato: 2, 'olive oil': 2, basil: 1, onion: 1 },
};

function mirror(
  map: Record<string, Record<string, number>>
): Record<string, Record<string, number>> {
  const result: Record<string, Record<string, number>> = {};
  for (const [a, pairs] of Object.entries(map)) {
    for (const [b, weight] of Object.entries(pairs)) {
      result[a] = result[a] ?? {};
      result[a][b] = Math.max(result[a][b] ?? 0, weight);
      result[b] = result[b] ?? {};
      result[b][a] = Math.max(result[b][a] ?? 0, weight);
    }
  }
  return result;
}

export const INGREDIENT_COOCCURRENCE: Record<string, Record<string, number>> =
  mirror(RAW_COOCCURRENCE);
