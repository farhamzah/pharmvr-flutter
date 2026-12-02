export const pressTrainingRange=[1,9,1] as const;

export const pressExamples=[
  {id:'normal',label:'Keluaran normal',observation:'Ikuti tablet saat punch bawah naik dan bilah mengarahkannya keluar.'},
  {id:'capping',label:'Capping',observation:'Lapisan atas tablet terpisah. Catat penampakan, kondisi granul, dan setelan sebelum meninjau penyebab.'},
  {id:'sticking',label:'Sticking',observation:'Sebagian material menempel pada muka punch. Hentikan mesin sebelum memeriksa penempelan dan catat kondisi permukaan.'},
] as const;

export type PressDemonstration=typeof pressExamples[number]['id'];
