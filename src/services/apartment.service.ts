import type { Apartment, CreateApartmentInput, UpdateApartmentInput } from "../models/apartment.model";
import { NotFoundError } from "../utils/errors";
import { prisma } from "./prisma.client";

export class ApartmentService {
  async findAll(filters: {
    city?: string | null;
    minPriceCents?: number | null;
    maxPriceCents?: number | null;
    minBedrooms?: number | null;
    maxBedrooms?: number | null;
    skip?: number;
    take?: number;
  }): Promise<Apartment[]> {
    const where: any = {};

    if (filters.city) {
      where.city = { contains: filters.city, mode: "insensitive" };
    }

    if (filters.minPriceCents != null || filters.maxPriceCents != null) {
      where.monthlyRentCents = {};
      if (filters.minPriceCents != null) where.monthlyRentCents.gte = filters.minPriceCents;
      if (filters.maxPriceCents != null) where.monthlyRentCents.lte = filters.maxPriceCents;
    }

    if (filters.minBedrooms != null || filters.maxBedrooms != null) {
      where.bedrooms = {};
      if (filters.minBedrooms != null) where.bedrooms.gte = filters.minBedrooms;
      if (filters.maxBedrooms != null) where.bedrooms.lte = filters.maxBedrooms;
    }

    const apartments = await prisma.apartment.findMany({
      where,
      skip: filters.skip,
      take: filters.take,
      orderBy: { createdAt: "desc" },
    });

    return apartments.map((a) => ({
      id: a.id,
      title: a.title,
      description: a.description,
      address: a.address,
      city: a.city,
      monthlyRentCents: a.monthlyRentCents,
      bedrooms: a.bedrooms,
      bathrooms: a.bathrooms,
      status: a.status as Apartment["status"],
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    }));
  }

  async findById(id: string): Promise<Apartment> {
    const a = await prisma.apartment.findUnique({ where: { id } });
    if (!a) throw new NotFoundError("Apartment");
    return {
      id: a.id,
      title: a.title,
      description: a.description,
      address: a.address,
      city: a.city,
      monthlyRentCents: a.monthlyRentCents,
      bedrooms: a.bedrooms,
      bathrooms: a.bathrooms,
      status: a.status as Apartment["status"],
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    };
  }

  async create(input: CreateApartmentInput): Promise<Apartment> {
    const a = await prisma.apartment.create({ data: { ...input } });
    return {
      id: a.id,
      title: a.title,
      description: a.description,
      address: a.address,
      city: a.city,
      monthlyRentCents: a.monthlyRentCents,
      bedrooms: a.bedrooms,
      bathrooms: a.bathrooms,
      status: a.status as Apartment["status"],
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    };
  }

  async update(id: string, input: UpdateApartmentInput): Promise<Apartment> {
    const exists = await prisma.apartment.findUnique({ where: { id } });
    if (!exists) throw new NotFoundError("Apartment");
    const a = await prisma.apartment.update({ where: { id }, data: { ...input } });
    return {
      id: a.id,
      title: a.title,
      description: a.description,
      address: a.address,
      city: a.city,
      monthlyRentCents: a.monthlyRentCents,
      bedrooms: a.bedrooms,
      bathrooms: a.bathrooms,
      status: a.status as Apartment["status"],
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    };
  }
}

export const apartmentService = new ApartmentService();
