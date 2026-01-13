
import { 
  GoogleGenAI, 
  Type, 
  FunctionDeclaration,
  LiveServerMessage, 
  Modality,
  GenerateContentResponse
} from "@google/genai";
import { MOCK_PRODUCTS } from '../constants';
import { Product, ImageAspectRatio, ImageSize, CartItem } from '../types';

// NOTE: process.env.API_KEY is assumed to be available
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Helper: Rate Limiter & Retry Logic ---

// Simple queue to prevent firing all requests at once
class RequestQueue {
  private queue: (() => Promise<any>)[] = [];
  private processing = false;
  private lastRequestTime = 0;
  private minDelay = 3000; // Increased to 3s to strictly avoid 429 errors on free tier

  add<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await fn();
          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
      this.process();
    });
  }

  private async process() {
    if (this.processing || this.queue.length === 0) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const now = Date.now();
      const timeSinceLast = now - this.lastRequestTime;
      
      if (timeSinceLast < this.minDelay) {
        await new Promise(r => setTimeout(r, this.minDelay - timeSinceLast));
      }

      const task = this.queue.shift();
      if (task) {
        try {
          await task();
        } catch (e) {
          console.error("Queue task failed", e);
        }
        this.lastRequestTime = Date.now();
      }
    }
    this.processing = false;
  }
}

const globalRateLimiter = new RequestQueue();

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function callWithRetry<T>(fn: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  // Wrap the actual API call in the rate limiter
  return globalRateLimiter.add(async () => {
    try {
      return await fn();
    } catch (error: any) {
      const status = error.status || error.code || 500;
      const msg = error.message || '';
      
      // Retry on 429 (Resource Exhausted), 503 (Service Unavailable), or overload messages
      if (retries > 0 && (
          status === 429 || 
          status === 503 || 
          msg.includes('quota') || 
          msg.includes('overloaded')
      )) {
        console.warn(`Gemini API Error (${status}). Retrying in ${delay}ms...`);
        await wait(delay);
        // Retry logic inside the queue wrapper
        return callWithRetryOriginal(fn, retries - 1, delay * 2);
      }
      throw error;
    }
  });
}

// Internal helper to retry without re-queueing
async function callWithRetryOriginal<T>(fn: () => Promise<T>, retries: number, delay: number): Promise<T> {
    try {
      return await fn();
    } catch (error: any) {
      const status = error.status || error.code || 500;
      if (retries > 0 && (status === 429 || status === 503)) {
        await wait(delay);
        return callWithRetryOriginal(fn, retries - 1, delay * 2);
      }
      throw error;
    }
}

// In-memory cache for recommendations to reduce API calls
const recommendationsCache: { [key: string]: Product[] } = {};

// --- Fuzzy Search Utils ---

// Levenshtein distance for typo tolerance
const levenshtein = (a: string, b: string): number => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          Math.min(matrix[i][j - 1] + 1, matrix[i - 1][j] + 1)
        );
      }
    }
  }

  return matrix[b.length][a.length];
};

