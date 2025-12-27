import mongoose, { Document, Schema } from 'mongoose';

export interface IDriver extends Document {
  phoneNumber: string;
  password?: string;
  countryCode:string;
  autoNumber: string;
  isOnline: boolean;
  currentRoute: mongoose.Types.ObjectId | null;
  location: {
    type: string;
    coordinates: number[];
  };
  name:string,
}

const DriverSchema: Schema = new Schema({
  phoneNumber: { type: String, required: true },
  password: { type: String, required: true },
  countryCode:{type:String,require:true},
  autoNumber: { type: String, required: true,unique:true },
  isOnline: { type: Boolean, default: false },
  // Important: Driver selects which route they are driving
  currentRoute: { type: Schema.Types.ObjectId, ref: 'Route', default: null },
  // Initial location for DB search (Live tracking happens on Socket)
  location: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], default: [74.79, 34.08] }
  },
  name:{type:String,required:true}
});

DriverSchema.index({ location: "2dsphere" });

export default mongoose.model<IDriver>('Driver', DriverSchema);