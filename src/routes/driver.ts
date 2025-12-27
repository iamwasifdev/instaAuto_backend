import express, { type Response } from "express";
import { protect, type AuthRequest } from "../middleware/protects.ts";
import Driver from "../models/Driver.ts";
import z, { success } from "zod";
import Ride from "../models/Ride.ts";
import { driverOnly } from "../middleware/Authorization.ts";




const customerNearBySchema = z.object({
    lng: z.number(),
    lat: z.number()
})

const router = express.Router()
router.use(protect)

router.use(driverOnly)

router.put("/status", async function (req: AuthRequest, res: Response) {

    const { isOnline, routeId } = req.body



    if (req.user?.role != "driver") {
        return res.json({
            success: false,
            error: "Only a driver can use Driver's route"
        })


    }

    if (isOnline === false) {
        try {
            await Driver.updateOne({ _id: req.user.id }, { isOnline: false,routeId:null })

            return res.json({
                success: true
            })


        } catch {
            return res.json({
                success: false,
                error: "There was an error in going offline"
            })
        }

    }

    try {

        await Driver.updateOne({ _id: req.user.id }, { isOnline: true, routeId: routeId })

        return res.json({
            success: true
        })

    } catch {

        return res.json({
            success: false,
            error: "There was an error in going online"
        })

    }







})


router.get("/nearby/customers",  async function (req: AuthRequest, res: Response) {

       const customerNearBySchemaObject={
       lng: Number(req.query.lng),
       lat: Number(req.query.lat)
    }

    const result = customerNearBySchema.safeParse(customerNearBySchemaObject);

    if (!result.success) {
        return res.status(400).json({
            success: false,
            error: z.prettifyError(result.error)
        })
    }


    const { lng, lat }= req.query

    try {
        const rides = await Ride.find({
             pickupLocation: {
                $near: {
                    $geometry: {
                        type: "Point",
                        coordinates: [Number(lng), Number(lat)]
                    },
                    $maxDistance: 600 // 2km
                }
            }
        })

        if (rides.length === 0) {


            return res.status(404).json({
                success: false,
                error: "Could not find any Rides "
            })



        }


        res.json({
            success:true,
            rides
        })

        

    } catch(error) {
        console.log(error)
        return res.status(400).json({
            success: false,
            error: "There was an error in finding rides"
        })

    }









})

export  default router
