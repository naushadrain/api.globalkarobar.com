import { model, Schema } from "mongoose";
import {  IVehicleProfile, IVehicleAssignment } from "../../types/cargo/cargo.types";
import constants from "../../constants";

const vehicleProfile = new Schema<IVehicleProfile>({
  organization: { type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: true },
  vehicleName: { type: String, required: true }, 
  vehicleType: { type: String, enum: ["TRUCK", "VAN", "CONTAINER", "OTHER"], required: true },
  vehicleModel: { type: String, required: false },
  manufacturer: { type: String, required: false },
  yearOfManufacture: { type: Number, required: false },
  registrationNumber: { type: String, required: true, unique: true },
  capacityTons: { type: Number, required: false },
  axleCount: { type: Number, required: false },
  fuelType: { type: String, enum: ["DIESEL", "PETROL", "ELECTRIC", "HYBRID", "OTHER"], default: "DIESEL" },
  fuelCapacityLiters: { type: Number, required: false },
  ownershipType: { type: String, enum: ["OWNED", "LEASED", "RENTED"] },
  currentStatus: { type: String, enum: ["ACTIVE", "INACTIVE", "IN-MAINTAINANCE"], default: "ACTIVE" },
  gpsTrackingId: { type: String, required: false },
  location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point"
      },
      coordinates: { type: [Number], default: [0, 0] }, 
    },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);


const vehicleAssignment = new Schema<IVehicleAssignment>({
  vehicle: { type: Schema.Types.ObjectId, ref: constants.DB.VEHICLEPROFILE, required: true },
  assignedDriver: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  orders: [{ type: Schema.Types.ObjectId, ref: constants.DB.TRANSACTION }],
  pickupLocation: {
      address: { type: String },
      geo: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], default: [0, 0] },
      }
    },
  dropoffLocation: {
      address: { type: String },
      geo: {
        type: { type: String, enum: ["Point"], default: "Point" },
        coordinates: { type: [Number], default: [0, 0] },
      }
    },
  scheduledDate: { type: String, required: false }, 
  estimatedDeliveryDate: { type: String, required: false },
  actualDeliveryDate: { type: String, required: false },
  distanceKm: { type: Number, required: false },
  totalAmount: { type: Number, required: false },
  discount: { type: Number, required: false },
  tax: { type: Number, required: false },
  payableAmount: { type: Number, required: false },
  paidAmount: { type: Number, required: false },
  dueAmount: { type: Number, required: false },
  transactionNo: { type: String, required: false },
  paymentMethod: {
        type: String,
        enum: constants.PAYMENTMETHOD,
        default: 'CASH',
        required: false,
      },
  paymentStatus: {
        type: String,
        enum: constants.PAYMENTSTATUS,
        default: 'PENDING',
        required: false,
      },
  bank: {
        type: Schema.Types.ObjectId,
        required: false,
        ref: constants.DB.BANK,
      },
  isVatApplied: { type: Boolean, required: false, default: true },

  assignmentStatus: { 
      type: String, 
      enum: ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"], 
      default: "PENDING" 
    },

  remarks: { type: String },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

 const VehicleProfileModel = model<IVehicleProfile>(constants.DB.VEHICLEPROFILE, vehicleProfile);
 const VehicleAssignmentModel = model<IVehicleAssignment>(constants.DB.VEHICLEASSIGNMENT, vehicleAssignment);

 export {
    VehicleProfileModel,
    VehicleAssignmentModel
 }
