import { Router, Request, Response } from "express";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";

const systemRoutes = Router();

systemRoutes.post("/",
    asyncHandler(async (_req: Request, res: Response) => {
        return res.status(HTTPSTATUS.OK).json({ ok: true });
    })
);

export default systemRoutes;
