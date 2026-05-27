import { sql } from "./config/db.js";
import TryCatch from "./tryCatch.js";
import { redisClient } from "./index.js";

const CACHE_EXPIRE: Readonly<number> = 1800;

export const getAllAlbums = TryCatch(async (req, res) => {
  let albums;

  if (redisClient.isReady) {
    albums = await redisClient.get("albums");
  }

  if (albums) {
    console.log("Cache hit");
    res.json(JSON.parse(albums));
    return;
  } else {
    console.log("Cache miss");
    albums = await sql`SELECT * FROM albums`;
    if (redisClient.isReady) {
      await redisClient.set("albums", JSON.stringify(albums));
      EX: CACHE_EXPIRE;
    }
    res.status(200).json(albums);
    return;
  }
});

export const getAllSongs = TryCatch(async (req, res) => {
  let songs;

  if (redisClient.isReady) {
    songs = await redisClient.get("songs");
  }

  if (songs) {
    console.log("Cache hit");
    res.json(JSON.parse(songs));
  } else {
    console.log("Cache miss");
    songs = await sql`SELECT * FROM songs`;

    if (redisClient.isReady) {
      await redisClient.set("songs", JSON.stringify(songs));
      EX: CACHE_EXPIRE;
    }
    res.status(200).json(songs);
    return;
  }
});

export const getAllSongsOfAlbums = TryCatch(async (req, res) => {
  const { id } = req.params;

  let song, album;

  if (redisClient.isReady) {
    const cacheData = await redisClient.get(`album_songs_${id}`);
    if (cacheData) {
      console.log("Cache hit");
      res.json(JSON.parse(cacheData));
      return;
    }
  }

  album = await sql`SELECT * FROM albums WHERE id = ${id}`;

  if (album.length === 0) {
    res.status(404).json({
      message: "No album with this id",
    });
    return;
  }

  song = await sql`SELECT * FROM songs WHERE album_id = ${id}`;

  const response = { song, album: album[0] };

  if (redisClient.isReady) {
    await redisClient.set(`album_songs_${id}`, JSON.stringify(response), {
      EX: CACHE_EXPIRE,
    });
  }

  console.log("cache miss");

  res.status(200).json(response);
});

export const getSingleSongs = TryCatch(async (req, res) => {
  const song = await sql`SELECT * FROM songs WHERE id = ${req.params.id};`;

  res.status(200).json(song[0]);
});