export const localFuzzySearch = (query: string): Product[] => {
  if (!query) return [];
  const terms = query.toLowerCase().split(/\s+/).filter(t => t.length > 0);
  
  const scored = MOCK_PRODUCTS.map(p => {
    let score = 0;
    const name = p.name.toLowerCase();
    const desc = p.description.toLowerCase();
    const category = p.category.toLowerCase();
    const tags = p.tags.map(t => t.toLowerCase());

    terms.forEach(term => {
      // Exact matches (High weight)
      if (name.includes(term)) score += 10;
      if (category.includes(term)) score += 8;
      if (tags.some(t => t.includes(term))) score += 6;
      if (desc.includes(term)) score += 1;

      // Fuzzy matches (Levenshtein) for terms > 3 chars
      if (term.length > 3) {
        const nameWords = name.split(/\s+/);
        if (nameWords.some(w => levenshtein(w, term) <= 2)) score += 5;
        if (tags.some(t => levenshtein(t, term) <= 2)) score += 4;
        if (levenshtein(category, term) <= 2) score += 4;
      }
    });

    return { product: p, score };
  });

  return scored
    .filter(s => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map(s => s.product);
};

const performSemanticSearch = async (query: string): Promise<Product[]> => {
  const ai = getAI();
  // Limit context to prevent token overflow with 150 items
  const productContext = MOCK_PRODUCTS.slice(0, 100).map(p => ({ id: p.id, name: p.name, tags: p.tags, description: p.description }));

  const prompt = `
    User search query: "${query}"
    Available products: ${JSON.stringify(productContext)}
    Find the best matching products based on semantic meaning.
    Return a JSON array of product IDs.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    }));
     const searchIds = JSON.parse(response.text || '[]');
     return MOCK_PRODUCTS.filter(p => searchIds.includes(p.id));
  } catch (error) {
    console.error("Semantic search error", error);
    return [];
  }
};

// --- Hybrid Search ---
export const smartSearch = async (query: string): Promise<Product[]> => {
  // 1. Local Fuzzy Search (Fast, handles typos)
  const localResults = localFuzzySearch(query);

  // 2. Conditional Semantic Search
  // If local results are sparse or query implies semantic intent (multiple words), use AI.
  // We combine both for maximum robustness.
  let aiResults: Product[] = [];
  if (localResults.length < 5 || query.split(' ').length > 1) {
    aiResults = await performSemanticSearch(query);
  }

  // 3. Merge & Deduplicate
  const combined = [...localResults];
  const seenIds = new Set(localResults.map(p => p.id));

  aiResults.forEach(p => {
    if (!seenIds.has(p.id)) {
      combined.push(p);
      seenIds.add(p.id);
    }
  });

  return combined;
};

// --- Recommendation Logic ---
export const getRecommendations = async (userPreferences: string[]): Promise<Product[]> => {
  const cacheKey = userPreferences.slice().sort().join(',');
  if (recommendationsCache[cacheKey]) {
    return recommendationsCache[cacheKey];
  }

  const ai = getAI();
  const productContext = MOCK_PRODUCTS.slice(0, 50).map(p => ({ id: p.id, name: p.name, tags: p.tags, description: p.description }));
  
  const prompt = `
    You are a shopping assistant.
    User preferences: ${userPreferences.join(', ')}.
    Available products: ${JSON.stringify(productContext)}.
    Return a JSON array of product IDs (strings) that best match the user's preferences.
    Prioritize items that match the tags or description.
    Return ONLY the JSON array.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    }));

    const recommendedIds = JSON.parse(response.text || '[]');
    const results = MOCK_PRODUCTS.filter(p => recommendedIds.includes(p.id));
    
    // Update Cache
    if (results.length > 0) {
        recommendationsCache[cacheKey] = results;
    }
    
    return results.length > 0 ? results : MOCK_PRODUCTS.slice(0, 4);
  } catch (error) {
    console.error("Error getting recommendations:", error);
    return MOCK_PRODUCTS.slice(0, 4); // Fallback to featured
  }
};

// --- Product Details AI Features ---

export interface ReviewSummary {
  verdict: string;
  pros: string[];
  cons: string[];
  sentimentScore: number; // 0 to 100
}

export const generateProductReviewSummary = async (product: Product): Promise<ReviewSummary> => {
  const ai = getAI();
  const prompt = `
    Act as a product expert. Analyze the following product: ${product.name} - ${product.description}.
    Category: ${product.category}.
    Simulate an aggregate analysis of ${product.reviews} customer reviews with an average rating of ${product.rating}.
    
    Provide:
    1. A "Verdict" (one catchy sentence summary).
    2. 3 key Pros.
    3. 3 key Cons.
    4. A sentiment score (0-100).
    
    Return pure JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            verdict: { type: Type.STRING },
            pros: { type: Type.ARRAY, items: { type: Type.STRING } },
            cons: { type: Type.ARRAY, items: { type: Type.STRING } },
            sentimentScore: { type: Type.NUMBER }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}') as ReviewSummary;
  } catch (error) {
    return {
      verdict: "A solid choice in its category.",
      pros: ["High quality", "Good value", "Reliable"],
      cons: ["Limited availability"],
      sentimentScore: 85
    };
  }
};

export const askProductQuestion = async (product: Product, question: string, history: any[] = []) => {
  const ai = getAI();
  const prompt = `
    You are an expert on the product: "${product.name}".
    Description: ${product.description}
    Category: ${product.category}
    Price: $${product.price}
    
    Answer the user's specific question about this product. Keep it concise, helpful, and sales-oriented but honest.
    Question: ${question}
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [...history, { role: 'user', parts: [{ text: prompt }] }],
    }));
    return response.text;
  } catch (error) {
    return "I couldn't find the answer to that right now.";
  }
};

