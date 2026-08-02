import { Router } from "express";
import { apartmentController } from "../controllers/apartment.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get("/", asyncHandler(async (req, res) => {
  return apartmentController.list(req, res);
}));

router.get("/:id", asyncHandler(async (req, res) => {
  return apartmentController.getById(req, res);
}));

router.post("/", asyncHandler(async (req, res) => {
  return apartmentController.create(req, res);
}));

router.post(
  "/:id/pay",
  asyncHandler(async (req, res) => {
    return apartmentController.payMonthly(req, res);
  }),
);

export default router;
