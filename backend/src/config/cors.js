/**
 * Build deduplicated list of allowed CORS origins for Express and Socket.IO.
 * Supports comma-separated URLs in CLIENT_URL plus local dev/Docker origins.
 */
export const getAllowedOrigins = () => {
  const envOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((u) => u.trim())
    .filter(Boolean);

  return [
    ...new Set([
      ...envOrigins,
      'http://localhost',
      'http://127.0.0.1',
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174'
    ])
  ];
};
