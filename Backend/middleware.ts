import type { Request } from "express";
import {createSupabaseClient} from "./client";

const client = createSupabaseClient();

export function middleware(req: Request, res: Response, next: NextFunction)
    const token = req.headers.authorization;

    client.auth.getUser(token);
{

}