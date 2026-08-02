export type ApartmentStatus = "available" | "occupied" | "maintenance";

export interface Apartment {
  id: string;
  title: string;
  description: string;
  address: string;
  city: string;
  monthlyRentCents: number;
  bedrooms: number;
  bathrooms: number;
  status: ApartmentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateApartmentInput {
  title: string;
  description: string;
  address: string;
  city: string;
  monthlyRentCents: number;
  bedrooms: number;
  bathrooms: number;
}

export interface UpdateApartmentInput {
  title?: string;
  description?: string;
  address?: string;
  city?: string;
  monthlyRentCents?: number;
  bedrooms?: number;
  bathrooms?: number;
  status?: ApartmentStatus;
}
