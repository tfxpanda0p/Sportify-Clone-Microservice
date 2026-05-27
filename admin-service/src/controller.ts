import getBuffer from "./config/dataUri.js";
import TryCatch from "./tryCatch.js";
import type { Request } from "express";
import cloudnaray from "cloudinary";
import { sql } from "./config/db.js";
import { redisClient } from "./index.js";

interface AuthReq extends Request {
  user?: {
    _id: string;
    role: string;
  };
}

export const addAlbum = TryCatch(async (req: AuthReq, res) => {
  if (req.user?.role !== "Admin") {
    res.status(403).json({
      message: "Forbeten access only Admin",
    });
    return;
  }

  const { title, description } = req.body;

  const file = req.file;

  if (!file) {
    res.status(400).json({
      message: "No file provided",
    });
    return;
  }

  const fileBuffer = getBuffer(file);

  if (!fileBuffer || !fileBuffer.content) {
    res.status(500).json({
      message: "Failed to generate file buffer",
    });
    return;
  }

  const cloud = await cloudnaray.v2.uploader.upload(fileBuffer.content, {
    folder: "albums",
  });

  if (redisClient.isReady) {
    await redisClient.del("albums");
    console.log("Cache invalidated for albums");
  }

  const result = await sql`
    INSERT INTO albums (title,description,thumbnail) VALUES (${title}, ${description}, ${cloud.secure_url}) RETURNING * `;

  res.status(201).json({
    message: "Album created",
    album: result[0],
  });
});

export const addSong = TryCatch(async (req: AuthReq, res) => {
  if (req.user?.role !== "Admin") {
    res.status(403).json({
      message: "Forbeten access only Admin",
    });
    return;
  }

  const { title, description, album } = req.body;

  const isAlbum = await sql`SELECT * FROM albums WHERE id = ${album}`;
  if (isAlbum.length === 0) {
    res.status(404).json({
      message: "No album found",
    });
    return;
  }

  const file = req.file;
  if (!file) {
    res.status(400).json({
      message: "No file uploaded",
    });
    return;
  }

  const fileBuffer = getBuffer(file);

  if (!fileBuffer || !fileBuffer.content) {
    res.status(500).json({
      message: "Failed to generate file buffer",
    });
    return;
  }

  const cloud = await cloudnaray.v2.uploader.upload(fileBuffer.content, {
    folder: "songs",
    resource_type: "video",
  });

  if (redisClient.isReady) {
    await redisClient.del("songs");
    console.log("Cache invalidated for songs");
  }

  const result = await sql`
        INSERT INTO songs (title, description, audio, album_id) VALUES (${title}, ${description}, ${cloud.secure_url}, ${album}) RETURNING *
    `;

  res.status(201).json({
    message: "Song created",
    song: result[0],
  });
});

export const addThumbnail = TryCatch(async (req: AuthReq, res) => {
  if (req.user?.role !== "Admin") {
    res.status(403).json({
      message: "Forbeten access only Admin",
    });
    return;
  }
  const song_id = req.params.id;

  const song = await sql`SELECT * FROM songs WHERE id = ${song_id}`;
  if (song.length === 0) {
    res.status(404).json({
      message: "No song with this id",
    });
    return;
  }

  const file = req.file;
  if (!file) {
    res.status(400).json({
      message: "No file uploaded",
    });
    return;
  }

  const fileBuffer = getBuffer(file);

  if (!fileBuffer || !fileBuffer.content) {
    res.status(500).json({
      message: "Failed to generate file buffer",
    });
    return;
  }

  const cloud = await cloudnaray.v2.uploader.upload(fileBuffer.content);

  const result = await sql`
        UPDATE songs SET thumbnail = ${cloud.secure_url} WHERE id = ${song_id} RETURNING *
    `;

  if (redisClient.isReady) {
    await redisClient.del("songs");
    console.log("Cache invalidated for songs");
  }

  res.status(200).json({
    message: "Thumbnail updated",
    song: result[0],
  });
});

export const deleteAlbum = TryCatch(async (req: AuthReq, res) => {
  if (req.user?.role !== "Admin") {
    res.status(403).json({
      message: "Forbeten access only Admin",
    });
    return;
  }

  const { id } = req.params;

  await sql`
        DELETE FROM songs WHERE album_id = ${id}
    `;

  await sql`
        DELETE FROM albums WHERE id = ${id}
    `;

  if (redisClient.isReady) {
    await redisClient.del("albums");
    console.log("Cache invalidated for albums");
  }

  if (redisClient.isReady) {
    await redisClient.del("songs");
    console.log("Cache invalidated for songs");
  }

  res.status(200).json({
    message: "Album deleted successfully",
  });
});

export const deleteSong = TryCatch(async (req: AuthReq, res) => {
  if (req.user?.role !== "Admin") {
    res.status(403).json({
      message: "Forbeten access only Admin",
    });
    return;
  }

  const { id } = req.params;

  const song = await sql`
        SELECT * FROM songs WHERE id = ${id}
    `;

  if (song.length === 0) {
    res.status(404).json({
      message: "No songs with this id",
    });
    return;
  }

  await sql`
        DELETE FROM songs WHERE id = ${id}
    `;

  if (redisClient.isReady) {
    await redisClient.del("songs");
    console.log("Cache invalidated for songs");
  }

  res.status(200).json({
    message: "Song deleted successfully",
  });
});
