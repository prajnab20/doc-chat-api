import { Chunk } from "../models/index";

export interface VectorMatch {
    filename: string;
    version: number;
    pageNumber: number;
    content: string;
    score: number;
}

export class VectorRepository {
    async searchActiveChunks(
        userId: string,
        queryVector: number[],
        limit = 6
    ): Promise<VectorMatch[]> {
        return Chunk.aggregate<VectorMatch>([
            {
                $vectorSearch: {
                    index: "autoembed_index",
                    path: "embedding",
                    queryVector,
                    numCandidates: 80,
                    limit,
                    filter: {
                        userId: { $eq: userId },
                        isActive: { $eq: true },
                    },
                },
            },
            {
                $project: {
                    filename: 1,
                    version: 1,
                    pageNumber: 1,
                    content: 1,
                    score: { $meta: "vectorSearchScore" },
                },
            },
        ]);
    }
}