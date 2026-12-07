
import mongoose, { Schema, Model, HydratedDocument } from "mongoose";
import bcrypt from "bcryptjs";

// 1. Define allowed user roles
export type UserRole = "admin" | "manager" | "technician";

// 2. Define User interface
export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  isActive: boolean;
  comparePassword(enteredPassword: string): Promise<boolean>;
}

// 3. Define Mongoose document type
export type UserDocument = HydratedDocument<IUser>;

// 4. Create schema
const userSchema = new Schema<IUser, Model<IUser>>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 8,
      select: false,
    },

    role: {
      type: String,
      enum: ["admin", "manager", "technician"],
      default: "technician",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// 5. Hash password before saving
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(this.password, salt);
});

// 6. Compare entered password with hashed password
userSchema.methods.comparePassword = async function (
  this: UserDocument,
  enteredPassword: string
): Promise<boolean> {
  return bcrypt.compare(enteredPassword, this.password);
};

// 7. Export User model
const User = mongoose.model<IUser>("User", userSchema);

export default User;
