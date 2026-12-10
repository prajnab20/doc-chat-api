import { DocumentRepository } from "../repositories/doc.repo";
import { ParserService } from "./parser.service";
import { AppError } from "../utils/appError";

export class DocumentService {
    constructor(
        private docRepo = new DocumentRepository(),
        private parserService = new ParserService()
    ) { }

    async listUserDocuments(userId: string) {
        return this.docRepo.findActiveByUser(userId);
    }

    async uploadAndIndexDocument(userId: string, file?: Express.Multer.File) {
        if (!file) {
            throw new AppError(400, "No file uploaded");
        }

        const filename = file.originalname;
        const pages = await this.parserService.parseFileToMarkdownPages(file.buffer, filename);
        const parsedChunks = this.parserService.chunkPages(pages);

        if (parsedChunks.length === 0) {
            throw new AppError(400, "No readable text found in document");
        }

        const embeddings = await this.parserService.embedTexts(parsedChunks.map((c) => c.content));
        const { summary, suggestedQuestions } = await this.parserService.generateDocSummary(
            pages[0] || ""
        );

        const chunksWithVectors = parsedChunks.map((c, idx) => ({
            ...c,
            embedding: embeddings[idx],
        }));

        return this.docRepo.saveNewVersionAtomic({
            userId,
            filename,
            pageCount: pages.length,
            summary,
            suggestedQuestions,
            chunks: chunksWithVectors,
        });
    }

    async deleteUserDocument(userId: string, docId: string) {
        const doc = await this.docRepo.findByIdAndUser(docId, userId);
        if (!doc) {
            throw new AppError(404, "Document not found");
        }

        await this.docRepo.hardDeleteAllVersionsAtomic(userId, doc.filename);
    }
}