import { Types } from "mongoose";
import {IGeneralSystemFields} from "./systemInfo.types"

export interface IOrganization extends IGeneralSystemFields{
  organizationName: string;
  address: string;
  owner: string;
  contactNo: string;
  email: string;
  website: string;
  organizationLogo: string;
  responseTime: string;
  organizationType: string;
  yearOfExperience: number;
  yearFounded: string;
  totalStaff: number;
  PAN: string;
  establishedDate: string;
}