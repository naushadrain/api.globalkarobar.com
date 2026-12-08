import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types";

export interface IService extends IGeneralSystemFields {
  service: string;
  serviceCost: number;
  description: string;
  logo: string;
  serviceType: string;
  services: Types.ObjectId[];
  status: string;
}

export interface IPlan extends IGeneralSystemFields {
  plan: string;
  totalCost: number;
  vat: number;
  afterVatCost: number;
  afterVatPrice: number;
  description: string;
  duration: number;
  locations: string[];
  services: Types.ObjectId[];
  status: string;
}

export interface ISubscriptionDetails  {
    totalCost: number;
    discount: number;
    vat: number;
    afterVatPrice: number;
    subscribedDate: string;
    duration: number;
}

export interface ICancellationDetails {
    requestedDate: string;
    reasonForCancellation: string;
}

export interface IPlanUpgradationDetails {
    requestedDate: string;
    planSelected: string;
}

export interface ISubscription extends IGeneralSystemFields {
  plan: Types.ObjectId;
  organization: Types.ObjectId;
  user: Types.ObjectId;
  description: string;
  duration: number;
  addressDetails: {
    address: string;
    coordinates: [number, number];
  };
  subscriptionDetails?: ISubscriptionDetails;
  planCancellationRequest?: ICancellationDetails;
  planUpgradation?: IPlanUpgradationDetails;
  geoFencingRadius: number;
  services: Types.ObjectId[];
  status: string;
  daysRemaining: number;
}
