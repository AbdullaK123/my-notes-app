// server/infrastructure/config.ts
export const app_config = {
  db: {
    maxConnections: 10,
    idleTimeoutMs: 30000,
    connectionTimeoutMs: 5000,
  },
  chunking: {
    maxTokensPerChunk: 512,
    overlapTokens: 50,
  },
  embedding: {
    model: 'text-embedding-3-small',
    dimensions: 1536,
    batchSize: 100,
  },
  processing: {
    scheduleIntervalMinutes: 5,
  },
} as const