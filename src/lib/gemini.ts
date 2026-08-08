// AI integration via OpenRouter (OpenAI-compatible chat completions API).
// The API key is read from VITE_OPENROUTER_API_KEY (see .env.local / .env.example).
// The client is lazily initialized so the app does not crash when no key is set;
// callers use try/catch to fall back gracefully.

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

function getApiKey(): string | undefined {
  const fromVite = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
  const fromNode = typeof process !== "undefined" ? process.env.VITE_OPENROUTER_API_KEY : undefined;
  return fromVite || fromNode || undefined;
}

function getModel(): string {
  const fromVite = (import.meta as any).env?.VITE_OPENROUTER_MODEL;
  const fromNode = typeof process !== "undefined" ? process.env.VITE_OPENROUTER_MODEL : undefined;
  return fromVite || fromNode || "google/gemma-4-26b-a4b-it:free";
}

function getVisionModel(): string {
  const fromVite = (import.meta as any).env?.VITE_OPENROUTER_VISION_MODEL;
  const fromNode = typeof process !== "undefined" ? process.env.VITE_OPENROUTER_VISION_MODEL : undefined;
  return fromVite || fromNode || "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free";
}

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: any;
}

async function complete(messages: ChatMessage[], model: string): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("VITE_OPENROUTER_API_KEY is not configured. Set it in your .env.local file.");
  }

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      response_format: { type: "json_object" },
      temperature: 0.7,
    }),
    signal: AbortSignal.timeout(120000),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenRouter request failed (${response.status}): ${detail.slice(0, 300)}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || content.trim() === "") {
    throw new Error("Empty response from OpenRouter");
  }
  return content;
}

/** Parse JSON out of a model response, tolerating markdown fences and stray text. */
function parseJSON<T = any>(text: string): T {
  let t = text.trim();
  t = t.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");

  try {
    return JSON.parse(t) as T;
  } catch {
    // fall through to extraction below
  }

  const candidates: string[] = [];
  for (const open of ["{", "["]) {
    const close = open === "{" ? "}" : "]";
    const start = t.indexOf(open);
    const end = t.lastIndexOf(close);
    if (start !== -1 && end > start) {
      candidates.push(t.slice(start, end + 1));
    }
  }
  candidates.sort((a, b) => b.length - a.length);
  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      // try the next candidate
    }
  }
  throw new Error("Could not parse JSON from model response");
}

export interface GeneratedRecipe {
  title: string;
  description: string;
  cuisine: string;
  ingredients: { name: string; quantity: string }[];
  instructions: string[];
  nutritionalInfo: { calories: number; protein: number; carbohydrates: number };
  prepTimeMinutes: number;
  servings: number;
  difficulty: "Easy" | "Medium" | "Hard";
  stepMinutes?: number[];
}

const RECIPE_SCHEMA = `
Each recipe object must have exactly this shape:
{
  "title": "Catchy recipe name",
  "description": "Brief appetizing description",
  "cuisine": "Cuisine type (e.g., Italian, Mexican)",
  "ingredients": [{ "name": "ingredient", "quantity": "e.g. 200g" }],
  "instructions": ["step 1", "step 2"],
  "nutritionalInfo": { "calories": 0, "protein": 0, "carbohydrates": 0 },
  "prepTimeMinutes": 0,
  "servings": 0,
  "difficulty": "Easy" | "Medium" | "Hard"
}`;

function normalizeRecipe(raw: any): GeneratedRecipe {
  const difficulty = ["Easy", "Medium", "Hard"].includes(raw?.difficulty) ? raw.difficulty : "Easy";
  return {
    title: String(raw?.title ?? "Untitled Recipe"),
    description: String(raw?.description ?? ""),
    cuisine: String(raw?.cuisine ?? "Home"),
    ingredients: Array.isArray(raw?.ingredients)
      ? raw.ingredients
          .map((i: any) => ({
            name: String(i?.name ?? ""),
            quantity: String(i?.quantity ?? ""),
          }))
          .filter((i: { name: string }) => i.name)
      : [],
    instructions: Array.isArray(raw?.instructions) ? raw.instructions.map(String) : [],
    stepMinutes: Array.isArray(raw?.stepMinutes)
      ? raw.stepMinutes.map((m: any) => Number(m)).filter((m: number) => Number.isFinite(m) && m > 0)
      : undefined,
    nutritionalInfo: {
      calories: Number(raw?.nutritionalInfo?.calories ?? 0),
      protein: Number(raw?.nutritionalInfo?.protein ?? 0),
      carbohydrates: Number(raw?.nutritionalInfo?.carbohydrates ?? 0),
    },
    prepTimeMinutes: Number(raw?.prepTimeMinutes ?? 0),
    servings: Number(raw?.servings ?? 2) || 2,
    difficulty,
  };
}