// --- Comparison Logic ---
export interface ComparisonResult {
  summary: string;
  features: Array<{ feature: string, values: string[] }>;
  winnerId: string;
  winnerReason: string;
}

export const generateComparison = async (products: Product[]): Promise<ComparisonResult> => {
  const ai = getAI();
  const productData = products.map(p => ({
    id: p.id,
    name: p.name,
    price: p.price,
    description: p.description,
    rating: p.rating
  }));

  const prompt = `
    Compare these products: ${JSON.stringify(productData)}.
    Create a comparison matrix.
    1. "summary": A brief paragraph comparing them.
    2. "features": Identify 4-5 key distinctive features (e.g. Battery, Material, Use Case) and list the value for EACH product in order.
    3. "winnerId": Pick the best overall value or performer.
    4. "winnerReason": Why it wins.
    
    Return JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            features: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  feature: { type: Type.STRING },
                  values: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            },
            winnerId: { type: Type.STRING },
            winnerReason: { type: Type.STRING }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Comparison error", error);
    return {
      summary: "Comparison unavailable.",
      features: [],
      winnerId: products[0].id,
      winnerReason: "Default choice"
    };
  }
};

// --- Visual Match Logic ---
export const getVisualMatches = async (base64Image: string, mimeType: string): Promise<{matches: Product[], analysis: string}> => {
  const ai = getAI();
  const productContext = MOCK_PRODUCTS.slice(0, 100).map(p => ({ id: p.id, name: p.name, category: p.category, tags: p.tags }));

  const prompt = `
    You are a visual personal shopper.
    1. Analyze the uploaded image in detail (color, style, type of item).
    2. Compare it against our product catalog: ${JSON.stringify(productContext)}.
    3. Return a JSON object with two fields:
       - "analysis": A short, stylish description of the item in the image (max 1 sentence).
       - "productIds": An array of strings containing the IDs of products from the catalog that visually or conceptually match the image. If no exact match, pick the closest category matches.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: mimeType } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            productIds: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }));

    const result = JSON.parse(response.text || '{}');
    const matches = MOCK_PRODUCTS.filter(p => (result.productIds || []).includes(p.id));
    
    return {
      matches: matches.length > 0 ? matches : MOCK_PRODUCTS.slice(0, 3), // Fallback if hallucinated IDs
      analysis: result.analysis || "Here are some items inspired by your photo."
    };
  } catch (error) {
    console.error("Visual match error", error);
    return { matches: [], analysis: "Could not process image." };
  }
};

// --- View In Space (AR) Logic ---
export const visualizeInSpace = async (roomImageBase64: string, product: Product): Promise<string> => {
  const ai = getAI();
  const prompt = `
    Add the product "${product.name}" to this room.
    Product Description: ${product.description}.
    Placement: Place it realistically on the floor, table, or appropriate surface in the room. 
    Ensure shadows and lighting match the room.
    Keep the room looking exactly the same, just add the item.
  `;
  
  // Use edit image logic
  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data: roomImageBase64, mimeType: 'image/jpeg' } },
          { text: prompt }
        ]
      }
    }));

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");
  } catch (error) {
    console.error("View in Space Error", error);
    throw error;
  }
};

// --- Advanced Chat Logic (Tools & Functions) ---

// Define Tools
const searchProductsTool: FunctionDeclaration = {
  name: 'searchProducts',
  description: 'Search for products in the catalog based on a query (name, category, color, description).',
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: 'The search keywords.' },
    },
    required: ['query'],
  }
};

const checkOrderStatusTool: FunctionDeclaration = {
  name: 'checkOrderStatus',
  description: 'Check the status of a customer order using the order ID.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      orderId: { type: Type.STRING, description: 'The order ID (e.g., ORD-123).' },
    },
    required: ['orderId'],
  }
};

export const chatTools = [searchProductsTool, checkOrderStatusTool];

// Map function names to actual implementations
export const chatFunctions = {
  searchProducts: async (args: any) => {
    const products = await smartSearch(args.query);
    // Return IDs to AI, but we will pass full objects to UI via special handling in ChatBot.tsx
    return { 
      found: products.length > 0,
      count: products.length,
      products: products.slice(0, 5).map(p => ({ id: p.id, name: p.name, price: p.price }))
    };
  },
  checkOrderStatus: async (args: any) => {
    // Mock implementation
    return { status: 'Shipped', deliveryDate: '2024-12-25', location: 'Distribution Center' };
  }
};

