import type { RaidResult } from '../game/game';
import { rescuedIds } from '../game/rescue';

type Copy = readonly [zh: string, en: string];
type Scene = { bit: number; title: Copy; lines: readonly Copy[] };

// Keeps the postcards out of the save, score and cloud-account schemas.
export const STORY_KEY = 'duckops3d.postcards.v1';
export const MOMENTS = {
  dispatch: {
    bit: 1, title: ['给明天的小黄', 'For Tomorrow’s Sunny'],
    lines: [
      ['信封上没有地址。封口那颗星，跟小黄帽子上的一模一样。', 'No address. Just a wax star that matched the one on Sunny’s cap.'],
      ['小黄拆开一看，是自己出发前写的：「要是我没敢走……」', 'Sunny knew that handwriting. “In case I chickened out before I left…”'],
      ['他把后半句划掉，添了一行：「走了。还走回来了。」', 'He crossed it out and wrote, “I went. And I made it back.”'],
    ],
  },
  cocoa: {
    bit: 2, title: ['第二只杯子', 'The Second Mug'],
    lines: [
      ['营地那只大杯子，今天终于有了伴。', 'Tonight, the big mug at camp finally had company.'],
      ['「怎么知道我爱喝热可可？」\n「不知道。我冲了两杯，打算都喝掉。」', '“How did you know I like cocoa?”\n“I didn’t. I was going to drink both.”'],
      ['第二天，架子上又多了一只杯子。谁也没问是给谁的。', 'A third mug appeared on the shelf the next morning. Nobody asked who it was for.'],
    ],
  },
  return: {
    bit: 4, title: ['小翼的回信', 'A Reply from Wing'],
    lines: [
      ['从群岛回来，小翼把红围巾晾在窗边，坐下来写回信。', 'Back from the islands, Wing hung the red scarf up to dry and sat down to write.'],
      ['「亲爱的守灯人，我已经到家。请把灯关了，早点睡。」', '“Dear Keeper, I’m home. Switch off the light and get some sleep.”'],
      ['信折成纸船，漂向海面。海那头，灯塔眨了一下眼。', 'The letter sailed out as a paper boat. Across the water, the lighthouse winked.'],
    ],
  },
  letters: {
    bit: 8, title: ['鸭王的最后一道命令', 'The Last Royal Decree'],
    lines: [
      ['王宫静下来后，鹅毛笔底下露出一沓没发出去的信。', 'When the palace fell quiet, a pile of unsent letters turned up beneath the quill.'],
      ['第一封写着：「朕命令你立刻回来吃晚饭。」\n「命令」两个字，被划掉了七次。', '“We command you to come home for supper.”\nThe word “command” had been crossed out seven times.'],
      ['最后一封只有一行：「汤还热着。」\n小黄把它放进了邮袋。', 'The last one read, “The soup’s still warm.”\nSunny tucked it into the mailbag.'],
    ],
  },
  forge: {
    bit: 16, title: ['熄灯之后', 'After the Last Bell'],
    lines: [
      ['炉心监工倒下后，赤炉工厂第一次准点拉响了下班铃。', 'For the first time anyone could remember, the foundry bell rang on time.'],
      ['我们在检修台上找到一张纸：今天先回家。剩下的明天再补。', 'On the workbench lay a note: Go home tonight. Mend the rest tomorrow.'],
      ['回营地的路上，大家才发现，掌心的棉布已经不烫了。', 'On the way to camp, we noticed the heat had finally left our felt paws.'],
    ],
  },
  winter: {
    bit: 32, title: ['两盏灯，一条路', 'Two Lights, One Way Home'],
    lines: [
      ['霜锋哨站里，霜锋元帅和铁卫都已倒下，塔顶却还亮着两盏灯。', 'Both commanders had fallen at Frostedge, but two lamps still burned at the tower.'],
      ['把它们留着吧。也许下一只鸭只看得见其中一盏。', 'Leave them both. The next duck through the snow might only see one.'],
      ['撤出哨站时，雪正往靴子里灌。可这次，回去的路很好找。', 'Snow filled our boots on the way out. For once, the way home was easy to find.'],
    ],
  },
  heroic: {
    bit: 64, title: ['留一枚给大家', 'A Patch for Everyone'],
    lines: [
      ['第一次从英雄难度撤出来，营地只准备了一枚奖章。', 'After our first Heroic extraction, camp had one medal ready.'],
      ['叽叽问：能把它缝在门帘上吗？这样每只回来的鸭都能碰一下。', '“Can we sew it to the door flap?” Peep asked. “Then every duck who makes it back can touch it.”'],
      ['后来门帘换过三次。那枚奖章一直没换。', 'They replaced the flap three times. The medal stayed.'],
    ],
  },
} as const satisfies Record<string, Scene>;

export type Moment = keyof typeof MOMENTS;
type Result = Pick<RaidResult, 'mode' | 'training' | 'mapId' | 'outcome' | 'rescuedCharacter' | 'killsBy' | 'difficulty'>;

// At most one scene for a result. A rescue is an extraction receipt, never a
// squad member, an historical unlock, a pick-up animation, or a failed raid.
export function pickMoment(r: Result, seen: number): Moment | undefined {
  if (r.mode !== 'raid' || r.outcome !== 'extract') return;
  const missing = (id: Moment) => (seen & MOMENTS[id].bit) === 0;
  if (r.training) return missing('dispatch') ? 'dispatch' : undefined;
  const rescued = rescuedIds(r.rescuedCharacter);
  if (r.mapId === 'skerries' && rescued.includes('pilot') && missing('return')) return 'return';
  if (r.mapId === 'mausoleum' && r.killsBy.duckKing > 0 && missing('letters')) return 'letters';
  if (rescued.some(id => id !== 'pilot') && missing('cocoa')) return 'cocoa';
  if (r.mapId === 'outpost' && r.killsBy.frostMarshal > 0 && r.killsBy.ironGuard > 0 && missing('winter')) return 'winter';
  if (r.mapId === 'foundry' && r.killsBy.foundryBoss > 0 && missing('forge')) return 'forge';
  if (r.difficulty === 'hero' && missing('heroic')) return 'heroic';
  if (missing('dispatch')) return 'dispatch';
}

const allBits = Object.values(MOMENTS).reduce((mask, moment) => mask | moment.bit, 0);
let memory = 0;
export function readMoments(): number {
  try {
    const raw = Number(localStorage.getItem(STORY_KEY));
    if (Number.isInteger(raw) && raw >= 0 && raw <= allBits) return raw | memory;
  } catch { /* private browsing */ }
  return memory;
}
export function markMoment(id: Moment) {
  memory = readMoments() | MOMENTS[id].bit;
  try { localStorage.setItem(STORY_KEY, String(memory)); } catch { /* session only */ }
}
