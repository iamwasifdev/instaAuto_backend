import type { NextFunction, Request, Response } from "express";
import type { AuthRequest } from "./protects.ts";


export function adminOnly(req:AuthRequest,res:Response,next:NextFunction){

    if(req.user &&req.user?.role=='admin'){
        next()
    }
    else{
        return res.status(403).json({
          success: false,
          error: `Admin access required`
        });
    }


}


export function driverOnly(req:AuthRequest,res:Response,next:NextFunction){
    console.log(req.user?.role)

    if(req.user &&req.user?.role=='driver'){
        next()
    }
    else{
        return res.status(403).json({
          success: false,
          error: `driver access required`
        });
    }


}

export function userOnly(req:AuthRequest,res:Response,next:NextFunction){

    if(req.user &&req.user?.role=='user'){
        next()
    }
    else{
        return res.status(403).json({
          success: false,
          error: `user access required`
        });
    }


}