// Advanced Chat function that handles Multi-turn logic is implemented in the Component
// because we need to update UI state (product cards) between turns.
// This service exposes the low-level model call.

export const sendChatRequest = async (
  history: any[], 
  message: string, 
  image?: { data: string, mimeType: string },
  useGrounding: boolean = false
): Promise<GenerateContentResponse> => {
  const ai = getAI();
  const tools: any[] = [{ functionDeclarations: chatTools }];
  if (useGrounding) tools.push({ googleSearch: {} });

  const contentParts: any[] = [];
  if (image) {
    contentParts.push({ inlineData: { data: image.data, mimeType: image.mimeType } });
  }
  contentParts.push({ text: message });

  const model = 'gemini-3-flash-preview'; 

  const contents = [...history, { role: 'user', parts: contentParts }];

  return await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model,
    contents,
    config: { 
      tools,
      systemInstruction: "You are ZapBot, an expert shopping assistant. You can search products, check orders, and give advice. If you find products, the UI will display them, so you can just say 'Here are some options'. Be helpful, concise, and enthusiastic."
    }
  }));
};

export const sendToolResponse = async (
  history: any[], 
  functionResponses: any[]
): Promise<GenerateContentResponse> => {
  const ai = getAI();
  const model = 'gemini-3-flash-preview'; 
  
  // Construct the payload with the tool response
  const contents = [
    ...history,
    { 
      role: 'user', 
      parts: functionResponses.map(fr => ({
        functionResponse: {
          name: fr.name,
          response: { result: fr.response } 
        }
      }))
    }
  ];

  return await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model,
    contents,
    config: { tools: [{ functionDeclarations: chatTools }] }
  }));
};


// --- Creative Studio Implementations ---

export const generateImage = async (prompt: string, aspectRatio: ImageAspectRatio, size: ImageSize): Promise<string> => {
  // Check for Paid Key if using Pro Image model (implied by usage in this context)
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
  }

  const ai = getAI();
  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      imageConfig: {
        aspectRatio: aspectRatio,
        imageSize: size
      }
    }
  }));

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No image generated");
};

export const editImage = async (base64Image: string, prompt: string, mimeType: string): Promise<string> => {
  const ai = getAI();
  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt }
      ]
    }
  }));

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("No edited image returned");
};

export const analyzeImage = async (base64Image: string, prompt: string, mimeType: string): Promise<string> => {
  const ai = getAI();
  const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType } },
        { text: prompt || "Describe this image." }
      ]
    }
  }));
  return response.text || "No analysis returned.";
};

export const generateVideo = async (prompt: string, imageBase64?: string, imageMime?: string): Promise<string> => {
  // Check for Paid Key for Veo
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
  }

  const ai = getAI();
  const model = 'veo-3.1-fast-generate-preview';
  const generateConfig: any = {
     numberOfVideos: 1,
     resolution: '720p',
     aspectRatio: '16:9'
  };

  let operation;
  
  if (imageBase64 && imageMime) {
      operation = await ai.models.generateVideos({
          model,
          prompt: prompt || "Animate this",
          image: {
              imageBytes: imageBase64,
              mimeType: imageMime
          },
          config: generateConfig
      });
  } else {
      operation = await ai.models.generateVideos({
          model,
          prompt,
          config: generateConfig
      });
  }

  while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await ai.operations.getVideosOperation({ operation });
  }

  const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!videoUri) throw new Error("Video generation failed or returned no URI.");

  const response = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
  if (!response.ok) throw new Error("Failed to download video bytes.");
  
  const blob = await response.blob();
  return URL.createObjectURL(blob); 
};

