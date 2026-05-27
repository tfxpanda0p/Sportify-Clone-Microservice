import dotenv from "dotenv";
dotenv.config();
import  type { NextFunction, Request, Response } from "express";
import axios from "axios";
import multer from 'multer';

interface IUser{
    _id: string;
    name: string;
    email: string;
    password: string;
    role: string;
    playlist: string[];
}

interface AuthReq extends Request{
    user?: IUser | null;
}

export const isAuth = async(req:AuthReq, res: Response, next: NextFunction): Promise<void> =>{
    try {
        const token = req.headers.token as string;

        if(!token){
            res.status(403).json({
                message: 'cant find token'
        })};


        const {data} = await axios.get(`${process.env.User_URL}/api/v1/user/me`, {
            headers: {
                token: token
            },
        });

        if (!data || !data.user) {
            res.status(403).json({
                message: 'Plz login again'
            });
            return;
        }

        req.user = data.user;
        next();
    } catch (error: unknown) {
        res.status(403).json({
            message: 'Plz login again'
        });
            console.log(error as string);
        
    }
};

// Multer 
const storage = multer.memoryStorage();

export const uploadFile = multer({ storage }).single('file');

