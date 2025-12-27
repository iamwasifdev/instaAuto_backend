import mongoose from "mongoose"

export  type ObjectId=mongoose.Types.ObjectId

export type joinGrid={
    lng:number,
    lat:number,
    type:"user"|"driver",
    id:ObjectId //user or driver id
   
}



export type updateLocationType={
    driverId:ObjectId,
    autoNumber:string,
    name:string,
    lng:number,
    lat:number,
    heading:number,
    routerId:ObjectId
}

//ghjhgfd

export type PingPayload= {
  userId:string
  rideId: string;       // The MongoDB _id of the Ride
  // Location Data
  pickupLocation: {
    lng: number;
    lat: number;
  };

  // Route Info

  destinationStopName: {
    name:string,
    lat:number,
    lng:number
  }; // e.g., "Nishat"

  routes:string[]
               
  
}