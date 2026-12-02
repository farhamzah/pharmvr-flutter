import React from 'react';
import {Text,useTexture} from '@react-three/drei';

/** Refinements fitted to the original 20 x 16 x 5 m lobby envelope. */
export function LobbyArchitecturalDetails(){
 const logo=useTexture('/assets/logo.png');
 return <group name="Lobby.ArchitecturalRefinement">
   <mesh position={[0,2.55,-7.88]}><boxGeometry args={[5.35,4.5,.08]}/><meshStandardMaterial color="#1e555c" roughness={.74}/></mesh>
   {[-8,-5.4,5.4,8].map(x=><group key={x} position={[x,2.55,-7.85]}>
     <mesh><boxGeometry args={[.14,4.75,.17]}/><meshStandardMaterial color="#b7c7c5" metalness={.35} roughness={.5}/></mesh>
     <mesh position={[.09,0,.06]}><boxGeometry args={[.025,4.4,.03]}/><meshBasicMaterial color="#fff0d2"/></mesh>
   </group>)}
   {[-9,-7,-3,3,7,9].map(x=><mesh key={x} position={[x,3.15,-7.935]}><boxGeometry args={[.014,3.5,.02]}/><meshStandardMaterial color="#aebeba" roughness={.9}/></mesh>)}
   <mesh position={[0,4.03,-7.76]}><planeGeometry args={[.67,.67]}/><meshBasicMaterial map={logo} toneMapped={false}/></mesh>
   <Text position={[0,3.47,-7.77]} fontSize={.22} color="#f4f5ec" letterSpacing={.14}>PharmVR</Text>
   <Text position={[0,3.13,-7.77]} fontSize={.067} color="#c2d5cb" letterSpacing={.12}>PHARMACEUTICAL LEARNING CENTRE</Text>
   {[-1,1].map(side=><group key={side} position={[side*9.86,3.55,.3]} rotation={[0,-side*Math.PI/2,0]}>
      <mesh><boxGeometry args={[9.2,.65,.06]}/><meshStandardMaterial color="#e2e7df" roughness={.85}/></mesh>
      <Text position={[-4,.04,.04]} anchorX="left" fontSize={.17} color="#24555c">{side<0?'01   JELAJAHI FASILITAS':'02   KENALI STANDAR'}</Text>
      <Text position={[-4,-.2,.04]} anchorX="left" fontSize={.055} color="#486968">{side<0?'Peta ruang · alur belajar · status akses':'CPOB / GMP · orientasi proses'}</Text>
   </group>)}
   {[-5,5].map(x=><group key={x} position={[x,4.68,0]}>
     <mesh><boxGeometry args={[3.2,.18,11.5]}/><meshStandardMaterial color="#e5e9e0" roughness={.9}/></mesh>
     {[-1.2,1.2].map(dx=><mesh key={dx} position={[dx,-.098,0]}><boxGeometry args={[.075,.025,10.8]}/><meshBasicMaterial color="#fff8e3"/></mesh>)}
   </group>)}
 </group>;
}
