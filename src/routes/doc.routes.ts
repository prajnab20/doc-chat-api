import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth";
import { DocumentController } from "../controllers/doc.controller";

const router = Router();
const controller = new DocumentController();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 },
});

router.use(requireAuth);

router.get("/", controller.list);
router.post("/upload", upload.single("file"), controller.upload);
router.delete("/:id", controller.delete);

export default router;