// --- Live API Helpers ---
export const connectLive = (
  onAudioData: (base64: string) => void,
  onTranscription: (text: string, type: 'user' | 'model') => void,
  onClose: () => void
) => {
  const ai = getAI();
  const sessionPromise = ai.live.connect({
    model: 'gemini-2.5-flash-native-audio-preview-12-2025',
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      systemInstruction: "You are a helpful, enthusiastic shopping assistant named ZapBot. You help users find products, answer questions about orders, and provide creative ideas."
    },
    callbacks: {
      onopen: () => console.log("Live session opened"),
      onmessage: (msg: LiveServerMessage) => {
        // Handle audio
        const audioData = msg.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
        if (audioData) onAudioData(audioData);

        // Handle transcription
        if (msg.serverContent?.outputTranscription?.text) {
          onTranscription(msg.serverContent.outputTranscription.text, 'model');
        }
        if (msg.serverContent?.inputTranscription?.text) {
          onTranscription(msg.serverContent.inputTranscription.text, 'user');
        }
      },
      onclose: () => onClose(),
      onerror: (e) => console.error("Live session error", e)
    }
  });

  return sessionPromise;
};

// --- Audio Util ---
export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        const base64 = reader.result.split(',')[1];
        resolve(base64);
      } else {
        reject(new Error("Failed to convert blob to base64"));
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// --- Negotiation Logic ---
export const negotiatePrice = async (
  history: {role: string, text: string}[], 
  message: string, 
  product: Product
): Promise<{text: string, dealStatus: 'ONGOING' | 'ACCEPTED' | 'REJECTED', discountCode?: string}> => {
  const ai = getAI();
  
  // Strict system instruction for the persona
  const systemInstruction = `
    You are a tough but fair store manager for Zapcart. 
    You are negotiating the price of: ${product.name} (Current Price: $${product.price}).
    
    Rules:
    1. Your bottom line (floor price) is 15% off ($${(product.price * 0.85).toFixed(2)}). NEVER go below this.
    2. Start by offering small discounts (5%) only if the user gives a good reason (student, loyal customer, minor defect, bulk buy).
    3. Be conversational, slightly humorous, but protect the profit margin.
    4. If the user agrees to a price >= floor price, output the dealStatus as "ACCEPTED" and generate a fake code (e.g., DEAL-XYZ).
    5. If the user is rude or demands too low, "REJECTED".
    6. Otherwise, "ONGOING".
    
    Return JSON format: { "text": "your response", "dealStatus": "ONGOING", "discountCode": null }
  `;

  try {
    const formattedHistory = history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [...formattedHistory, { role: 'user', parts: [{ text: message }] }],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING },
            dealStatus: { type: Type.STRING, enum: ['ONGOING', 'ACCEPTED', 'REJECTED'] },
            discountCode: { type: Type.STRING } // Nullable
          }
        }
      }
    }));

    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Negotiation error", error);
    return { text: "I'm having trouble checking the stock prices right now. Let's stick to the list price.", dealStatus: 'REJECTED' };
  }
};

// --- Smart Pricing Logic ---
export interface PriceOptimization {
  productId: string;
  recommendedPrice: number;
  confidence: number; // 0-100
  reasoning: string;
  trend: 'UP' | 'DOWN' | 'STABLE';
}

