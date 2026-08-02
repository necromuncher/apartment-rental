import { Router } from "express";
import { paymentController } from "../controllers/payment.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.post("/gcash-checkout", asyncHandler(async (req, res) => {
  await paymentController.createGCashCheckout(req, res);
}));

router.post("/intents", asyncHandler(async (req, res) => {
  await paymentController.createIntent(req, res);
}));

router.get("/booking/:bookingId", asyncHandler(async (req, res) => {
  paymentController.getByBookingId(req, res);
}));

export default router;
