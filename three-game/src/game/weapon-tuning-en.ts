import type { TuneType } from './warehouse';

export const EN_TUNES: Record<TuneType, [string, string]> = {
  damage: ['Power load', 'Direct damage +12%'],
  mag: ['Extended magazine', 'Capacity +35% · reload time +10%'],
  quick: ['Fast-feed magazine', 'Reload time −30% · standard capacity'],
  trigger: ['Light trigger', 'Fire rate +30%'],
  rapid: ['Rapid cycle', 'Fire rate +20%'],
  stable: ['Steady action', 'Recoil −35% · screen shake −20%'],
  drum: ['Drum magazine', 'Capacity +85% · reload time +25% · 3.5% jam chance per shot'],
  pierce: ['Piercing load', 'Penetration +2'],
  overload: ['Overdrive', 'Fire rate +40% · 8% jam chance per shot'],
  choke: ['Tight spread', 'Spread −45%'],
  auto: ['Auto action', 'Fire rate ×1.8 · damage −25% · spread +15%'],
  scope: ['Tactical optic', 'Spread −40% · range +15%'],
  match: ['Match barrel', 'Spread −20% · range +12%'],
  bolt: ['Quick bolt', 'Fire rate +35% · reload time −20%'],
  belt: ['Belt box', 'Capacity +75% · reload time +18% · no added jam chance'],
  blast: ['High blast', 'Blast damage +18% · blast radius +12%'],
  heavy: ['Heavy load', 'Bypass 30% of armor · vehicle direct damage +15%'],
  cluster: ['Cluster load', 'Blast radius +45% · blast and direct damage −15%'],
};