export const generatePriceOptimization = async (product: Product): Promise<PriceOptimization> => {
  const ai = getAI();
  
  // Simulate competitor data context
  const context = {
    productName: product.name,
    currentPrice: product.price,
    competitors: [
      { name: "Competitor A", price: product.price * 0.95 },
      { name: "Competitor B", price: product.price * 1.10 }
    ],
    demandLevel: Math.random() > 0.5 ? "High" : "Moderate"
  };

  const prompt = `
    Act as a Pricing Analyst AI.
    Product Context: ${JSON.stringify(context)}.
    
    1. Determine the optimal price to maximize profit while staying competitive.
    2. Provide a confidence score (0-100) for this recommendation.
    3. Give a short reasoning sentence.
    4. Indicate trend direction.
    
    Return JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendedPrice: { type: Type.NUMBER },
            confidence: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
            trend: { type: Type.STRING, enum: ['UP', 'DOWN', 'STABLE'] }
          }
        }
      }
    }));
    const result = JSON.parse(response.text || '{}');
    return {
      productId: product.id,
      recommendedPrice: result.recommendedPrice || product.price,
      confidence: result.confidence || 50,
      reasoning: result.reasoning || "Market data insufficient.",
      trend: result.trend || 'STABLE'
    };
  } catch (error) {
    return {
      productId: product.id,
      recommendedPrice: product.price,
      confidence: 0,
      reasoning: "Analysis failed.",
      trend: 'STABLE'
    };
  }
};

// --- Gift Genie Logic ---
export const generateGiftIdeas = async (
  recipientDescription: string,
  occasion: string,
  budget: string
): Promise<{ ideas: Product[], message: string, cardContent: string }> => {
  const ai = getAI();
  const productContext = MOCK_PRODUCTS.slice(0, 50).map(p => ({ id: p.id, name: p.name, category: p.category, price: p.price, description: p.description }));

  const prompt = `
    You are a professional Gift Concierge.
    Recipient: ${recipientDescription}.
    Occasion: ${occasion}.
    Budget: ${budget}.
    Inventory: ${JSON.stringify(productContext)}.

    Tasks:
    1. Select 3 products from inventory that best fit the recipient.
    2. Explain why you picked them.
    3. Write a short, personalized greeting card poem/message for the occasion.

    Return JSON:
    {
      "productIds": ["id1", "id2"],
      "reasoning": "I picked X because...",
      "cardContent": "Happy Birthday..."
    }
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            reasoning: { type: Type.STRING },
            cardContent: { type: Type.STRING }
          }
        }
      }
    }));

    const result = JSON.parse(response.text || '{}');
    const selectedProducts = MOCK_PRODUCTS.filter(p => (result.productIds || []).includes(p.id));
    
    return {
      ideas: selectedProducts,
      message: result.reasoning || "Here are some great picks.",
      cardContent: result.cardContent || "Best Wishes!"
    };
  } catch (error) {
    return { ideas: [], message: "I couldn't generate ideas right now.", cardContent: "" };
  }
};

// --- Lookbook / Curator Logic ---
export const generateLookbook = async (vibe: string): Promise<{
  title: string;
  description: string;
  imagePrompt: string;
  products: Product[];
  imageUrl?: string;
}> => {
  const ai = getAI();
  const productContext = MOCK_PRODUCTS.slice(0, 50).map(p => ({ id: p.id, name: p.name, tags: p.tags }));

  // Step 1: Text Analysis & Product Selection
  const textPrompt = `
    You are a high-end lifestyle curator.
    User's desired vibe: "${vibe}".
    Available Inventory: ${JSON.stringify(productContext)}.
    
    Tasks:
    1. Create a catchy, creative title for this "Look" or "Room Setup".
    2. Write a short, evocative description (2 sentences) of this lifestyle/aesthetic.
    3. Select 3-4 product IDs from inventory that fit this vibe perfectly.
    4. Write a detailed image generation prompt to visualize this room/outfit/setup including the selected items (conceptually).
    
    Return JSON.
  `;

  let lookbookData;
  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: textPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            productIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            imagePrompt: { type: Type.STRING }
          }
        }
      }
    }));
    lookbookData = JSON.parse(response.text || '{}');
  } catch (e) {
    console.error(e);
    throw new Error("Failed to curate lookbook text.");
  }

  // Step 2: Image Generation
  // Check for key first
  if (typeof window !== 'undefined' && (window as any).aistudio) {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) await (window as any).aistudio.openSelectKey();
  }

  let imageUrl;
  try {
    const imgResponse = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: lookbookData.imagePrompt + ", photorealistic, 4k, cinematic lighting, high quality interior design or fashion photography" }] },
      config: {
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: "2K"
        }
      }
    }));
    const part = imgResponse.candidates?.[0]?.content?.parts?.[0];
    if (part?.inlineData) {
      imageUrl = `data:image/png;base64,${part.inlineData.data}`;
    }
  } catch (e) {
    console.error("Image gen failed", e);
    // Continue without image if it fails
  }

  const selectedProducts = MOCK_PRODUCTS.filter(p => (lookbookData.productIds || []).includes(p.id));

  return {
    title: lookbookData.title || "Curated Look",
    description: lookbookData.description || "A custom selection for you.",
    imagePrompt: lookbookData.imagePrompt,
    products: selectedProducts,
    imageUrl: imageUrl
  };
};

// --- Seller Insights Logic ---
export const generateSellerInsights = async (data: any[]): Promise<string> => {
  const ai = getAI();
  const prompt = `
    You are a business strategist. Analyze this sales data: ${JSON.stringify(data)}.
    Provide a concise (3-4 bullet points) strategic insight summary. 
    Mention trends, warnings, or opportunities. 
    Keep it professional and actionable.
  `;
  
  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    }));
    return response.text || "No insights available.";
  } catch (e) {
    return "Could not generate insights.";
  }
};

