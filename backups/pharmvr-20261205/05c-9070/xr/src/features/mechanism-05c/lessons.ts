import {blendCapsuleLessons} from './blendCapsuleLessons';
import {coatParticleLessons} from './coatParticleLessons';
import {createBlendCapsule} from './BlendCapsule';
import {createCoatParticle} from './CoatParticle';
import type {Lesson,Motion,StationId} from './types';

export const processLessons:Record<StationId,Lesson>={...blendCapsuleLessons,...coatParticleLessons};
export function buildIllustration(station:StationId):Motion{
  switch(station){
    case 'film':case 'sugar':case 'wurster':case 'spray':return createCoatParticle(station);
    default:return createBlendCapsule(station);
  }
}
