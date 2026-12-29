import { buildRoom } from "./room";
import * as T from "three";
import { Parts } from "./Parts";
import { makeExplorer } from "./explorer";
import { applyStudioFinish } from "./material-finish";

const ink = 0x303c51,
  blue = 0x526d9a,
  mist = 0xa7bbcc,
  ivory = 0xe8e4d8;
const persimmon = 0xc56855,
  brass = 0xd9b378,
  jade = 0x408c89,
  mint = 0x92d2c3;
const wood = 0xaaa297,
  paper = 0xf0eee5,
  slate = 0x60748a;
function bench(b: Parts) {
  // Clean matte worktop, graphite frame and one restrained cyan accent.
  b.box(ink, [0, -0.42, 0], [7.6, 0.32, 4.72], 0.12);
  b.box(wood, [0, -0.16, 0], [8, 0.29, 5], 0.11);
  b.box(0xccc6b9, [0, 0, 0], [8.01, 0.12, 5.01], 0.055);
  b.box(0x364558, [.20, .087, .39], [5.21, .058, 2.65], .055);
  b.box(0x79cdd1, [0, -.24, 2.37], [7.15, .035, .025], .012);

  // Slim adjustable task lamp, warm neutral rather than a dominant prop.
  const x=3.12,z=-1.21;
  b.drum(ink,[x,.17,z],.29,.1,.32);
  b.drum(slate,[x,.26,z],.07,.17);
  b.pipe(ink,[[x,.32,z],[x+.07,1.13,z],[x-.46,1.64,z]],.044);
  b.drum(slate,[x+.07,1.13,z],.09,.14,.09,[Math.PI/2,0,0]);
  b.drum(ink,[x-.5,1.56,z],.14,.29,.35,[0,0,-.46]);
  b.drum(ivory,[x-.565,1.43,z],.29,.025,.29,[0,0,-.46]);

  // One small ceramic mug set away from the keyboard and mouse.
  b.drum(ivory,[3.05,.33,.50],.215,.39,.18);
  b.drum(0x765945,[3.05,.54,.50],.185,.014);
  b.pipe(ivory,[[3.245,.43,.50],[3.36,.43,.50],[3.37,.27,.50],[3.235,.24,.50]],.035);
}

function workstation(b: Parts) {
  // Primary desktop display: an original, generic editor preview and timeline.
  const x=.45,z=-1.03,front=z+.119;
  b.box(ink,[x,.07,z],[1.12,.095,.61],.047);
  b.box(slate,[x,.38,z],[.17,.68,.13],.026);
  b.box(ink,[x,1.39,z],[3.47,2.0,.18],.065);
  b.box(0x192434,[x,1.39,z+.101],[3.27,1.79,.026],.023);
  b.box(0x526579,[x,2.205,front],[3.20,.10,.014]);
  // Quiet header dots, media bins, image preview and narrow inspector.
  for(let i=0;i<3;i++) b.bead([persimmon,brass,mint][i],[x-1.45+i*.115,2.205,front+.017],.031);
  b.box(0x2c3b4b,[x-1.15,1.69,front],[.70,.84,.015]);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    b.box([blue,jade,slate][(i+j)%3],[x-1.32+j*.32,1.97-i*.255,front+.011],[.25,.18,.015]);
  }
  b.box(0x253b56,[x+.15,1.69,front],[1.78,.92,.015]);
  b.box(0x6b8c9b,[x+.15,1.67,front+.014],[1.68,.78,.012]);
  b.box(0x394b65,[x-.34,1.54,front+.024],[.56,.25,.018],0,[0,0,.58]);
  b.box(0x526d83,[x+.41,1.53,front+.025],[.68,.27,.018],0,[0,0,-.35]);
  b.drum(ivory,[x+.55,1.88,front+.022],.11,.015,.11,[Math.PI/2,0,0]);
  b.box(0x2c3b4b,[x+1.27,1.69,front],[.38,.84,.015]);
  for(let i=0;i<5;i++)b.box(i===0?mint:mist,[x+1.27,1.99-i*.135,front+.014],[.27,.037,.013]);
  // Timeline tracks are compact shapes, not a real software brand or project.
  b.box(0x28374a,[x,.805,front],[3.17,.64,.014]);
  for(let row=0;row<3;row++){
    const y=1.011-row*.197;
    b.box(0x536577,[x-1.38,y,front+.013],[.24,.145,.014]);
    b.box(0x3d4d60,[x+.10,y,front+.012],[2.67,.145,.012]);
    for(const [pos,w,c] of [[-.85,.70,blue],[-.03,.88,jade],[.99,.65,slate]] as const)
      b.box(row===2?mist:c,[x+pos+(row===1?.08:0),y,front+.024],[w-.10*row,.115,.014]);
  }
  b.box(mint,[x+.15,.81,front+.039],[.018,.59,.018]);
  b.box(0x7bc5ce,[x, .43,z+.104],[2.85,.027,.03]);

  // Low-profile keyboard, compact mouse, thin screen stand.
  b.box(ink,[x,.052,.60],[2.58,.105,.87],.064);
  b.box(0x536478,[x,.116,.60],[2.47,.038,.77],.026);
  for(let row=0;row<4;row++)for(let col=0;col<12;col++){
    if(row===3&&col>=4&&col<=7)continue;
    b.box(row===0&&col===0?mint:0x344657,[x+(col-5.5)*.192,.151,.34+row*.17],[.16,.041,.142]);
  }
  b.box(0x344657,[x,.151,.85],[.72,.041,.142]);
  b.box(0x6ec4ca,[x,.061,1.039],[2.24,.025,.025]);
  b.box(ink,[2.10,.075,.60],[.45,.15,.68],.13);
  b.box(0x7fc4c9,[2.10,.155,.49],[.045,.035,.15]);

  // A closed notebook and pen give the workspace a personal touch.
  b.box(blue,[-2.48,.064,.67],[1.05,.128,.77],.035);
  b.box(paper,[-2.48,.084,.67],[.99,.042,.71]);
  b.box(blue,[-2.48,.143,.67],[1.05,.04,.77],.022);
  b.box(brass,[-2.12,.166,.66],[.045,.032,.55]);
}

