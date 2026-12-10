import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { ChatController } from "../controllers/chat.controller";

const router = Router();
const controller = new ChatController();

router.use(requireAuth);

router.post("/", controller.ask);

export default router;