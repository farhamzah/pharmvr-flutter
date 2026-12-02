/** Atrium furniture footprints include 0.28 m capsule margin; no room scale change. */
export type LobbyPoint={x:number;z:number};
export const LOBBY_OBSTACLES=[
 {id:'reception',minX:-2.96,maxX:2.96,minZ:-7.65,maxZ:-5.55},
 {id:'factory-table',minX:-3.12,maxX:3.12,minZ:-2.23,maxZ:1.45},
 {id:'vira-plinth',minX:2.82,maxX:6.18,minZ:-4.53,maxZ:-1.87},
 {id:'lounge-left',minX:-8.9,maxX:-6.05,minZ:2.05,maxZ:5.35},
 {id:'resource-console',minX:8.98,maxX:10.4,minZ:-1.8,maxZ:1.8},
];
export function lobbyWalkable(x:number,z:number){return Number.isFinite(x)&&Number.isFinite(z)&&x>=-9.25&&x<=9.25&&z>=-7.3&&z<=7.1&&!LOBBY_OBSTACLES.some(o=>x>o.minX&&x<o.maxX&&z>o.minZ&&z<o.maxZ);}
export function moveInLobby(from:LobbyPoint,to:LobbyPoint):LobbyPoint{
 if(!lobbyWalkable(from.x,from.z)||!Number.isFinite(to.x)||!Number.isFinite(to.z))return from;
 const dx=to.x-from.x,dz=to.z-from.z,n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.06));let{x,z}=from;
 for(let i=0;i<n;i++){if(lobbyWalkable(x+dx/n,z))x+=dx/n;if(lobbyWalkable(x,z+dz/n))z+=dz/n;}return{x,z};
}
