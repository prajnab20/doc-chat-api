import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { UserRepository } from "../repositories/user.repo";
import { AppError } from "../utils/appError";

export class AuthService {
    constructor(private userRepo = new UserRepository()) { }

    async signup(email: string, password: string) {
        if (!email || !password || password.length < 6) {
            throw new AppError(400, "Valid email and password (min 6 chars) required");
        }

        const existing = await this.userRepo.findByEmail(email);
        if (existing) {
            throw new AppError(409, "Email already registered");
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const user = await this.userRepo.create(email, passwordHash);
        const token = this.signToken(user._id.toString());

        return { token, user: { id: user._id, email: user.email } };
    }

    async login(email: string, password: string) {
        if (!email || !password) {
            throw new AppError(400, "Email and password are required");
        }

        const user = await this.userRepo.findByEmail(email);
        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            throw new AppError(401, "Invalid credentials");
        }

        const token = this.signToken(user._id.toString());
        return { token, user: { id: user._id, email: user.email } };
    }

    private signToken(userId: string): string {
        return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: "7d" });
    }
}