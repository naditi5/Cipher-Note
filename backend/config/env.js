import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,

  // MongoDB
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017",

  // Redis
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",

  // JWT
  jwtSecret: process.env.JWT_SECRET || "supersecret",

  // Cloudinary (for Steganography images)
  cloudinary: {
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  },

  // Client (Frontend URL for QR codes)
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
};