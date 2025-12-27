import type { Socket } from "socket.io";
import ngeohash from "ngeohash"
import type { updateLocationType } from "../types.ts";
import type {roomState} from "./setupsocket.ts"
import { success } from "zod";

export default function updateLocation(socket:Socket,data:updateLocationType,roomState:roomState){

    //newPing and deelete ping willl be made in the expreess route

    const newRoom = ngeohash.encode(data.lat, data.lng, 6);
    if(!roomState.current){
        roomState.current=newRoom
    }

    roomState.type="driver"
    roomState.id=data.driverId

    if(newRoom!=roomState.current){

        roomState.prev=roomState.current
        socket.leave(roomState.current!)
        socket.join(newRoom)
        roomState.current=newRoom
        

        socket.to(roomState.current).emit("driver_moved",data)

    }else{

        socket.to(roomState.current).emit("driver_moved",data)

    }

    socket.emit("updated_location",{
        success:"true"
    })

    


}