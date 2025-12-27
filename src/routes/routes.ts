import express, { type Response } from "express";
import { protect, type AuthRequest } from "../middleware/protects.ts";
import Route from "../models/Route.ts";
import z from "zod";
import { error } from "console";
import { driverOnly } from "../middleware/Authorization.ts";

const allRouteVerifictaion = z.object({
    lat: z.number("it can happen because you have turned off your geoloaction"),
    lng: z.number("it can happen because you have turned off your geoloaction")
})

const oneRouteVerifictaion = z.object({
  
    routeId: z.string()
})



const router = express.Router();
router.use(protect)

router.use(driverOnly)

router.post("/route",  async function (req: AuthRequest, res: Response) {

    const result = allRouteVerifictaion.safeParse(req.body)

    if (!result.success) {
       return res.status(400).json({
            success:false,
            error: z.prettifyError(result.error)
        })
    }

    try{

         const Routes = await Route.find({
        startLocation: {
            $near: {
                $geometry: {
                    type: "Point",
                    coordinates: [req.body.lng, req.body.lat] // My Location
                },
                $maxDistance: 700 // Meters (0.5 km)
            }
        }
    })

   return  res.json({
        success:true,
        routes: Routes
    })


    }catch{
        res.status(500).json({
             success:false,
            error:"There was error in Finding routes"
        })
    }

   

   


})
//Detailed Routes details
router.post("/Oneroute",  async function (req: AuthRequest, res: Response) {

    const result = oneRouteVerifictaion.safeParse(req.body)
    if (!result.success) {
       return res.status(400).json({
             success:false,
            error:"There was an error caused by zod validation"
        })
    }


    try{
    const route = await Route.findOne({_id:req.body.routeId}).populate('stops')

    // if(!route){
    //     return res.status(400).json({
    //       success: false,
    //       error: `The wrong routeId was given`
    //     });
    // }


   return res.json({
        success:true,
        route: route
    })
     }catch{
       return res.status(500).json({
            success:false,
            error:"There was error in Finding an route"
        })
    }

})


export default router