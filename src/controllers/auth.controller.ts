import { Request, Response } from "express";
import { AuthService } from "../services/auth.service";
import { AppError } from "../utils/appError";

export class AuthController {
    constructor(private authService = new AuthService()) { }

    signup = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;
            const result = await this.authService.signup(email, password);
            res.status(201).json(result);
        } catch (err: any) {
            if (err instanceof AppError) {
                res.status(err.statusCode).json({ error: err.message });
                return;
            }
            console.error("Signup error:", err);
            res.status(500).json({ error: "Signup failed" });
        }
    };

    login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;
            const result = await this.authService.login(email, password);
            res.json(result);
        } catch (err: any) {
            if (err instanceof AppError) {
                res.status(err.statusCode).json({ error: err.message });
                return;
            }
            console.error("Login error:", err);
            res.status(500).json({ error: "Login failed" });
        }
    };
}