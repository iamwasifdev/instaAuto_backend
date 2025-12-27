import express, { type Response } from "express";
import { protect, type AuthRequest } from "../middleware/protects.ts";
import Route from "../models/Route.ts";
import Stop from "../models/Stop.ts";
import { success } from "zod";
import Ride from "../models/Ride.ts";
import type mongoose from "mongoose";
import z from "zod";
import { userOnly } from "../middleware/Authorization.ts";
import ngeohash from "ngeohash"

const router = express.Router()

const searchSchema=z.object({
    query:z.string().min(3,"The Query must be atleast 3 characters long"),
    lat:z.number(),
    lng:z.number()

})
router.use(protect)
router.use(userOnly)

router.post("/ping", async function (req: AuthRequest, res: Response) {

     if (!req.user || !req.user.id) {
    return res.status(401).json({success:false, error: "Unauthorized" });
  }

  


    const { destinationStopId, pickupLat, pickupLng } = req.body


    if(!destinationStopId   || !pickupLat ||!pickupLng){

        return res.status(400).json({
            success: false,
            error: "The required parameters were not given in the body"

        })

    }

  

    const stop= await Stop.findOne({ _id: destinationStopId })
   
    if (!stop) {
        
        return res.status(404).json({
            success: false,
            error: "No stop found with the given location"

        })
    }

    let routes;
    try {

       routes  = await Route.find({
            stops: destinationStopId,
            startLocation: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [Number(pickupLng), Number(pickupLat)]
                    },
                    $maxDistance: 700 // 2km
                }
            }
        })

        if (routes.length === 0) {
            return res.status(404).json({
                success: false,
                error: "No routes found with the given stop // No autos can come this far"

            })
        }

    } catch(error) {
        console.log(error)
        return res.status(400).json({
            success: false,
            error: "There  was an error in finding the routes"
        })

        



    }

    let routesId:mongoose.Types.ObjectId[]=[]

    for (let i = 0; i < routes.length; i++) {
        const element = routes[i]?._id;

        routesId.push(element!)

    }

     

  try{

    const expiresIn=new Date(Date.now() + 6*60*1000)

 const ride=   await Ride.create({

        userId: req.user?.id,

         destinationStopInfo:{
            name:stop.name,
            lng:stop.location.coordinates[0]!,
            lat:stop.location.coordinates[1]!

         },
      
        pickupLocation:{
            type:"Point",
            coordinates:[pickupLng,pickupLat]
        },
       
        routesId:routesId,
        expiresIn:expiresIn.toISOString()
       

    })

    const io = req.app.get('socketio');

  const room  = ngeohash.encode(pickupLat,pickupLng , 6);

  console.log(io)
  io.to(room).emit("new_ping",{

    userId:req.user.id,
    rideId:ride._id,
    pickupLocation:{
        lng:pickupLng,
        lat:pickupLat
    },
    destinationStopName:{
        name:stop.name ,
        lat:stop.location.coordinates[1],
        lng:stop.location.coordinates[0]

    },
    routes:routesId,
    expiresIn:expiresIn.toISOString()






  })
  io.to(room).emit("new_ping",{
    msg:"hallo"
  })
  console.log("done")

    const currentUserId = req.user.id;

   setTimeout(()=>{io.to(room).emit("remove_ping",{

    userId:currentUserId

   })},6*60*1000)

   let routesSend : Record<string,boolean>={}

   for (let i = 0; i < routesId.length; i++) {
    const element = routesId[i];

    routesSend[element as unknown as string]=true


    
   }


   res.json({
    success:true,
    routesIdDictionary:routesSend
   })

}catch(error){
   console.log(error)
    return res.status(500).json({success:false, error: "There was an error in creating the ride" });

}






 












})

router.get("/search", async function (req: AuthRequest, res: Response){

    const searchSchemaObject={
       query: req.query?.query,
       lng: Number(req.query.lng),
       lat: Number(req.query.lat)
    }

     const result =searchSchema.safeParse(searchSchemaObject)

     if(!result.success){
       return  res.status(400).json({
            success:false,
            error:z.flattenError(result.error)

        })


     }

    const {query,lat,lng}=req.query

   

    try{

        const stops=await Stop.find({name:{
            $regex:query as string,
            $options:"i"
        },location: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [Number(lng), Number(lat)]
                    },
                    $maxDistance: 600 // 2km
                }
            }}).limit(10)

        if(stops.length===0){

         return   res.status(404).json({

            succcess:false,
            error:"could not find any Stops"

        })

        }

        res.json({
            success:true,
            stops
        })



    }catch(error){

        res.status(500).json({

            succcess:false,
            error:"There was an error in the server"

        })
        console.log(error)

    }


})

export default router