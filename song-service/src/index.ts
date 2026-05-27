import dotenv from "dotenv";
dotenv.config();
import express from "express";
import songRoutes from "./route.js";
import redis from "redis";
import cors from "cors";

const app = express();
app.use(express.json());
app.use(cors());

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

const PORT = process.env.PORT;

app.use("/api/v1", songRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
