import type { ItemDef } from './data';

export const PARK_TICKET = {
  stub: {id:'park_lost_ticket',name:'走失的乐园票根',icon:'🎟️',rarity:0,value:0,kind:'loot'},
  prize: {id:'park_souvenir',name:'云轨毛毡纪念章',icon:'🎠',rarity:2,value:14000,kind:'loot'},
} as const satisfies Record<string,ItemDef>;