// --- Seller Marketing Logic ---
export const generateMarketingContent = async (
  productName: string,
  platform: string,
  audience: string
): Promise<{ headline: string; content: string; hashtags: string[] }> => {
  const ai = getAI();
  const prompt = `
    You are a professional digital marketer.
    Product: ${productName}
    Platform: ${platform}
    Target Audience: ${audience}

    Generate a high-converting marketing post.
    1. Catchy Headline (or Subject Line).
    2. Engaging Body Content (tailored to platform tone).
    3. Relevant Hashtags (if applicable).

    Return JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            content: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Marketing gen error", error);
    return {
      headline: "Error generating content",
      content: "Please try again.",
      hashtags: []
    };
  }
};

// --- Competitor & Customer Analysis Logic ---
export interface CompetitorAnalysis {
  competitors: Array<{name: string, price: string, weakness: string}>;
  marketGap: string;
  strategyRecommendation: string;
}

export const generateCompetitorAnalysis = async (niche: string): Promise<CompetitorAnalysis> => {
  const ai = getAI();
  const prompt = `
    You are a Market Research Expert.
    Analyze the current market for: "${niche}".
    
    1. Identify 3 hypothetical or real top competitors in this space.
    2. Approximate their price point and identify a key weakness (e.g., poor battery, bad UX, expensive).
    3. Identify a "Market Gap" (opportunity for a new seller).
    4. Provide a 1-sentence Strategy Recommendation.
    
    Return JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            competitors: { 
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  price: { type: Type.STRING },
                  weakness: { type: Type.STRING }
                }
              }
            },
            marketGap: { type: Type.STRING },
            strategyRecommendation: { type: Type.STRING }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Competitor analysis error", error);
    return { competitors: [], marketGap: "N/A", strategyRecommendation: "N/A" };
  }
};

export interface CustomerPersona {
  name: string;
  age: string;
  occupation: string;
  bio: string;
  painPoints: string[];
  motivations: string[];
}

export const generateCustomerPersona = async (category: string): Promise<CustomerPersona> => {
  const ai = getAI();
  const prompt = `
    You are a Brand Strategist.
    Create a detailed "Ideal Customer Persona" for the product category: "${category}".
    
    Include:
    1. Catchy Name (e.g. "Tech-Savvy Tom").
    2. Age Range.
    3. Occupation.
    4. Short Bio (personality, lifestyle).
    5. 3 key Pain Points (what frustrates them?).
    6. 3 key Motivations (why they buy?).
    
    Return JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            age: { type: Type.STRING },
            occupation: { type: Type.STRING },
            bio: { type: Type.STRING },
            painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            motivations: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Customer persona error", error);
    return { name: "N/A", age: "", occupation: "", bio: "Could not generate persona.", painPoints: [], motivations: [] };
  }
};

// --- New Dashboard Features ---

export interface ListingContent {
  seoTitle: string;
  description: string;
  bulletPoints: string[];
  tags: string[];
}

export const generateListingContent = async (name: string, features: string, tone: string): Promise<ListingContent> => {
  const ai = getAI();
  const prompt = `
    You are an expert E-commerce Copywriter.
    Create a high-ranking product listing for: "${name}".
    Key Features/Specs provided: "${features}".
    Tone: "${tone}".

    Output JSON with:
    1. "seoTitle": Optimized title (max 80 chars, includes keywords).
    2. "description": Engaging product description (2 short paragraphs, HTML ready but no tags).
    3. "bulletPoints": Array of 5 benefit-driven bullet points.
    4. "tags": Array of 10 comma-separated SEO tags.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            seoTitle: { type: Type.STRING },
            description: { type: Type.STRING },
            bulletPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Listing gen error", error);
    return { seoTitle: "Error", description: "Could not generate.", bulletPoints: [], tags: [] };
  }
};

export interface ReputationReport {
  overallSentiment: 'Positive' | 'Neutral' | 'Negative';
  score: number;
  summary: string;
  topPraises: string[];
  topComplaints: string[];
  actionItems: string[];
}

