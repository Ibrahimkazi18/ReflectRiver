import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize Gemini client - use same env var as gemini-client.ts
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || "");

/**
 * Generate an embedding vector for the given text using Gemini's embedding model.
 * Returns a 768-dimensional vector (embedding-001 dimensions).
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    try {
        // Use embedding-001 which is the supported embedding model
        const model = genAI.getGenerativeModel({ model: "embedding-001" });

        const result = await model.embedContent(text);
        const embedding = result.embedding.values;

        return embedding;
    } catch (error) {
        console.error("Error generating embedding:", error);
        throw error;
    }
}

/**
 * Format embedding array for Supabase pgvector storage.
 * Converts number array to string format: "[0.1, 0.2, ...]"
 */
export function formatEmbeddingForStorage(embedding: number[]): string {
    return `[${embedding.join(",")}]`;
}

// Pre-defined lens embeddings for retrieval (cached on first use)
const LENS_QUERIES = {
    negative: "failure, avoidance, fear, procrastination, disappointment, stuck, self doubt, anxiety, stress, overwhelmed",
    positive: "progress, confidence, success, discipline, motivation, clarity, achievement, growth, happiness, gratitude",
};

let cachedLensEmbeddings: { negative: number[]; positive: number[] } | null = null;

/**
 * Get cached lens embeddings for multi-lens retrieval.
 * Generates embeddings for negative and positive lens queries.
 */
export async function getLensEmbeddings(): Promise<{ negative: number[]; positive: number[] }> {
    if (cachedLensEmbeddings) {
        return cachedLensEmbeddings;
    }

    const [negative, positive] = await Promise.all([
        generateEmbedding(LENS_QUERIES.negative),
        generateEmbedding(LENS_QUERIES.positive),
    ]);

    cachedLensEmbeddings = { negative, positive };
    return cachedLensEmbeddings;
}

/**
 * Calculate confidence level based on entry count.
 */
export function calculateConfidence(count: number): "high" | "medium" | "low" {
    if (count >= 8) return "high";
    if (count >= 5) return "medium";
    return "low";
}
