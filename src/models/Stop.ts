import mongoose, { Document, Schema } from 'mongoose';

export interface IStop extends Document {
  name: string;
  // Updated Interface to match GeoJSON
  location: {
    type: string;
    coordinates: number[]; // [lng, lat]
  };
  stateCountry:string
}

const StopSchema: Schema = new Schema({
  name: { type: String, required: true },
  
  // Updated to GeoJSON Format
  location: {
    type: { 
      type: String, 
      default: 'Point', 
      enum: ['Point'] // Safety: Must be "Point"
    },
    coordinates: { 
      type: [Number], 
      required: true // Must have [lng, lat]
    }
  },
  stateCountry:{type:String,required:true}
});

// CRITICAL: Enable Geospatial Search
StopSchema.index({ location: "2dsphere" });

StopSchema.index({ "name": 1, "location.coordinates": 1 }, { unique: true });

export default mongoose.model<IStop>('Stop', StopSchema);