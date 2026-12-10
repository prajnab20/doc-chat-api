import mongoose from "mongoose";
import { Doc, Chunk, IDoc } from "../models/index";

export interface NewChunkInput {
    pageNumber: number;
    chunkIndex: number;
    content: string;
    embedding: number[];
}

export class DocumentRepository {
    async findActiveByUser(userId: string): Promise<IDoc[]> {
        return Doc.find({ userId, isActive: true }).sort({ updatedAt: -1 });
    }

    async findByIdAndUser(docId: string, userId: string): Promise<IDoc | null> {
        if (!mongoose.Types.ObjectId.isValid(docId)) return null;
        return Doc.findOne({ _id: docId, userId });
    }

    async saveNewVersionAtomic(params: {
        userId: string;
        filename: string;
        pageCount: number;
        summary: string;
        suggestedQuestions: string[];
        chunks: NewChunkInput[];
    }): Promise<IDoc> {
        const { userId, filename, pageCount, summary, suggestedQuestions, chunks } = params;
        const session = await mongoose.startSession();
        let createdDoc!: IDoc;

        try {
            await session.withTransaction(async () => {
                const existing = await Doc.findOne({ userId, filename, isActive: true }).session(session);
                const nextVersion = existing ? existing.version + 1 : 1;

                if (existing) {
                    await Doc.updateMany({ userId, filename, isActive: true }, { isActive: false }).session(
                        session
                    );
                    await Chunk.updateMany({ userId, filename, isActive: true }, { isActive: false }).session(
                        session
                    );
                }

                const [doc] = await Doc.create(
                    [
                        {
                            userId,
                            filename,
                            version: nextVersion,
                            isActive: true,
                            pageCount,
                            summary,
                            suggestedQuestions,
                        },
                    ],
                    { session }
                );
                createdDoc = doc;

                const chunkDocs = chunks.map((c) => ({
                    documentId: doc._id,
                    userId,
                    filename,
                    version: nextVersion,
                    isActive: true,
                    pageNumber: c.pageNumber,
                    chunkIndex: c.chunkIndex,
                    content: c.content,
                    embedding: c.embedding,
                }));

                await Chunk.insertMany(chunkDocs, { session });
            });
        } finally {
            await session.endSession();
        }

        return createdDoc;
    }

    async hardDeleteAllVersionsAtomic(userId: string, filename: string): Promise<void> {
        const session = await mongoose.startSession();
        try {
            await session.withTransaction(async () => {
                await Chunk.deleteMany({ userId, filename }).session(session);
                await Doc.deleteMany({ userId, filename }).session(session);
            });
        } finally {
            await session.endSession();
        }
    }
}