
import mongoose, { Schema, Types } from "mongoose";


export interface ICustomer {
  customerName: string;
  companyName?: string | undefined;
  email?: string | undefined;
  phone?: string | undefined;
  customerType?: "individual" | "business" | undefined;

  address?: {
    street?: string | undefined;
    city?: string | undefined;
    state?: string | undefined;
    postalCode?: string | undefined;
    country?: string | undefined;
  } | undefined;

  notes?: string | undefined;
  isActive: boolean;
  createdBy: Types.ObjectId;
}


const customerSchema = new Schema<ICustomer>(
  {
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },

    companyName: {
      type: String,
      trim: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      trim: true,
    },

    customerType: {
      type: String,
      enum: ["individual", "business"],
      default: "business",
    },

    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true },
    },

    notes: {
      type: String,
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Customer = mongoose.model<ICustomer>(
  "Customer",
  customerSchema
);

export default Customer;
