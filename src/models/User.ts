import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
  phoneNumber: string;
  countryCode:string;
  password?: string;
  name: string;

}

const UserSchema: Schema = new Schema({
  phoneNumber: { type: String, required: true},
  countryCode:{type:String,require:true},
  password: { type: String, required: true },
  name: { type: String, default: "User" }
});

export default mongoose.model<IUser>('User', UserSchema);