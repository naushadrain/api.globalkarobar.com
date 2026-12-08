import { model, Schema } from "mongoose";
import { IOrganization } from "../../types/common/organization.types";
import constants from "../../constants";

const organizationSchema = new Schema<IOrganization>({
  organizationName: { type: String, required: false , unique: true },
  address: { type: String, required: false  },
  owner: { type: String, required: false  },
  contactNo: { type: String, required: false  },
  email: { type: String, required: false  },
  website: { type: String, required: false  },
  organizationLogo: { type: String, required: false  },
  organizationType: { type: String, required: false  },
  PAN: { type: String, required: false },
  responseTime: { type: String, required: false },
  yearOfExperience: { type: Number, required: false },
  yearFounded: { type: String, required: false },
  totalStaff: { type: Number, required: false },
  establishedDate: { type: String, required: false },
  
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

 const OrganizationModel = model<IOrganization>(constants.DB.ORGANIZATION, organizationSchema);

export {
  organizationSchema,
  OrganizationModel

}