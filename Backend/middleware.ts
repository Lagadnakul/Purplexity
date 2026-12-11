import type { NextFunction, Request, Response } from "express";
import { createSupabaseClient } from "./client";
import { db } from "./src/prisma/db";

declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

const client = createSupabaseClient();

export async function middleware(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    const token = req.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];

    if (!token) {
        return res.status(401).json({ message: "Bearer token is required" });
    }

    try {
        const { data, error } = await client.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        const authUser = data.user;
        const email = authUser.email;

        if (!email) {
            return res.status(422).json({
                message: "An email address is required to create your profile",
            });
        }

        const name = authUser.user_metadata.full_name;
        const username = authUser.user_metadata.user_name;
        const provider = authUser.app_metadata.provider;

        const user = await db.orm.public.User.upsert({
            create: {
                email,
                supabaseId: authUser.id,
                name: typeof name === "string" ? name : null,
                username: typeof username === "string" ? username : null,
                provider: typeof provider === "string" ? provider : "email",
            },
            update: {
                supabaseId: authUser.id,
                name: typeof name === "string" ? name : null,
                username: typeof username === "string" ? username : null,
                provider: typeof provider === "string" ? provider : "email",
            },
            conflictOn: { email },
        });

        req.userId = user.id;
        return next();
    } catch (error) {
        return next(error);
    }
}
