import { Router } from "express";
import { HTTPSTATUS } from "../common/config/http.config.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { asyncHandler } from "../middleware/async-handler.middleware.js";

const protectedRoutes = Router();

/**
 * @swagger
 * /protected/me:
 *   get:
 *     summary: Get current user information
 *     description: Retrieves the authenticated user's profile and session information
 *     tags:
 *       - User
 *     security:
 *       - bearerAuth: []
 *       - cookieAuth: []
 *     responses:
 *       200:
 *         description: User information retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Authenticated"
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *                 session:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     token:
 *                       type: string
 *                     expiresAt:
 *                       type: string
 *                       format: date-time
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Unauthorized - missing or invalid authentication
 */
protectedRoutes.get(
  "/me",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const session = res.locals.session;

    return res.status(HTTPSTATUS.OK).json({
      message: "Authenticated",
      user: session.user,
      session: session.session,
    });
  }),
);

export default protectedRoutes;
