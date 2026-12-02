export type GalleryPreviewMode='free'|'scenario';
export type GalleryAdminPreview={room:'gallery'|'training'|'lab-gallery'|'premises'|'pw-generator';mode:GalleryPreviewMode};
export function readGalleryAdminPreview(path:string,search:string):GalleryAdminPreview|null|undefined{
 if(path!=='/learning-gallery')return undefined;
 const query=new URLSearchParams(search),rooms=query.getAll('room'),modes=query.getAll('mode');
 if(!modes.length)return undefined;
 if(rooms.length!==1||modes.length!==1)return null;
 const [room]=rooms,[mode]=modes;
 if((room==='gallery'||room==='lab-gallery'||room==='premises'||room==='pw-generator')&&mode==='free')return {room,mode};
 if(room==='training'&&(mode==='free'||mode==='scenario'))return {room,mode};
 return null;
}

export type FactoryAdminPreview={room:'engineering'|'rnd'|'ppic'|'purchasing'|'warehouse'|'qc'|'qa';mode:GalleryPreviewMode};
export function readFactoryAdminPreview(path:string,search:string):FactoryAdminPreview|null|undefined{
 if(path!=='/lobby/factory')return undefined;
 const query=new URLSearchParams(search),rooms=query.getAll('room'),modes=query.getAll('mode');
 if(!modes.length)return rooms.some(room=>room==='qc'||room==='qa')?null:undefined;
 if(rooms.length!==1||modes.length!==1)return null;
 const [room]=rooms,[mode]=modes;
 if((room==='ppic'||room==='purchasing')&&mode==='scenario')return {room,mode};
 return (room==='engineering'||room==='rnd'||room==='warehouse'||room==='qc'||room==='qa')&&(mode==='free'||mode==='scenario')?{room,mode}:null;
}
