import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types"

export interface IVehicleProfile extends IGeneralSystemFields {
  organization: Types.ObjectId;
  vehicleName: string;
  vehicleType: "TRUCK" | "VAN" | "CONTAINER" | "OTHER";
  vehicleModel?: string;
  manufacturer?: string;
  yearOfManufacture?: number;
  registrationNumber: string;
  capacityTons?: number;
  axleCount?: number;
  fuelType: "DIESEL" | "PETROL" | "ELECTRIC" | "HYBRID" | "OTHER";
  fuelCapacityLiters?: number;
  ownershipType?: "OWNED" | "LEASED" | "RENTED";
  currentStatus: "ACTIVE" | "INACTIVE" | "IN-MAINTAINANCE";
  gpsTrackingId?: string;
  location?: {
    type: "Point";
    coordinates: [number, number];
  };
}
export interface IVehicleAssignment extends IGeneralSystemFields {
  vehicle: Types.ObjectId;
  assignedDriver?: Types.ObjectId;
  orders: Types.ObjectId[];

  pickupLocation?: {
    address?: string;
    geo: {
      type: "Point";
      coordinates: [number, number]; 
    };
  };

  dropoffLocation?: {
    address?: string;
    geo?: {
      type: "Point";
      coordinates: [number, number]; 
    };
  };

  distanceKm?: number;             
  totalAmount: number;
  discount: number;
  tax: number;
  payableAmount: number;
  paidAmount: number;
  dueAmount: number;
  transactionNo: string;
  paymentMethod: string;
  paymentStatus: string;
  isVatApplied: boolean;
  bank?: Types.ObjectId;          
  scheduledDate?: string;             
  estimatedDeliveryDate?: string; 
  actualDeliveryDate?: string;   
  assignmentStatus: "PENDING" | "IN_TRANSIT" | "DELIVERED" | "CANCELLED";
  remarks?: string;
}