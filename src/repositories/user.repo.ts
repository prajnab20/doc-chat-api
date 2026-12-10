import { User, IUser } from "../models/index";

export class UserRepository {
    async findByEmail(email: string): Promise<IUser | null> {
        return User.findOne({ email: email.toLowerCase().trim() });
    }

    async create(email: string, passwordHash: string): Promise<IUser> {
        return User.create({ email, passwordHash });
    }

    async existsById(userId: string): Promise<boolean> {
        const found = await User.exists({ _id: userId });
        return Boolean(found);
    }
}