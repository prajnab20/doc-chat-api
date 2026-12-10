import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repo";

const userRepo = new UserRepository();

export interface AuthRequest extends Request {
    userId?: string;
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }

    try {
        const token = header.slice(7);
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };

        const exists = await userRepo.existsById(payload.userId);
        if (!exists) {
            res.status(401).json({ error: "User not found in active database" });
            return;
        }

        req.userId = payload.userId;
        next();
    } catch {
        res.status(401).json({ error: "Invalid or expired token" });
    }
}