/** Build the OpenAI-compatible content array for an image request. */
function imageContent(base64Image: string, text: string) {
  return [
    { type: "text", text },
    { type: "image_url", image_url: { url: base64Image } },
  ];
}

/**
 * Identify ingredients from a base64 encoded image
 */
export async function identifyIngredientsFromImage(base64Image: string): Promise<string[]> {
  try {
    const content = await complete(
      [
        {
          role: "system",
          content:
            'You analyze kitchen photos. Respond only with valid JSON in this exact shape: {"ingredients": ["ingredient", "ingredient"]}.',
        },
        {
          role: "user",
          content: imageContent(
            base64Image,
            "List only the raw cooking ingredients (vegetables, fruits, meats, dairy, pantry items, etc.) visible in this image. Do not include appliances or utensils."
          ),
        },
      ],
      getVisionModel()
    );

    const parsed = parseJSON<{ ingredients?: string[] }>(content);
    return Array.isArray(parsed.ingredients) ? parsed.ingredients.filter(Boolean) : [];
  } catch (error) {
    console.error("Error identifying ingredients:", error);
    // Fallback if the API fails or no valid image
    return ["Apple", "Tomato", "Onion"];
  }
}

/**
 * Generate recipes based on provided ingredients and cuisines
 */
export async function generateRecipes(
  ingredients: string[],
  cuisines: string[]
): Promise<GeneratedRecipe[]> {
  try {
    const ingredientsList = ingredients.join(", ");
    const cuisinesList = cuisines.join(", ");

    let prompt = "Generate 4 completely different, delicious cooking recipes.";

    if (ingredients.length > 0) {
      prompt += ` Use mainly these ingredients: [${ingredientsList}], but you can assume common pantry staples (salt, pepper, olive oil) are available.`;
    } else {
      prompt += ` Suggest popular and healthy everyday meals.`;
    }

    if (cuisines.length > 0) {
      prompt += `\nThe recipes should ideally be inspired by these cuisines: [${cuisinesList}].`;
    }

    const content = await complete(
      [
        {
          role: "system",
          content: `You are a professional chef. Respond only with valid JSON. Return a JSON array of exactly 4 recipe objects.\n${RECIPE_SCHEMA}`,
        },
        { role: "user", content: prompt },
      ],
      getModel()
    );

    const parsed = parseJSON<unknown[]>(content);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(normalizeRecipe).filter((r) => r.title !== "Untitled Recipe");
  } catch (error) {
    console.error("Error generating recipes:", error);
    // Simple fallback data so the UI doesn't break completely
    return [
      {
        title: "Pantry Pasta",
        description: "A quick and delicious pasta using everyday ingredients.",
        cuisine: "Italian",
        ingredients: [
          { name: "Pasta", quantity: "200g" },
          { name: "Olive oil", quantity: "2 tbsp" },
          { name: "Garlic", quantity: "2 cloves" },
        ],
        instructions: ["Boil pasta", "Sauté garlic", "Mix together!"],
        nutritionalInfo: { calories: 450, protein: 12, carbohydrates: 60 },
        prepTimeMinutes: 15,
        servings: 2,
        difficulty: "Easy",
      },
    ];
  }
}

/**
 * Identify a dish from an image and generate a recipe for it, or parse a written recipe from an image.
 */
export async function generateRecipeFromImage(base64Image: string): Promise<GeneratedRecipe | null> {
  try {
    const content = await complete(
      [
        {
          role: "system",
          content: `You analyze kitchen photos. Respond only with valid JSON. Return a single recipe object.\n${RECIPE_SCHEMA}`,
        },
        {
          role: "user",
          content: imageContent(
            base64Image,
            "Analyze this image. If it's a finished dish, identify what it is and write a complete recipe for it. If it's a picture of a written/printed recipe, digitize it into the requested format."
          ),
        },
      ],
      getVisionModel()
    );

    return normalizeRecipe(parseJSON<unknown>(content));
  } catch (error) {
    console.error("Error generating recipe from image:", error);
    return null;
  }
}
