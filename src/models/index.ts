import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
    email: string;
    passwordHash: string;
}

const UserSchema = new Schema<IUser>(
    {
        email: { type: String, required: true, unique: true, lowercase: true, trim: true },
        passwordHash: { type: String, required: true },
    },
    { timestamps: true }
);

export interface IDoc extends Document {
    userId: string;
    filename: string;
    version: number;
    isActive: boolean;
    pageCount: number;
    summary: string;
    suggestedQuestions: string[];
}

const DocSchema = new Schema<IDoc>(
    {
        userId: { type: String, required: true, index: true },
        filename: { type: String, required: true },
        version: { type: Number, default: 1 },
        isActive: { type: Boolean, default: true, index: true },
        pageCount: { type: Number, default: 1 },
        summary: { type: String, default: "" },
        suggestedQuestions: { type: [String], default: [] },
    },
    { timestamps: true }
);

export interface IChunk extends Document {
    documentId: mongoose.Types.ObjectId;
    userId: string;
    filename: string;
    version: number;
    isActive: boolean;
    pageNumber: number;
    chunkIndex: number;
    content: string;
    embedding: number[];
}

const ChunkSchema = new Schema<IChunk>({
    documentId: { type: Schema.Types.ObjectId, ref: "Doc", required: true, index: true },
    userId: { type: String, required: true, index: true },
    filename: { type: String, required: true },
    version: { type: Number, required: true },
    isActive: { type: Boolean, default: true, index: true },
    pageNumber: { type: Number, required: true },
    chunkIndex: { type: Number, required: true },
    content: { type: String, required: true },
    embedding: { type: [Number], required: true },
});

export const User = mongoose.model<IUser>("User", UserSchema);
export const Doc = mongoose.model<IDoc>("Doc", DocSchema);
export const Chunk = mongoose.model<IChunk>("Chunk", ChunkSchema);