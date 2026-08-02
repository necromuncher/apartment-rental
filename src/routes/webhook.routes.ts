import { Router } from "express";
import { webhookController } from "../controllers/webhook.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.post(
  "/paymongo",
  asyncHandler(async (req, res) => {
    await webhookController.handlePaymongo(req, res);
  }),
);

export default router;
