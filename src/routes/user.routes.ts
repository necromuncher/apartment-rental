import { Router } from "express";
import { userController, searchUsers, findBookingsForUser } from "../controllers/user.controller";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

router.get("/", asyncHandler(async (req, res) => {
  return userController.findByEmail(req, res);
}));

router.get("/search", asyncHandler(async (req, res) => {
  return searchUsers(req, res);
}));

router.get("/:id/bookings", asyncHandler(async (req, res) => {
  return findBookingsForUser(req, res);
}));

export default router;
