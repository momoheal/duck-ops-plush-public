type ValveLink={id:string;still:number;counterHold?:number;age:number;duration:number;buttons:readonly unknown[]};

// Only the actual existing Backblast hold can pressurize the model's accessory.
export function foundryValveTravel(link:ValveLink|undefined,quiet:boolean):number {
  if (quiet||link?.id!=='foundryBoss'||!link.buttons.length||!(link.age<link.duration)) return 0;
  const hold=link.counterHold;
  if (!(hold!==undefined&&hold>0&&link.still>0&&link.still<hold)) return 0;
  const x=link.still/hold;
  return x*x*(3-2*x);
}
