import type { Socket } from "socket.io";

import type {roomState} from "./setupsocket.ts"
import type { PingPayload } from "../types.ts";
import type mongoose from "mongoose";

export type deletePingPayload={
    userId:mongoose.Types.ObjectId
}

// export function createNewPing(socket:Socket,data:PingPayload,roomState:roomState){


//     socket.to(roomState.current!).emit("new_ping",data)


// }
// Only for reference

export function DeletePing(socket:Socket,data:deletePingPayload,roomState:roomState){
    socket.to(roomState.current!).emit("remove_ping",data)
}
