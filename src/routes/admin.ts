import  express, {type Response } from "express";
import { protect, type AuthRequest } from "../middleware/protects.ts";
import Stop from "../models/Stop.ts";
import Route, { type IRoute } from "../models/Route.ts";
import type { ObjectId } from "mongoose";
import z from "zod";
import { appendFile } from "fs";
import { adminOnly } from "../middleware/Authorization.ts";

const router=express.Router();


// const StopCreateSchema=z.object({

//   name:z.string().min(3,"Name of a stop must be atleast 3 letters long")
/*  */
// })


router.use(protect)
router.use(adminOnly)


router.post("/stop",async function(req:AuthRequest,res:Response){

    const  {name,lng,lat,stateCountry}=req.body

    const StopExists=await Stop.findOne({lng,lat})

    if(StopExists){

      return res.status(400).json({
        success: false,
        error: `Stop already Exists`
      });

    }

    

    try{

      const stateCountrySchemaValid=stateCountry.split(",")

      if(stateCountrySchemaValid.length !=2){
        return res.status(400).json({
          success: false,
          error: `Wrong stateCountry Schema`
        });
      }

      const ExistStop= await Stop.findOne({name,"location.coordinates":[Number(lng),Number(lat)]})

      if(ExistStop){
        return res.status(400).json({
          success: false,
          error: `This stop already exists`
        });
      }

        const stop=await Stop.create({
            name,
            location:{
                type:"Point",
                coordinates:[Number(lng),Number(lat)]

            },
            stateCountry
        })

        return res.status(200).json({
          success: true,
          message: `A Stop was made`,
          stopId:stop._id
        });

    }catch{
        return res.status(500).json({
          success: false,
          error: `There was an error in creating the stop`
        });
    }
    


})

router.post('/route',async function(req:AuthRequest,res:Response){
    const {name,stopsIdArr}=req.body//The stopsIdArr should be in the order of the stops
    const firstStop=await Stop.findOne({_id:stopsIdArr[0]})

    if(!firstStop){

        return res.status(400).json({
          success: false,
          error: `The stopId are not valid`
        });
    }

    try{

        const route=await Route.create({
      //@ts-ignore
           name:name  as string,
           stops: stopsIdArr,
           startLocation:{
           coordinates:[firstStop.location.coordinates[0],firstStop.location.coordinates[1]]
           }

        })


        return res.status(200).json({
          success: true,
          //@ts-ignore
          routeId: route._id as ObjectId
        });






        

        

    }catch{

        return res.status(500).json({
          success: false,
          error: `There was an error in creating the route`
        });

    }
})
const searchSchema=z.string().min(3,"The Query must be atleast 3 characters long")
  

router.get("/search", async function (req: AuthRequest, res: Response){

     const result =searchSchema.safeParse(req.query.query)

     if(!result.success){
      return   res.status(400).json({
            success:false,
            error:z.flattenError(result.error).formErrors[0]

        })


     }

    const query=req.query.query

    console.log(query)

   

    try{

        const stops=await Stop.find({
     name: { 
      $regex: query as string , // Pattern matching
      $options: 'i'  // 'i' means Case Insensitive (matches "Lal" and "lal")
    }
  }).limit(10);

        if(stops.length===0){

       return  res.status(404).json({

            succcess:false,
            error:"could not find any Stops"

        })

        }

        res.json({
            success:true,
            stops
        })



    }catch(error){

      console.log(error)

        res.status(500).json({

            succcess:false,
            error:"There was an error in the backend or it was because of you"

        })

    }


})

export default router
