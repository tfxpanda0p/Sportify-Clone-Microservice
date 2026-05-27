import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { User, type IUser } from "./model.js";

export interface authReq extends Request {
    user?: IUser | null;
}

export const isAuth = async (req: authReq, res: Response, next: NextFunction): Promise<void> => {
    try {
        const token = req.headers.token as string;

        if (!token) {
            res.status(401).json({
                message: "Unauthorized plz login",
            });
            return;
        }

        const decodedValue = jwt.verify(token, process.env.JWT_SEC as string) as JwtPayload;

        if (!decodedValue || !decodedValue._id) {
            res.status(403).json({
                message: "Invalid Token",
            });
            return;
        }

        const userId = decodedValue._id;

        const user = await User.findById(userId).select("-password");

        if (!user) {
            res.status(404).json({
                message: "User not found",
            });
            return;
        }
        req.user = user;
        next();
    } catch (error: any) {
        res.status(401).json({
            message: error.message,
        });
    }
};