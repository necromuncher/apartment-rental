import { Router } from "express";
import { bookingController } from "../controllers/booking.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get("/", asyncHandler(async (req, res) => {
  return bookingController.list(req, res);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  return bookingController.getById(req, res);
}));

router.post("/", asyncHandler(async (req, res) => {
  return bookingController.create(req, res);
}));

export default router;
