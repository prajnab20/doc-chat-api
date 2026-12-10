import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { ChatService } from "../services/chat.service";
import { AppError } from "../utils/appError";

export class ChatController {
    constructor(private chatService = new ChatService()) { }

    ask = async (req: AuthRequest, res: Response) => {
        try {
            const result = await this.chatService.askQuestion(req.userId!, req.body.question);
            res.json(result);
        } catch (err: any) {
            if (err instanceof AppError) {
                res.status(err.statusCode).json({ error: err.message });
                return;
            }
            console.error("Chat error:", err);
            res.status(500).json({ error: "Failed to answer question" });
        }
    };
}