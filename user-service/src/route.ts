import express from "express";
const router = express.Router();

import { registerUser, loginUser, myProfile } from "./controller.js";
import { isAuth } from "./middleware.js";


router.post("/register", registerUser);
router.post("/login", loginUser);
router.get('/user/me', isAuth, myProfile)

export default router;