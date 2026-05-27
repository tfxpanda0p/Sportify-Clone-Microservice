import express from "express";
const router = express.Router();

import { addAlbum, addSong, addThumbnail, deleteAlbum, deleteSong } from './controller.js';
import { isAuth, uploadFile } from "./middleware.js";

router.post('/album/new', isAuth, uploadFile, addAlbum);
router.post('/song/new', isAuth, uploadFile, addSong);
router.post('/thumbnail/new/:id', isAuth, uploadFile, addThumbnail);
router.delete('/delete/album/:id', isAuth, deleteAlbum);
router.delete('/delete/song/:id', isAuth, deleteSong);

export default router;