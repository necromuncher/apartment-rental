import type { Request, Response } from "express";
import { bookingService } from "../services/booking.service";
import { BadRequestError } from "../utils/errors";
import { getRouteParam } from "../utils/params";

export class BookingController {
  async list(_req: Request, res: Response): Promise<void> {
    const data = await bookingService.findAll();
    res.json({ data });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const id = getRouteParam(req.params, "id");
    const data = await bookingService.findById(id);
    res.json({ data });
  }

  async create(req: Request, res: Response): Promise<void> {
    const { apartmentId, tenantName, tenantEmail, moveInDate, moveOutDate } =
      req.body as Record<string, unknown>;

    if (
      typeof apartmentId !== "string" ||
      typeof tenantName !== "string" ||
      typeof tenantEmail !== "string" ||
      typeof moveInDate !== "string" ||
      typeof moveOutDate !== "string"
    ) {
      throw new BadRequestError("Invalid booking payload");
    }

    const booking = await bookingService.create({
      apartmentId,
      tenantName,
      tenantEmail,
      moveInDate,
      moveOutDate,
    });

    res.status(201).json({ data: booking });
  }
}

export const bookingController = new BookingController();
