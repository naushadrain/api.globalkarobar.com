import { model, Schema } from "mongoose";
import { 
  IInquiry,
 } from "../../types/Inquiry/inquiry.types";
import constants from "../../constants";

const inquirySchema = new Schema<IInquiry>({
  name:{ type: String, required: false },
  email:{ type: String, required: false },
  phone:{ type: String, required: false },
  subject:{ type: String, required: false },
  message:{ type: String, required: false },
  imageUrl:{ type: String, required: false },
  status: { type: String, enum: constants.INQUIRYSTATUS, default:"PENDING", required: false },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const InquiryModel = model<IInquiry>(constants.DB.INQUIRY, inquirySchema );

export {
    InquiryModel,
  }