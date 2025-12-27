
import mongoose from "mongoose";



export interface Iadmin {
    username: string,
    password: string,
    phoneNumber:string,
    countryCode:string;
    stopsMade: number,
    routesMade: number,
    routes: mongoose.Types.ObjectId[],
    stops: mongoose.Types.ObjectId[],
}

const AdminSchema = new mongoose.Schema({
    username: { type: String, required: true },
    password: { type: String, required: true },
    phoneNumber:{type:String,require:true},
    countryCode:{type:String,require:true},
    stopsMade: { type: Number, default: 0, required:false},
    routesMade:{ type: Number, default: 0, required:false},
    routes:{type:[mongoose.Types.ObjectId],required:false},
    stops:{type:[mongoose.Types.ObjectId],required:false},
})


export default mongoose.model<Iadmin>("Admin",AdminSchema)