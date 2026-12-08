import { model, Schema } from "mongoose";
import {  IAboutUs, INewsLetter,IContactus, IFooterLinks } from "../../types/setting/website.types";
import constants from "../../constants";


const aboutUsSchema = new Schema<IAboutUs>({
  title: { type: String, required: true  },
  content: { type: String, required: true  },
  imageUrl: { type: String, required: false  },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);


const footerLinkSchema = new Schema<IFooterLinks>({
  facebookLink: { type: String, required: false },
  twitterLink: { type: String, required: false },
  instagramLink: { type: String, required: false },
  youtubeLink: { type: String, required: false },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const bannerSchema = new Schema<IAboutUs>({
  title: { type: String, required: true  },
  content: { type: String, required: true  },
  imageUrl: { type: String, required: false  },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const returnPolicySchema = new Schema<IAboutUs>({
  category:{ type: String, required: true  },
  title: { type: String, required: true  },
  content: { type: String, required: true  },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const newsletterSchema = new Schema<INewsLetter>({
  email: { type: String, required: true  },
  
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const contactUsSchema = new Schema<IContactus>({
  email: { type: String, required: true  },
  name: { type: String, required: true  },
  address: { type: String, required: true  },
  contact: { type: Number, required: true  },
  subject: { type: String, required: true  },
  message: { type: String, required: true  },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);


const AboutUsModel = model<IAboutUs>(constants.DB.ABOUTUS, aboutUsSchema);
const ReturnPolicyModel = model<IAboutUs>(constants.DB.RETURNPOLICY, returnPolicySchema);
const NewsletterModel = model<INewsLetter>(constants.DB.NEWSLETTER, newsletterSchema);
const ContactUsModel = model<IContactus>(constants.DB.CONTACTUS, contactUsSchema);
const BannerModel = model<IAboutUs>(constants.DB.BANNER, bannerSchema);
const FooterLinksModel = model<IFooterLinks>(constants.DB.FOOTER, footerLinkSchema);

export{
  AboutUsModel,
  ReturnPolicyModel,
  NewsletterModel,
  ContactUsModel  ,
  BannerModel,
  FooterLinksModel
}