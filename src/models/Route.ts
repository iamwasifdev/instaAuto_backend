import mongoose, { Document, Schema } from 'mongoose';

export interface IRoute extends Document {
  name: string;
  stops: mongoose.Types.ObjectId[];
  startLocation: {
    type: string;
    coordinates: number[];
  };
  
}

const RouteSchema: Schema = new Schema({
  name: { type: String, required: true },
  stops: [{ type: Schema.Types.ObjectId, ref: 'Stop' }],
  //it alway should be the first stop
startLocation: {
     type: { type: String, default: 'Point' },
     //always put langitude first
    coordinates: { type: [Number], required: true } // [lng, lat]
  }
});
RouteSchema.index({ startLocation: "2dsphere" });

export default mongoose.model<IRoute>('Route', RouteSchema);
