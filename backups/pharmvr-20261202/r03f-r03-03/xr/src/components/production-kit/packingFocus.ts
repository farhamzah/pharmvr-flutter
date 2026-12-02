export type PackingView='overview'|'infeed'|'process'|'outfeed';
export type PackingAction='power'|'guard'|'load'|'start'|'stop';
export type PackingLessonVisual={stage:string;progress:number;stageLabel:string;speed:number;primary:number;secondary:number;supply:boolean;input?:'blister'|'strip';finding?:boolean;emptyPocket?:boolean;badCode?:boolean};
export type PackingControls={
 lesson?:PackingLessonVisual;
 powered:boolean;guardClosed:boolean;loaded:boolean;running:boolean;
 allows:(action:PackingAction)=>boolean;
 command:(action:PackingAction)=>void;
};

export const blisterFocus:Record<PackingView,{label:string;note:string;center:number;width:number}>={
 overview:{label:'Seluruh lini',note:'Film → pembentukan → pengisian → segel → potong',center:.72,width:10.4},
 infeed:{label:'Film dan pembentukan',note:'Rol menarik film dan cetakan membentuk kantong blister',center:-2.42,width:4.1},
 process:{label:'Isi dan segel',note:'Tablet masuk ke kantong, lalu foil menutupnya',center:1.09,width:4.55},
 outfeed:{label:'Kode dan potong',note:'Strip dikodekan, dipotong, lalu keluar melalui konveyor',center:4.62,width:3.9},
};
export const cartonerFocus:typeof blisterFocus={
 overview:{label:'Seluruh lini',note:'Blister dan leaflet → karton → kode → penimbangan → keluaran',center:.05,width:11.35},
 infeed:{label:'Blister dan leaflet',note:'Blister masuk, sensor memeriksa, dan leaflet disiapkan',center:-4.05,width:3.82},
 process:{label:'Buka dan isi karton',note:'Karton dibuka, lalu blister dan leaflet didorong ke dalam',center:-.66,width:4.05},
 outfeed:{label:'Kode dan keluaran',note:'Karton ditutup, dikodekan, ditimbang, lalu diteruskan ke keluaran',center:3.59,width:4.76},
};
export const packagingFocus={blister:blisterFocus,cartoning:cartonerFocus};

export const packingViews=['overview','infeed','process','outfeed'] as const;

