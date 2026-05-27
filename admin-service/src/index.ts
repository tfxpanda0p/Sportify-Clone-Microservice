import dotenv from "dotenv";
dotenv.config();
import express from "express";
import { sql } from "./config/db.js";
import adminRoutes from "./route.js";
import cloudnaray from "cloudinary";
import redis from "redis";
import cors from "cors";

export const redisClient = redis.createClient({
  password: process.env.REDIS_PASS as string,
  socket: {
    host: process.env.REDIS_HOST as string,
    port: 17184,
  },
});

redisClient
  .connect()
  .then(() => {
    console.log("Connected to redis ");
  })
  .catch(console.error);

cloudnaray.v2.config({
  cloud_name: process.env.CLOUD_NAME as string,
  api_key: process.env.CLOUD_API_KEY as string,
  api_secret: process.env.CLOUD_API_SECRET as string,
});

const app = express();
app.use(express.json());
app.use(cors());

async function initDb() {
  try {
    await sql`
        CREATE TABLE IF NOT EXISTS albums(
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description VARCHAR(255) NOT NULL,
          thumbnail VARCHAR(255) NOT NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;

    await sql`
        CREATE TABLE IF NOT EXISTS songs(
          id SERIAL PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          description VARCHAR(255) NOT NULL,
          thumbnail VARCHAR(255),
          audio VARCHAR(255) NOT NULL,
          album_id INTEGER REFERENCES albums(id) ON DELETE SET NULL,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
        `;

    console.log("Database initialized successfully");
  } catch (error: unknown) {
    if (error instanceof Error) {
      console.log("Error admin-service:", error.message);
    }
  }
}

const PORT = process.env.PORT;

app.use("/api/v1", adminRoutes);

initDb()
  .then(() => console.log("Init done"))
  .catch((err) => console.log("Init failed:", err));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