export const generateReputationReport = async (reviews: string[]): Promise<ReputationReport> => {
  const ai = getAI();
  const prompt = `
    Analyze these customer reviews for my store: ${JSON.stringify(reviews)}.
    Return JSON:
    1. "overallSentiment": "Positive", "Neutral", or "Negative".
    2. "score": 0-100 (Customer Satisfaction Score).
    3. "summary": Short paragraph summary of the general feeling.
    4. "topPraises": Array of 3 recurring positive themes.
    5. "topComplaints": Array of 3 recurring negative themes.
    6. "actionItems": Array of 3 specific, actionable business recommendations to improve.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallSentiment: { type: Type.STRING, enum: ['Positive', 'Neutral', 'Negative'] },
            score: { type: Type.NUMBER },
            summary: { type: Type.STRING },
            topPraises: { type: Type.ARRAY, items: { type: Type.STRING } },
            topComplaints: { type: Type.ARRAY, items: { type: Type.STRING } },
            actionItems: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }));
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Reputation error", error);
    return { overallSentiment: 'Neutral', score: 50, summary: "Analysis failed.", topPraises: [], topComplaints: [], actionItems: [] };
  }
};

// --- Inventory Forecasting ---
export interface InventoryForecast {
  id: string;
  daysUntilStockout: number;
  reorderRecommendation: string;
  recommendedQuantity: number;
  reasoning: string;
}

export const generateInventoryForecast = async (inventoryItems: any[]): Promise<InventoryForecast[]> => {
  const ai = getAI();
  // Filter context to save tokens
  const context = inventoryItems.map(i => ({
    id: i.id,
    name: i.name,
    stock: i.stock,
    velocity: i.velocity, // units per day
    leadTime: i.leadTime // days to restock
  }));

  const prompt = `
    Act as a Supply Chain AI. Analyze this inventory data: ${JSON.stringify(context)}.
    For EACH item:
    1. Calculate "daysUntilStockout" based on stock and velocity.
    2. Recommend if reorder is needed ("Immediate", "Soon", "Healthy").
    3. Suggest "recommendedQuantity" to cover 30 days of sales + lead time buffer.
    4. Provide brief "reasoning".
    
    Return JSON Array of objects.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              daysUntilStockout: { type: Type.NUMBER },
              reorderRecommendation: { type: Type.STRING },
              recommendedQuantity: { type: Type.NUMBER },
              reasoning: { type: Type.STRING }
            }
          }
        }
      }
    }));
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Inventory forecast error", error);
    return [];
  }
};

// --- Cart Audit Logic ---
export interface CartAuditResult {
  score: number; // 0-100
  missingEssentials: string[];
  suggestions: Product[]; // Upsell suggestions
  message: string;
}

export const analyzeCartBundle = async (cartItems: CartItem[]): Promise<CartAuditResult> => {
  if (cartItems.length === 0) return { score: 0, missingEssentials: [], suggestions: [], message: "Cart is empty." };

  const ai = getAI();
  const cartContext = cartItems.map(item => ({ name: item.name, category: item.category }));
  
  // Create a small subset of catalog for upsell suggestions to avoid token limits
  const catalogSample = MOCK_PRODUCTS.slice(0, 40).map(p => ({ id: p.id, name: p.name, category: p.category }));

  const prompt = `
    You are a helpful checkout assistant. Analyze this shopping cart: ${JSON.stringify(cartContext)}.
    Available Catalog for suggestions: ${JSON.stringify(catalogSample)}.

    1. Score the "completeness" of the cart (0-100). (e.g. buying a flashlight without batteries is low).
    2. Identify any "missingEssentials" (e.g. "Batteries for the toy", "HDMI cable for the monitor").
    3. Recommend 1-2 product IDs from the catalog that complement the cart.
    4. Write a short, helpful "message" summarizing your audit.

    Return JSON.
  `;

  try {
    const response = await callWithRetry<GenerateContentResponse>(() => ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            missingEssentials: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendationIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            message: { type: Type.STRING }
          }
        }
      }
    }));
    
    const result = JSON.parse(response.text || '{}');
    const suggestions = MOCK_PRODUCTS.filter(p => (result.recommendationIds || []).includes(p.id));

    return {
      score: result.score || 80,
      missingEssentials: result.missingEssentials || [],
      suggestions: suggestions,
      message: result.message || "Looks like a great selection!"
    };
  } catch (error) {
    console.error("Cart audit error", error);
    return { score: 0, missingEssentials: [], suggestions: [], message: "Audit unavailable." };
  }
};