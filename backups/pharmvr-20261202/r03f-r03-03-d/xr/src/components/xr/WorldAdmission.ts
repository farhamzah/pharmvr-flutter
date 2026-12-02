import {createContext} from 'react';
import type {SpatialAction} from '../scene-ui/SceneSpatialPanel';
/** Presentation only. The existing account/session gate supplies every decision and action. */
export const WorldAdmission=createContext<{allowed:boolean;title:string;text:string;actions:SpatialAction[]}>({allowed:true,title:'PharmVR',text:'',actions:[]});
