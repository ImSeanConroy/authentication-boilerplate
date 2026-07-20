import { Router, Request, Response } from "express";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";

/**
 * Router for system-related endpoints.
 */
const systemRoutes = Router();

/**
 * @swagger
 * /status:
 *   get:
 *     summary: Health check
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: Service is healthy
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/StatusResponse'
 */
systemRoutes.get("/",
    asyncHandler(async (_req: Request, res: Response) => {
        return res.status(HTTPSTATUS.OK).json({ ok: true });
    })
);

export default systemRoutes;
