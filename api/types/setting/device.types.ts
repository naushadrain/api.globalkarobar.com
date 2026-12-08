import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types"

export interface IFingerprintSetting extends IGeneralSystemFields {
  organization: Types.ObjectId;
  terminalName: string;
  terminalIP?: string;
  serialNo?: string;
  terminalPort?: number;
  terminalLocation: string;
}

export interface ISystemSetting extends IGeneralSystemFields {
  organization: Types.ObjectId;
  currency: string;
  timezone: string;
  dateType: string;
  geographicaLocation: string;
  timeFormat: string;
  companyMail: string;
  mailSecret: string;
  dateFormat: string;
  language: string;
  currencySymbol: string;
  currencySymbolPosition: string;
  decimalSeparator: string;
  dailyTokenLimit: number;
  appointmentDuration: number;
}
