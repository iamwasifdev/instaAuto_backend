

import type{Server} from "socket.io"
import joinGrid from "./joinGrid.ts"
import updateLocation from "./updateLoction.ts"
import { DeletePing } from "./Ping.ts"
import type { ObjectId } from "../types.ts"

export type roomState={
    current:string|null,
    type:"driver"|"user"|null,
    id:ObjectId|null,
    prev:null|string
}


export default async function setupSocket(io:Server) {






    io.on("connection",(socket)=>{

    const roomState:roomState={
        current:null,
        prev:null,
        type:null,
        id:null


    }


        socket.on("join_grid",(data)=>{joinGrid(socket,data,roomState)})
        socket.on("update_location",(data)=>{updateLocation(socket,data,roomState)})
        socket.on("delete_ping",(data)=>{DeletePing(socket,data,roomState)})


          socket.on("disconnect",()=>{

        

        if(roomState.type==="driver"){

            io.to(roomState.current as  string).emit("driver_left",{
                driverId:roomState.id
            })

            console.log( roomState.current)

            io.to(roomState.prev as  string).emit("driver_left",{
                driverId:roomState.id
            })

        }

    })
        
      


    })
  

    
}