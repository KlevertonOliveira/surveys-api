const allowedOrigins = process.env.CORS_ORIGINS ?? "";

const corsOrigins = allowedOrigins
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 3000,
  mongoUrl: process.env.MONGO_URL,
  mongoDatabase: process.env.MONGO_DATABASE || "surveys",
  corsOrigins,
  jwtSecret:
    process.env.JWT_SECRET || "WLHCctu6uyJj9GM4DywztLxB4Pk1DxY6BHeFFVuEUyc=",
};
