// Named RPC entrypoint: never reachable through the Worker's public HTTP route.
// The admin connector gets only this service binding, never provider secrets.
import {WorkerEntrypoint} from 'cloudflare:workers';
import worker,{mcpBridge} from './worker.mjs';
export default worker;
export class PVLabPrivateImages extends WorkerEntrypoint {
  async invoke(subject,operation,args){return mcpBridge(subject,operation,args,this.env,this.ctx);}
}
