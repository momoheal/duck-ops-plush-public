// Ironhead's original head/wing motions are owned by heroDuck. These are
// body-local felt costume pieces drawn through its existing instance batches.
type Piece = 'heroFur' | 'smooth' | 'drum' | 'horizontalDrum' | 'plushPanel';
type Stamp = (piece: Piece, x: number, y: number, z: number, w: number, h: number, d: number,
  color: string, yaw?: number, tilt?: number) => void;

const olive='#617e48', crown='#718955', seam='#455d37', welt='#394b32';
const cloth='#788669', padding='#98a386', clothEdge='#4d5944', thread='#ead09b';
const brass='#d0aa70', smoke='#374444', glass='#589aad', glint='#b8e2d6';

export function drawIronheadCoat(p: Stamp, body: string, gear: string) {
  p('heroFur',-.17,0,.69,1.49,1.10,1.57,body);
  p('smooth',-.05,0,.762,1.57,1.20,1.66,cloth);
  p('smooth',.14,0,1.20,.95,.44,1.06,clothEdge);
  p('smooth',.19,0,1.26,.87,.275,1.01,padding);

  // Two stuffed chest panels pressed together at a folded center placket.
  for (const s of [-1,1]) {
    p('smooth',.535,s*.277,.825,.46,.85,.61,clothEdge);
    p('smooth',.602,s*.274,.849,.46,.76,.532,padding);
    p('plushPanel',.805,s*.28,.708,.135,.303,.442,cloth);
    p('smooth',.864,s*.273,.813,.059,.109,.463,'#a5af8b');
    for (const d of [.182,.288,.394]) p('smooth',.883,s*d,.808,.032,.028,.052,thread);
  }
  p('smooth',.758,0,.85,.16,.74,.125,clothEdge);
  p('smooth',.839,0,.925,.091,.126,.18,brass);

  // Round stacked shoulder pads leave the animated wings' sweep clear.
  for (const s of [-1,1]) {
    p('smooth',-.095,s*.834,1.207,.94,.483,.607,clothEdge,s*.21);
    p('smooth',-.092,s*.869,1.282,.899,.459,.597,cloth,s*.21);
    p('smooth',-.061,s*.875,1.396,.76,.275,.522,padding,s*.23);
    for (const x of [-.285,-.103,.08,.247]) {
      const y=.997-(x+.055)*.20;
      p('smooth',x,s*y,1.491-(x+.054)**2*.41,.104,.032,.047,thread,s*.24);
    }
  }

  p('smooth',-.744,0,1.025,.643,.982,1.278,clothEdge);
  p('smooth',-.807,0,1.043,.612,.881,1.205,gear);
  p('smooth',-.893,0,1.369,.55,.318,1.123,cloth);
  for (const s of [-1,1]) {
    p('plushPanel',-1.076,s*.300,1.069,.105,.617,.129,clothEdge);
    p('smooth',-1.134,s*.299,1.146,.059,.16,.190,brass);
  }
  p('plushPanel',-1.093,0,.891,.092,.29,.40,clothEdge);
  p('smooth',-1.141,0,.892,.046,.093,.232,padding);
}

export function drawIronheadHelmet(p: Stamp, z: number) {
  // Padded dome extends behind the brow, above the eyelids.
  p('smooth',-.106,0,z+.486,1.67,.908,1.735,olive);
  p('smooth',-.161,0,z+.566,1.53,.864,1.643,crown);
  p('smooth',-.131,0,z+.594,1.557,.856,.594,olive);
  p('smooth',-.119,0,z+.279,1.80,.236,1.806,welt);
  p('smooth',-.104,0,z+.325,1.81,.183,1.84,crown);
  p('smooth',.510,0,z+.265,.906,.150,1.508,welt,0,-.067);
  p('smooth',.500,0,z+.31,.915,.144,1.465,olive,0,-.066);

  // Raised tape on the two crown seams with embroidery that follows the dome.
  for (const s of [-1,1]) {
    p('smooth',-.247,s*.365,z+.777,1.234,.305,.107,seam,0,.044);
    for (let i=0;i<6;i++) {
      const x=-.719+i*.208, nx=(x+.159)/.79;
      const h=.565+.441*Math.sqrt(Math.max(0,1-nx**2-(.365/.831)**2));
      p('smooth',x,s*.367,z+h,.109,.040,.051,thread,0,-nx*.31);
    }
    // Thick felt tab and embroidered button on each side of the helmet.
    p('smooth',-.112,s*.841,z+.172,.606,.518,.172,welt,0,.13);
    p('smooth',-.09,s*.892,z+.203,.510,.441,.145,olive,0,.13);
    p('smooth',-.114,s*.975,z+.305,.269,.268,.073,brass,0,.12);
    p('smooth',-.114,s*1.01,z+.305,.143,.038,.011,welt);
    p('smooth',-.114,s*1.01,z+.305,.041,.128,.011,welt);
    // Padded straps sit between the brim and goggle housing.
    p('smooth',-.150,s*.770,z+.531,1.069,.142,.116,welt,-s*.175);
    p('smooth',.493,s*.393,z+.659,.487,.396,.466,smoke,0,-.30);
    p('smooth',.611,s*.393,z+.693,.341,.347,.396,brass,0,-.30);
    p('smooth',.690,s*.393,z+.714,.218,.275,.307,glass,0,-.30);
    p('smooth',.787,s*.386+.056,z+.784,.034,.079,.098,glint,0,-.32);
  }
  p('smooth',.580,0,z+.626,.208,.126,.413,smoke,0,-.18);
}

