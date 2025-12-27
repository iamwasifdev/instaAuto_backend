
import type { Socket } from "socket.io";
import type{  joinGrid }from "../types.ts"
import ngeohash from "ngeohash"
import type{ roomState } from "./setupsocket.ts";

export default function joinGrid(socket:Socket,data:joinGrid,roomState:roomState){


      const newRoom = ngeohash.encode(data.lat, data.lng, 6);
      roomState.current=newRoom

      socket.join(roomState.current)
      

      socket.emit("joined-room",{
            success:true,
      })

      roomState.type=data.type
      roomState.id=data.id



}