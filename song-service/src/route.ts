import express from "express";
import {
  getAllAlbums,
  getAllSongs,
  getAllSongsOfAlbums,
  getSingleSongs,
} from "./controller.js";
const router = express.Router();

router.get("/album/all", getAllAlbums);
router.get("/song/all", getAllSongs);
router.get("/album/:id", getAllSongsOfAlbums);
router.get("/song/:id", getSingleSongs);

export default router;
