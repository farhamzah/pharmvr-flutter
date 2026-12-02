import {type ComponentProps} from 'react';
import {Text as DreiText} from '@react-three/drei';

/** The pinned local Inter subset lacks arrow/check glyphs. Keep labels local and legible. */
export function WarehouseText({children,...props}:ComponentProps<typeof DreiText>){
 const content=typeof children==='string'?children.replace(/→/g,' / ').replace(/✓/g,'OK'):children;
 return <DreiText {...props}>{content}</DreiText>;
}
