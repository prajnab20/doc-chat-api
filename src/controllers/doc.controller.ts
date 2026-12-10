import { Response } from "express";
import { AuthRequest } from "../middleware/auth";
import { DocumentService } from "../services/doc.service";
import { AppError } from "../utils/appError";

export class DocumentController {
    constructor(private documentService = new DocumentService()) { }

    list = async (req: AuthRequest, res: Response) => {
        try {
            const documents = await this.documentService.listUserDocuments(req.userId!);
            res.json({ documents });
        } catch (err) {
            console.error("List documents error:", err);
            res.status(500).json({ error: "Failed to fetch documents" });
        }
    };

    upload = async (req: AuthRequest, res: Response) => {
        try {
            const document = await this.documentService.uploadAndIndexDocument(req.userId!, req.file);
            res.status(201).json({ document });
        } catch (err: any) {
            if (err instanceof AppError) {
                res.status(err.statusCode).json({ error: err.message });
                return;
            }
            console.error("Upload error:", err);
            res.status(500).json({ error: err.message || "Failed to process document" });
        }
    };

    delete = async (req: AuthRequest, res: Response) => {
        try {
            await this.documentService.deleteUserDocument(req.userId!, String(req.params.id));
            res.json({ deleted: true });
        } catch (err: any) {
            if (err instanceof AppError) {
                res.status(err.statusCode).json({ error: err.message });
                return;
            }
            console.error("Delete document error:", err);
            res.status(500).json({ error: "Failed to delete document" });
        }
    };
}