import mongoose, { Document, Schema } from 'mongoose';
import { required } from 'zod/mini';

export interface IRide extends Document {
  userId: mongoose.Types.ObjectId;  // Who is asking?

  
     // Which route are they on?
  destinationStopInfo: {
    name:string,
    lng:number,
    lat:number
  } // Where are they going?
  
  pickupLocation: {
    type: string;
    coordinates: number[]; // [lng, lat]
  };

  createdAt: Date;
  routesId:mongoose.Types.ObjectId[],
  expiresIn:string
}

const RideSchema: Schema = new Schema({
  // 1. Link to the Customer (User)
  userId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },

  // 2. Link to Driver (Initially null)

  // 3. Filtering Data (Drivers need this to know if they should see the ping)

  destinationStopInfo: { 
    name:{type:String,required:true},
    lng:{type:Number,required:true},
    lat:{type:Number,required:true}
  },

  // 4. Where is the customer standing?
  pickupLocation: {
    type: { type: String, default: 'Point' },
    coordinates: { type: [Number], required: true } // [lng, lat]
  },

  // 5. Status
 

  // 6. AUTO-DELETE MAGIC (TTL Index)
  // This tells MongoDB: "Delete this document 360 seconds (6 mins) after creation"
  createdAt: { 
    type: Date, 
    default: Date.now, 
    expires: 390 ,
    // required:false
  },

  routesId:{
    type:[mongoose.Types.ObjectId],
    required:true
  },
  expiresIn:{type:String,required:true}


});

// Index for Geospatial Search (Find pings near a driver)
RideSchema.index({ pickupLocation: "2dsphere" });

export default mongoose.model<IRide>('Ride', RideSchema);