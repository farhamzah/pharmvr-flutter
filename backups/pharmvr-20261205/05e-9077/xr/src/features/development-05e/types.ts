import type {ReactNode} from 'react';
import type {Lesson,Motion,Reading,RecordedMaterial} from '../mechanism-05c/types';

export type DevelopmentData={source:string;rows:readonly Reading[];figure?:ReactNode};
export type DevelopmentUnit={
  lesson:Lesson;
  workflow:boolean;
  variants?:readonly string[];
  motion:(variant:number,entry:string)=>Motion;
  data:(variant:number,entry:string)=>DevelopmentData;
};
export type DevelopmentRecord=RecordedMaterial & {figure?:ReactNode};
