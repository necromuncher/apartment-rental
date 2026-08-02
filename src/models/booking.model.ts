export type BookingStatus = "pending_payment" | "confirmed" | "cancelled" | "expired";

export interface Booking {
  id: string;
  apartmentId: string;
  tenantName: string;
  tenantEmail: string;
  moveInDate: string;
  moveOutDate: string;
  totalAmountCents: number;
  status: BookingStatus;
  paymentIntentId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBookingInput {
  apartmentId: string;
  tenantName: string;
  tenantEmail: string;
  moveInDate: string;
  moveOutDate: string;
}