function secondaryFrame(b:Parts){
  b.box(ink,[0,.06,-.99],[1.27,.11,.70],.048);
  b.box(slate,[0,.33,-1],[.18,.61,.13],.025);
  b.box(ink,[0,1.13,-1],[3.09,1.94,.16],.06);
  b.box(0x172638,[0,1.13,-.91],[2.86,1.68,.025],.015);
  b.bead(mist,[0,2.04,-.90],.022);
  for(let i=0;i<3;i++)b.bead([persimmon,brass,mint][i],[-1.26+i*.13,1.83,-.89],.042);
  b.box(slate,[0,1.69,-.89],[2.82,.016,.015]);
}

function circuit(b: Parts) {
  b.box(jade, [0, 1, -0.865], [0.82, 0.82, 0.065], 0.03);
  b.box(ink, [0, 1, -0.81], [0.59, 0.59, 0.056]);
  b.box(mint, [0, 1, -0.76], [0.33, 0.33, 0.05]);
  for (const s of [-1, 1])
    for (let i = -2; i <= 2; i++) {
      const y = 1 + i * 0.134,
        x = s * (0.68 + 0.11 * (i + 2));
      b.pipe(
        i === 0 ? brass : mint,
        [
          [s * 0.4, y, -0.845],
          [s * 0.58, y, -0.845],
          [s * 0.77, y + i * 0.098, -0.845],
          [x, y + i * 0.098, -0.845],
        ],
        0.017,
      );
      b.bead(brass, [x, y + i * 0.098, -0.845], 0.045);
      b.box(brass, [i * 0.14, 1 + s * 0.47, -0.845], [0.05, 0.12, 0.035]);
    }
}

function dashboard(b: Parts) {
  for (let i = 0; i < 4; i++) {
    b.box(slate, [0.6, 0.51 + 0.272 * i, -0.875], [1.34, 0.013, 0.014]);
    for (let j = 0; j < 3; j++)
      b.box(i === 3 ? mint : mist, [-1.13 + 0.38 * j, 0.6 + 0.26 * i, -0.875], [0.31, 0.068, 0.018]);
  }
}

function reportScreen(b:Parts){
  // A compact reporting pane; no oversized workflow infographic.
  b.box(slate,[-.71,1.14,-.874],[1.11,.85,.025],.025);
  for(let i=0;i<4;i++)b.box(i===0?mint:mist,[-.70,1.42-i*.18,-.849],[.82,.055,.018]);
  for(let i=0;i<4;i++){
    const h=[.24,.48,.36,.61][i];
    b.box(i===3?mint:jade,[.08+i*.29,.68+h/2,-.849],[.19,h,.019],.013);
  }
  b.box(slate,[.51,.65,-.862],[1.29,.047,.014]);
}

export function buildAtelier(scene: T.Scene) {
  const b = new Parts();
  // Soft stepped matte ramp plus a baked-look static contact mask.
  const ramp = new T.DataTexture(new Uint8Array([126, 154, 184, 214, 239, 255]), 6, 1, T.RedFormat);
  ramp.minFilter = ramp.magFilter = T.LinearFilter;
  ramp.generateMipmaps = false;
  ramp.needsUpdate = true;
  const material = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
  const disposeFinish=applyStudioFinish(material);
  const room = buildRoom(scene, material);
  bench(b);
  b.finish(scene, material);
  const desk = new T.Group();
  desk.position.y = 0.12;
  scene.add(desk);
  const explorer = makeExplorer(scene, material);
  workstation(b);
  b.finish(desk,material);
  secondaryFrame(b);
  const secondary=b.finish(desk,material,[-2.47,.025,-.20],.13);
  secondary.scale.setScalar(.62);
  circuit(b);
  const pcb=b.finish(secondary,material);
  dashboard(b);
  const chart=b.finish(secondary,material);
  const bars=[.35,.68,.46,.82,1.02].map((h,i)=>{
    b.box(i===4?brass:jade,[0,h/2,0],[.19,h,.024]);
    return b.finish(chart,material,[.088+i*.248,.51,-.836]);
  });
  reportScreen(b);
  const report=b.finish(secondary,material);
  const step=T.MathUtils.smoothstep;
  function reveal(object:T.Object3D,amount:number){
    object.visible=amount>.001;object.scale.y=Math.max(.001,amount);
  }
  return{
    explorer,
    update(t:number){
      room.update(t);
      pcb.visible=t<.235;
      chart.visible=t>=.235&&t<.755;
      report.visible=t>=.755;
      bars.forEach((bar,i)=>reveal(bar,step(t,.235+i*.031,.352+i*.031)*(1-step(t,.585,.752))));
    },
    dispose() {
      scene.traverse((obj) => {
        if (obj instanceof T.Mesh) obj.geometry.dispose();
      });
      room.dispose();
      explorer.dispose();
      disposeFinish();
      material.dispose();
      ramp.dispose();
    },
  };
}
