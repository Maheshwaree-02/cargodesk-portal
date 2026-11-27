export interface Shipment {
  id: number;
  bookingNumber: string;
  customerName: string;
  customerEmail: string;
  origin: string;
  destination: string;
  containerNumber: string;
  containerType: string;
  status: 'Booked' | 'In Transit' | 'Delivered' | 'Delayed' | string;
  estimatedDeliveryDate: string;
  createdAt: string;
  updatedAt?: string | null;
  historyCount?: number;
}

export interface TrackingHistory {
  id: number;
  shipmentId: number;
  previousStatus: string | null;
  newStatus: string;
  location: string;
  remarks: string | null;
  updatedAt: string;
}

export interface ShipmentDetail extends Shipment {
  trackingHistories: TrackingHistory[];
}

export interface CreateShipmentRequest {
  customerName: string;
  customerEmail: string;
  origin: string;
  destination: string;
  containerNumber: string;
  containerType: string;
  estimatedDeliveryDate: string;
  status?: string;
}

export interface UpdateShipmentRequest {
  customerName: string;
  customerEmail: string;
  origin: string;
  destination: string;
  containerNumber: string;
  containerType: string;
  estimatedDeliveryDate: string;
}

export interface UpdateStatusRequest {
  status: string;
  location: string;
  remarks?: string;
}

export interface DashboardStats {
  totalShipments: number;
  bookedShipments: number;
  inTransitShipments: number;
  deliveredShipments: number;
  delayedShipments: number;
  recentShipments: Shipment[];
}
