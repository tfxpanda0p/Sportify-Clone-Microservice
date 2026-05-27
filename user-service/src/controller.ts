import type { authReq } from "./middleware.js";
import { User } from "./model.js";
import TryCatch from "./tryCatch.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const registerUser = TryCatch(async (req, res) => {
    const { name, email, password } = req.body;
    let user = await User.findOne({ email });

    if (user) {
        res.status(400).json({
            message: "User Already exists",
        });

        return;
    }

    const hashPassword = await bcrypt.hash(password, 10);

    user = await User.create({
        name,
        email,
        password: hashPassword,
    });

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SEC as string, {
        expiresIn: "7d",
    });

    res.status(201).json({
        message: "User Registered",
        user,
        token,
    });
});

// login
export const loginUser = TryCatch(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        res.status(404).json({
            message: "User not exists",
        });
        return;
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        res.status(400).json({
            message: "Invalid Password",
        });
        return;
    }

    const token = jwt.sign({ _id: user._id }, process.env.JWT_SEC as string, {
        expiresIn: "7d",
    });

    res.status(200).json({
        message: "Logged IN",
        user,
        token,
    });
});

// get profile

export const myProfile = TryCatch(async (req: authReq, res) => {
    const user = req.user;
    res.status(200).json({
        message: "Profile",
        user,
    });
});