/**
 * 首页 15 秒开场与首屏常驻动态图形引擎（Kinetic Monolith）：
 * 融合 WebGL2 3D 距离场黑曜石金属着色器、Canvas2D 参数化可变几何字体、品牌与产品真实矢量标志，以及 Web Audio 程序化合成配乐。
 *
 * 生命周期与无缝首屏约定：
 * 1. 会话首次进入首页（或点击 HUD「重播片头」）时完整演绎 15 秒五幕短片；
 * 2. 第五幕不落遮幅、不关画布，收束后直接定格为首页第一屏（Shot 01）：2D 排版层仅烘焙上传一次纹理，背景 3D 黑曜石双环保持轻量化实时悬浮旋转；
 * 3. 当用户向下滚动离开第一屏（> 0.75 屏高）或切出标签页时立即暂停 rAF 帧循环，浏览后续章节期间 GPU 占用为零，滚回顶部时无缝恢复。
 */
import type { Lang } from '@/i18n';

/** 各幕固定时长配置（秒），新增产品时直接调整数字 */
export interface OpeningDurations {
  act1: number;
  perProduct: number;
  slatePortal: number;
  act3: number;
  act4: number;
  act5: number;
}

/** 从站点产品数据派生的单个片头产品描述 */
export interface OpeningProductItem {
  slug: string;
  codename: string;
  accent: string;
  linesStyle: 'hand' | 'fine';
  sdfShape: number;
  name: string;
  status: string;
  logline: string;
  stillFlash?: string;
  mark?: {
    paths: string[];
    wipe: [number, number, number, number];
    wipeAxis: 'x' | 'y';
  };
}

/** 服务端构建时从站点单一数据源注入给片头引擎的完整载荷 */
export interface OpeningPayload {
  lang: Lang;
  durations: OpeningDurations;
  reservedCount: number;
  faviconPath: string;
  sigStrokes: string[];
  hobbyPaths: string[];
  hobbies: string[];
  products: OpeningProductItem[];
  ui: {
    soundOn: string;
    soundOff: string;
    skipBtn: string;
  };
}

/** 计算后的五幕时间线节点 */
interface Timeline {
  nProd: number;
  perProdDur: number;
  slatePortalDur: number;
  t1: number;
  t2: number;
  t3: number;
  t4: number;
  total: number;
  totalFrames: number;
}

/** 传给 WebGL2 片段着色器的帧级状态 */
interface ShaderState {
  sceneMode: number;
  glyphIndex: number;
  morph: number;
  impact: number;
  bgOpacity: number;
  camZoom: number;
  rimColor: [number, number, number];
}

/** 横版宽银幕母版（16:9）与竖版移动海报母版（9:16+）基准分辨率 */
const LAND_W = 1920;
const LAND_H = 1080;
const PORT_BASE_W = 1080;
const PORT_MIN_H = 1800;
const FPS = 60;

/** 核心色彩常量 */
const COL = {
  obsidian: '#070709',
  chalk: '#F5F2EA',
  paper: '#ECE8E1',
  chalkDim: 'rgba(236, 232, 225, 0.48)',
  coral: '#F0674C',
  glacier: '#B9D9F0',
  volt: '#DDFC38',
} as const;

/** 片头五幕双语文案字典 */
const COPY = {
  en: {
    hudStudio: 'YADO.RUN // A YADO PRODUCTION',
    hudFooterLeft: 'INDIE DEVELOPER · THE YADO SERIES',
    productionCredit: 'A YADO PRODUCTION',
    scenes: {
      s1: 'PROLOGUE · SIGNATURE',
      s2Flash: (idx: number, code: string) => `THE YADO SERIES [0${idx + 1} // ${code}]`,
      s2Slate: 'THE YADO SLATE // PORTAL',
      s3Matrix: 'KINETIC ARCHITECTURE',
      s3Wave: 'SLIT-SCAN DISPLACEMENT',
      s4Persona: 'IDENTITY // INDIE DEVELOPER',
      s4Manifesto: 'MANIFESTO // RESTRAINT',
      s4Totem: (step: number, total: number) => `SERIES TOTEMS [0${step + 1}/0${total}]`,
      s4Converge: 'CONVERGENCE',
      s5Premiere: 'A YADO PRODUCTION // YADO.RUN',
    },
    personaBeats: [
      { role: 'IDENTITY // WHO', sub: "I'M YADO · INDIE DEVELOPER" },
      { role: 'FOCUS // CRAFT', sub: 'INDEPENDENT DEVELOPMENT' },
      { role: 'MAKING // SERIES', sub: 'THE YADO SERIES OF APPS' },
      { role: 'ETHOS // APPROACH', sub: 'SOLVED WITH RESTRAINT' },
    ],
    slateMore: (n: number) => `+0${n} MORE ${n === 1 ? 'TITLE' : 'TITLES'} IN PRODUCTION`,
    slateSlot: (idx: number) => `0${idx} // TBA`,
    slateTotemTag: (idx: number, n: number) => `0${idx} // +0${n} IN PRODUCTION`,
    slateTotemCenter: (n: number) => `+0${n} TITLES`,
    slateTotemSub: 'THE SLATE OPENS SOON',
    waveBadge: (y: number) => `KINETIC FIELD // THE YADO SERIES · Y:${y}PX`,
    flood1: "I'M YADO  ·  INDIE DEVELOPER",
    flood2: 'HARD PROBLEMS, SOLVED WITH RESTRAINT.',
    totemLogoTag: '01 // YADO SIGNATURE',
    convergeCue: 'A YADO PRODUCTION  //  PREMIERE',
    finalCreditLine: 'A YADO PRODUCTION   ·   INDIE DEVELOPER   ·   YADO.RUN',
    finalReservedChip: (n: number) => `+${n} IN PRODUCTION`,
  },
  zh: {
    hudStudio: 'YADO.RUN // 芽豆出品',
    hudFooterLeft: '独立开发 · 芽豆系列作品',
    productionCredit: '芽豆出品  ·  A YADO PRODUCTION',
    scenes: {
      s1: '序 · 签名与基因',
      s2Flash: (idx: number, code: string) => `芽豆系列快闪 [0${idx + 1} // ${code}]`,
      s2Slate: '芽豆片单 · 视界奇点',
      s3Matrix: '可变字宽动态矩阵',
      s3Wave: '狭缝扫描波形架构',
      s4Persona: '人物 · 独立开发',
      s4Manifesto: '主张 · 克制',
      s4Totem: (step: number, total: number) => `系列视觉图腾 [0${step + 1}/0${total}]`,
      s4Converge: '磁吸蓄力',
      s5Premiere: '芽豆出品 // YADO.RUN',
    },
    personaBeats: [
      { role: '身份 // IDENTITY', sub: '我是 YADO · 做独立开发' },
      { role: '方向 // FOCUS', sub: '独立开发 · 独立产品' },
      { role: '在做 // MAKING', sub: '独立制作「芽豆系列」' },
      { role: '主张 // MANIFESTO', sub: '用最克制的方式解决问题' },
    ],
    slateMore: (n: number) => `另有 0${n} 部芽豆作品正在拍摄中`,
    slateSlot: (idx: number) => `0${idx} // 拍摄中`,
    slateTotemTag: (idx: number, n: number) => `0${idx} // 另有 ${n} 部拍摄中`,
    slateTotemCenter: (n: number) => `+0${n} 拍摄中`,
    slateTotemSub: '片单即将公开',
    waveBadge: (y: number) => `动态场域 // 芽豆系列基因 · Y:${y}PX`,
    flood1: '我是 YADO  ·  做独立开发',
    flood2: '用最克制的方式，解决最复杂的问题。',
    totemLogoTag: '01 // YADO 签名标志',
    convergeCue: '芽豆出品  //  首映定版',
    finalCreditLine: '芽豆出品   ·   独立开发   ·   YADO.RUN',
    finalReservedChip: (n: number) => `+${n} 部拍摄中`,
  },
} as const;

/** 数值工具与缓动曲线集 */
const clamp = (v: number, lo = 0, hi = 1): number => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
const invLerp = (a: number, b: number, v: number): number => clamp((v - a) / (b - a));
const lerpRGB = (
  c1: [number, number, number],
  c2: [number, number, number],
  t: number,
): [number, number, number] => [lerp(c1[0], c2[0], t), lerp(c1[1], c2[1], t), lerp(c1[2], c2[2], t)];

function hexToNormRGB(hex: string): [number, number, number] {
  const num = Number.parseInt(hex.replace('#', ''), 16);
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

const Ease = {
  quadOut: (t: number) => 1 - (1 - t) * (1 - t),
  cubicOut: (t: number) => 1 - Math.pow(1 - t, 3),
  cubicInOut: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  expoIn: (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  expoOut: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  expoInOut: (t: number) =>
    t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  backIn: (t: number) => {
    const c1 = 1.70158;
    return (c1 + 1) * t * t * t - c1 * t * t;
  },
  backOut: (t: number) => {
    const c1 = 1.85;
    return 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  springSnap: (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-9.5 * t) * Math.cos(14.0 * t)),
  heavySlam: (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-11.0 * t) * Math.cos(18.5 * t)),
};

/** WebGL2 顶点与距离场黑曜石金属片段着色器 */
const VERT_SRC = `#version 300 es
  in vec2 a_pos;
  out vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `#version 300 es
  precision highp float;
  in vec2 v_uv;
  out vec4 outColor;

  uniform sampler2D u_typoTex;
  uniform vec2 u_res;
  uniform float u_time;
  uniform float u_sceneMode;
  uniform float u_glyphIndex;
  uniform float u_morph;
  uniform float u_impact;
  uniform float u_bgOpacity;
  uniform float u_camZoom;
  uniform vec3 u_rimColor;

  mat2 rot(float a) { float s = sin(a), c = cos(a); return mat2(c, -s, s, c); }
  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }
  float sdBox(vec3 p, vec3 b) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
  }
  float sdTorus(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xy) - t.x, p.z);
    return length(q) - t.y;
  }
  float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {
    vec3 pa = p - a, ba = b - a;
    float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
    return length(pa - ba * h) - r;
  }

  float mapSDF(vec3 p) {
    vec3 q = p;
    q.xz *= rot(u_time * 0.42);
    q.yz *= rot(sin(u_time * 0.36) * 0.26);

    if (u_sceneMode < 0.5) {
      vec3 r1 = q; r1.xy *= rot(u_time * 0.8);
      float d1 = sdTorus(r1, vec2(1.48, 0.05));
      vec3 r2 = q; r2.xz *= rot(1.1 + u_time * 0.85);
      float d2 = sdTorus(r2, vec2(1.12, 0.042));
      return smin(d1, d2, 0.16);
    } else if (u_sceneMode < 1.5) {
      if (u_glyphIndex < 1.5) {
        vec3 qa = p + vec3(0.35, 0.0, 0.0);
        qa.xz *= rot(0.35 + u_time * 0.35);
        float legL = sdCapsule(qa, vec3(-0.95, -1.25, 0.0), vec3(0.0, 1.25, 0.0), 0.20);
        float legR = sdCapsule(qa, vec3(0.95, -1.25, 0.0), vec3(0.0, 1.25, 0.0), 0.20);
        float tick = sdCapsule(qa, vec3(-0.45, -0.35, 0.25), vec3(1.05, 0.25, 0.25), 0.14);
        return smin(smin(legL, legR, 0.22), tick, 0.20);
      } else if (u_glyphIndex < 2.5) {
        vec3 qi = p - vec3(0.45, 0.0, 0.0);
        qi.xz *= rot(-0.42 + u_time * 0.32);
        qi.yz *= rot(0.16);
        float pillar = sdBox(qi, vec3(0.52, 1.42, 0.32)) - 0.04;
        float slice = abs(qi.y + qi.x * 0.58) - 0.13;
        return max(pillar, -slice);
      } else if (u_glyphIndex > 3.5) {
        // yadoV：V 的左边一笔，右边一笔是钥匙（杆、顶上的圆环、一块齿）
        vec3 qv = p + vec3(0.1, 0.0, 0.0);
        qv.xz *= rot(0.3 + u_time * 0.34);
        float arm = sdCapsule(qv, vec3(-0.92, 1.3, 0.0), vec3(-0.12, -1.2, 0.0), 0.2);
        float shaft = sdCapsule(qv, vec3(-0.12, -1.2, 0.0), vec3(0.46, 0.55, 0.0), 0.2);
        float ring = sdTorus(qv - vec3(0.62, 1.02, 0.0), vec2(0.3, 0.13));
        vec3 qb = qv - vec3(0.34, -0.28, 0.0);
        qb.xy *= rot(-0.29);
        float bit = sdBox(qb, vec3(0.2, 0.2, 0.12)) - 0.04;
        return smin(smin(smin(arm, shaft, 0.12), ring, 0.08), bit, 0.06);
      } else {
        vec3 pO = p; pO.xz *= rot(u_time * 0.55);
        return sdTorus(pO, vec2(1.34, 0.28));
      }
    } else if (u_sceneMode < 2.5) {
      float d = 10.0;
      for (int i = 0; i < 4; i++) {
        float fi = float(i);
        vec3 c = vec3(
          sin(u_time * 1.6 + fi * 1.7) * 1.35,
          cos(u_time * 1.3 + fi * 2.1) * 0.85,
          sin(u_time * 1.1 + fi * 0.9) * 0.55
        );
        d = smin(d, length(p - c) - 0.58, 0.55);
      }
      return d;
    } else if (u_sceneMode < 3.5) {
      vec3 b1 = q; b1.xy *= rot(u_time * 1.1);
      float d1 = sdBox(b1, vec3(0.92, 0.92, 0.24)) - 0.06;
      float d2 = sdTorus(q, vec2(1.48, 0.065));
      return smin(d1, d2, 0.22);
    } else {
      vec3 p5 = p;
      p5.xz *= rot(0.38 + u_time * 0.22);
      p5.yz *= rot(-0.32 + sin(u_time * 0.4) * 0.10);
      float haloOuter = sdTorus(p5, vec2(1.64, 0.18));
      vec3 pInner = p5;
      pInner.xy *= rot(0.75);
      pInner.xz *= rot(0.95);
      float haloInner = sdTorus(pInner, vec2(1.12, 0.125));
      return smin(haloOuter, haloInner, 0.30);
    }
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.0025, 0.0);
    return normalize(vec3(
      mapSDF(p + e.xyy) - mapSDF(p - e.xyy),
      mapSDF(p + e.yxy) - mapSDF(p - e.yxy),
      mapSDF(p + e.yyx) - mapSDF(p - e.yyx)
    ));
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    vec2 uv = v_uv;
    vec2 centered = uv - 0.5;
    float r2 = dot(centered, centered);

    float lensK = -0.052 * u_impact;
    vec2 distUV = uv + centered * r2 * lensK;

    vec2 flipUV = vec2(distUV.x, 1.0 - distUV.y);
    float caAmt = (0.0012 + 0.013 * u_impact) * (0.35 + r2 * 2.1);
    vec2 caDir = normalize(centered + 1e-5) * caAmt;

    vec4 tR = texture(u_typoTex, clamp(flipUV + caDir, 0.0, 1.0));
    vec4 tG = texture(u_typoTex, clamp(flipUV, 0.0, 1.0));
    vec4 tB = texture(u_typoTex, clamp(flipUV - caDir, 0.0, 1.0));
    vec3 typoRGB = vec3(tR.r, tG.g, tB.b);
    float typoA = max(tG.a, max(tR.a, tB.a) * 0.85);

    vec3 bgCol = vec3(0.027, 0.027, 0.035);
    bgCol += u_rimColor * 0.038 * exp(-r2 * 3.0);

    if (u_bgOpacity > 0.01) {
      float aspect = u_res.x / u_res.y;
      float portraitFit = aspect < 1.15 ? clamp(1.02 / max(0.40, aspect), 1.0, 2.16) : 1.0;
      vec2 p = (distUV - 0.5) * vec2(aspect, 1.0) * portraitFit;
      p += (tR.a - tB.a) * 0.032;

      vec3 ro = vec3(0.0, 0.0, 4.3 / max(0.35, u_camZoom));
      vec3 rd = normalize(vec3(p, -1.75));

      float t = 0.0, hit = 0.0;
      for (int i = 0; i < 44; i++) {
        vec3 pos = ro + rd * t;
        float d = mapSDF(pos);
        if (d < 0.003) { hit = 1.0; break; }
        if (t > 9.0) break;
        t += d * 0.88;
      }

      if (hit > 0.5) {
        vec3 pos = ro + rd * t;
        vec3 n = calcNormal(pos);
        vec3 v = -rd;

        vec3 lKey = normalize(vec3(0.6, 0.8, 0.7));
        vec3 lRim1 = normalize(vec3(-0.9, -0.3, -0.35));
        vec3 lRim2 = normalize(vec3(0.8, -0.65, -0.25));

        float fresnel = pow(1.0 - max(dot(n, v), 0.0), 3.2);
        float specKey = pow(max(dot(reflect(-lKey, n), v), 0.0), 38.0);
        float diffKey = max(dot(n, lKey), 0.0);
        float rim1 = pow(max(dot(n, lRim1), 0.0), 2.3);
        float rim2 = pow(max(dot(n, lRim2), 0.0), 2.8);

        vec3 refl = reflect(-v, n);
        float softbox = smoothstep(0.52, 0.58, refl.y * 0.7 + refl.x * 0.4);

        vec3 secRimCol = u_sceneMode > 3.5 ? vec3(0.725, 0.851, 0.941) : vec3(0.867, 0.988, 0.220);
        float secRimStr = u_sceneMode > 3.5 ? 0.72 : 0.34;

        vec3 chrome = vec3(0.035, 0.036, 0.044);
        chrome += vec3(0.14, 0.135, 0.13) * diffKey;
        chrome += vec3(0.95, 0.93, 0.89) * (specKey * 0.85 + softbox * 0.23);
        chrome += u_rimColor * (rim1 * 0.85 + fresnel * 0.36);
        chrome += secRimCol * (rim2 * secRimStr);

        float depthFade = smoothstep(8.5, 2.2, t);
        bgCol = mix(bgCol, chrome * 0.74, depthFade * u_bgOpacity);
      }
    }

    vec3 col = mix(bgCol, typoRGB, clamp(typoA, 0.0, 1.0));
    float accentEnergy = max(0.0, max(typoRGB.r - typoRGB.b * 0.9, typoRGB.b - typoRGB.r * 0.9) - 0.25);
    col += u_rimColor * accentEnergy * (0.09 + 0.16 * u_impact);
    col *= 1.0 - r2 * 0.32;

    float grain = hash12(uv * u_res + fract(u_time * 60.0) * 173.0) - 0.5;
    col += grain * 0.024;
    outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

/** 根据时长配置生成五幕时间线 */
function buildTimeline(durations: OpeningDurations, productCount: number): Timeline {
  const nProd = Math.max(1, productCount);
  const perProdDur = durations.perProduct;
  const slatePortalDur = durations.slatePortal;
  const t1 = durations.act1;
  const t2 = t1 + nProd * perProdDur + slatePortalDur;
  const t3 = t2 + durations.act3;
  const t4 = t3 + durations.act4;
  const total = Number((t4 + durations.act5).toFixed(2));
  return {
    nProd,
    perProdDur,
    slatePortalDur,
    t1,
    t2,
    t3,
    t4,
    total,
    totalFrames: Math.round(total * FPS),
  };
}

/**
 * Web Audio 程序化合成配乐器：
 * 随时间线触发低频鼓点、水晶泛音与第五幕重低音收束，结束或跳过时可立即挂起释放。
 */
class ProceduralSoundtrack {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  public muted = true;
  private lastStep = -1;
  private lastProdIdx = -1;
  private dropped = false;
  private noiseBuf: AudioBuffer | null = null;

  public init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -12;
    comp.ratio.value = 6;
    comp.connect(this.ctx.destination);

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0.0 : 0.72;
    this.master.connect(comp);

    const sr = this.ctx.sampleRate;
    this.noiseBuf = this.ctx.createBuffer(1, sr, sr);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < sr; i++) d[i] = Math.random() * 2 - 1;
  }

  public resetCycle(): void {
    this.lastStep = -1;
    this.lastProdIdx = -1;
    this.dropped = false;
  }

  public setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0.0 : 0.72, this.ctx.currentTime, 0.02);
    }
  }

  public suspend(): void {
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend();
    }
  }

  private triggerKick(weight = 1.0, subDrop = false): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(subDrop ? 135 : 155, now);
    osc.frequency.exponentialRampToValueAtTime(subDrop ? 32 : 44, now + (subDrop ? 0.55 : 0.14));
    g.gain.setValueAtTime(0.85 * weight, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (subDrop ? 0.85 : 0.24));
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + (subDrop ? 0.9 : 0.26));
  }

  private triggerClick(freq = 2200, dur = 0.035, gain = 0.25): void {
    if (!this.ctx || !this.master || !this.noiseBuf || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 3.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.master);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  private triggerBassPulse(noteFreq = 55.0, dur = 0.22, cutoff = 650): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(noteFreq, now);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, now);
    lp.frequency.exponentialRampToValueAtTime(110, now + dur);
    lp.Q.value = 4.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.3, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  private triggerCrystalPing(freq = 1318.5): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.48);
  }

  private triggerBraaam(): void {
    if (!this.ctx || !this.master || this.muted) return;
    const now = this.ctx.currentTime;
    for (const f of [55.0, 55.4, 110.0, 82.41]) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, now);
      lp.frequency.exponentialRampToValueAtTime(180, now + 1.9);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 2.1);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 2.15);
    }
    this.triggerKick(1.2, true);
    this.triggerClick(1800, 0.16, 0.45);
  }

  public update(t: number, tl: Timeline): void {
    if (!this.ctx || this.muted) return;

    if (t >= tl.t1 && t < tl.t2) {
      const local2 = t - tl.t1;
      const pIdx = local2 < tl.nProd * tl.perProdDur ? Math.floor(local2 / tl.perProdDur) : tl.nProd;
      if (pIdx !== this.lastProdIdx) {
        this.lastProdIdx = pIdx;
        this.triggerKick(1.15, true);
        if (pIdx % 2 === 1) this.triggerCrystalPing(1318.5);
        else this.triggerClick(2300, 0.08, 0.36);
        this.triggerBassPulse(pIdx % 2 === 0 ? 55.0 : 65.41, 0.34, 1200);
      }
    }

    if (t >= tl.t4 && !this.dropped) {
      this.dropped = true;
      this.triggerBraaam();
    }

    const step = Math.floor(t * 8.0);
    if (step === this.lastStep) return;
    this.lastStep = step;

    if (t < tl.t1) {
      if (step === 0 || step === 4 || step === 6) this.triggerClick(2900, 0.06, 0.24);
      if (step >= 8 && step % 2 === 0) {
        this.triggerKick(0.92);
        this.triggerClick(2600, 0.045, 0.32);
      }
    } else if (t >= tl.t2 && t < tl.t3) {
      const notes = [55.0, 55.0, 65.41, 55.0, 73.42, 55.0, 82.41, 73.42];
      if (step % 4 === 0) this.triggerKick(1.0);
      if (step % 4 === 2) this.triggerClick(1900, 0.07, 0.32);
      this.triggerBassPulse(notes[step % 8], 0.11, 1150);
    } else if (t >= tl.t3 && t < tl.t4) {
      const local4 = t - tl.t3;
      if (local4 < (tl.t4 - tl.t3) * 0.727 && step % 2 === 0) {
        this.triggerKick(1.05);
        this.triggerClick(2100, 0.075, 0.38);
      }
    }
  }
}

/**
 * 挂载并托管首页开场动态图形控制器
 * @param overlayEl `.opening` 根容器节点
 */
export function mountOpeningMotion(overlayEl: HTMLElement): void {
  const rawPayload = overlayEl.dataset.openingPayload;
  if (!rawPayload) return;

  const payload = JSON.parse(rawPayload) as OpeningPayload;
  const TL = buildTimeline(payload.durations, payload.products.length);
  const L = COPY[payload.lang];
  const root = document.documentElement;

  const stageEl = overlayEl.querySelector<HTMLElement>('[data-opening-stage]');
  const fillEl = overlayEl.querySelector<HTMLElement>('[data-opening-fill]');
  const timeEl = overlayEl.querySelector<HTMLElement>('[data-opening-time]');
  const muteBtn = overlayEl.querySelector<HTMLButtonElement>('[data-opening-mute]');
  const skipBtn = overlayEl.querySelector<HTMLButtonElement>('[data-opening-skip]');
  const ticksWrap = overlayEl.querySelector<HTMLElement>('[data-opening-ticks]');

  if (!stageEl) return;

  /** 渲染进度条上的幕间刻度 */
  if (ticksWrap && ticksWrap.childElementCount === 0) {
    for (const boundary of [TL.t1, TL.t2, TL.t3, TL.t4]) {
      const tick = document.createElement('i');
      tick.className = 'opening__tick';
      tick.style.left = `${((boundary / TL.total) * 100).toFixed(3)}%`;
      ticksWrap.appendChild(tick);
    }
  }

  /** 预编译矢量 Path2D 缓存 */
  const sigPaths = payload.sigStrokes.map((d) => new Path2D(d));
  const sigEls = [0, 1, 2].map((i) => overlayEl.querySelector<SVGPathElement>(`[data-sig-p="${i}"]`));
  const sigLens = sigEls.map((el) => (el && el.getTotalLength ? el.getTotalLength() : 650));
  const faviconPath = new Path2D(payload.faviconPath);
  const hobbyPaths = payload.hobbyPaths.map((d) => new Path2D(d));
  const productPathMap = new Map<string, Path2D[]>();
  for (const prod of payload.products) {
    if (prod.mark) {
      productPathMap.set(
        prod.slug,
        prod.mark.paths.map((d) => new Path2D(d)),
      );
    }
  }

  const audio = new ProceduralSoundtrack();

  /** WebGL2 与离屏 2D 上下文及自适应全画幅视口度量 */
  let glCanvas: HTMLCanvasElement | null = null;
  let gl: WebGL2RenderingContext | null = null;
  let glProg: WebGLProgram | null = null;
  let typoTex: WebGLTexture | null = null;
  let glUniforms: Record<string, WebGLUniformLocation | null> = {};
  let typoCanvas: HTMLCanvasElement | null = null;
  let ctx2d: CanvasRenderingContext2D | null = null;

  let isPortrait = false;
  let W = LAND_W;
  let H = LAND_H;
  let bufW = LAND_W;
  let bufH = LAND_H;
  let artScale = 1;
  let artOffX = 0;
  let artOffY = 0;
  let visX0 = 0;
  let visY0 = 0;
  let visW = LAND_W;
  let visH = LAND_H;

  let rafId = 0;
  let playing = false;
  let settled = false;
  let currentTime = 0;
  let idleTime = TL.total;
  let lastRAF = 0;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  /** 铺满真实全视口画幅（兼容 16:10、超宽屏及手机竖屏，无黑边裁切） */
  function fillFullStage(ctx: CanvasRenderingContext2D, color: string): void {
    ctx.fillStyle = color;
    ctx.fillRect(visX0 - 8, visY0 - 8, visW + 16, visH + 16);
  }

  /** 绘制贝塞尔控制柄与笔尖节点 */
  function drawBezierHandle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    hx1: number,
    hy1: number,
    hx2: number,
    hy2: number,
    color: string = COL.volt,
    scale = 1,
  ): void {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    ctx.moveTo(hx1, hy1);
    ctx.lineTo(x, y);
    ctx.lineTo(hx2, hy2);
    ctx.stroke();
    for (const [px, py] of [
      [hx1, hy1],
      [hx2, hy2],
    ]) {
      ctx.beginPath();
      ctx.arc(px, py, 3.8 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    const s = 4.6 * scale;
    ctx.fillStyle = COL.obsidian;
    ctx.fillRect(x - s, y - s, s * 2, s * 2);
    ctx.strokeRect(x - s, y - s, s * 2, s * 2);
    ctx.restore();
  }

  /** 绘制 CAD 十字对位准星 */
  function drawCrosshair(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size = 10,
    color: string = COL.chalkDim,
    lw = 1.2,
  ): void {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.lineTo(x + size, y);
    ctx.moveTo(x, y - size);
    ctx.lineTo(x, y + size);
    ctx.stroke();
    ctx.restore();
  }

  /** 绘制带精确字距追踪的文本并返回总宽 */
  function drawTrackedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    opts: {
      font?: string;
      tracking?: number;
      color?: string;
      align?: 'left' | 'center' | 'right';
      baseline?: CanvasTextBaseline;
    } = {},
  ): number {
    const font = opts.font ?? '600 12px "Menlo", "SF Mono", "PingFang SC", monospace';
    const tracking = opts.tracking ?? 2.8;
    const color = opts.color ?? COL.paper;
    const align = opts.align ?? 'left';

    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textBaseline = opts.baseline ?? 'middle';

    const chars = Array.from(text);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const totalW = widths.reduce((a, b) => a + b, 0) + Math.max(0, chars.length - 1) * tracking;

    let curX = x;
    if (align === 'center') curX = x - totalW * 0.5;
    else if (align === 'right') curX = x - totalW;

    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], curX, y);
      curX += widths[i] + tracking;
    }
    ctx.restore();
    return totalW;
  }

  /** 绘制三笔手写签名并追踪实时笔尖切线 */
  function drawYadoSignature(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    width: number,
    progress: number,
    opts: { color?: string; strokeWidth?: number; showPenTip?: boolean; tipColor?: string; tipScale?: number } = {},
  ): void {
    const vbW = 412;
    const vbH = 305;
    const sc = width / vbW;
    const x0 = cx - vbW * sc * 0.5;
    const y0 = cy - vbH * sc * 0.5;
    const windows: [number, number][] = [
      [0.0, 0.52],
      [0.44, 0.73],
      [0.72, 1.0],
    ];

    ctx.save();
    ctx.translate(x0, y0);
    ctx.scale(sc, sc);
    ctx.lineCap = 'butt';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = opts.color ?? COL.paper;
    ctx.lineWidth = opts.strokeWidth ?? 16;

    let activeTip: { x: number; y: number; ang: number } | null = null;
    for (let i = 0; i < 3; i++) {
      const [w0, w1] = windows[i];
      const rawP = clamp((progress - w0) / (w1 - w0));
      if (rawP <= 0.001) continue;
      const p = i === 0 ? Ease.cubicInOut(rawP) : i === 1 ? rawP * rawP : Ease.cubicOut(rawP);
      const totalL = sigLens[i];

      ctx.save();
      ctx.setLineDash([totalL * p, totalL * 2]);
      ctx.stroke(sigPaths[i]);
      ctx.restore();

      const pathEl = sigEls[i];
      if (opts.showPenTip && rawP > 0.01 && rawP < 0.995 && pathEl) {
        const pt = pathEl.getPointAtLength(totalL * p);
        const pt2 = pathEl.getPointAtLength(Math.min(totalL, totalL * p + 4));
        activeTip = {
          x: x0 + pt.x * sc,
          y: y0 + pt.y * sc,
          ang: Math.atan2(pt2.y - pt.y, pt2.x - pt.x),
        };
      }
    }
    ctx.restore();

    if (activeTip) {
      const tScale = opts.tipScale ?? 1.15;
      const hLen = 42 * tScale;
      const tx = Math.cos(activeTip.ang) * hLen;
      const ty = Math.sin(activeTip.ang) * hLen;
      drawBezierHandle(
        ctx,
        activeTip.x,
        activeTip.y,
        activeTip.x - tx,
        activeTip.y - ty,
        activeTip.x + tx,
        activeTip.y + ty,
        opts.tipColor ?? COL.coral,
        tScale,
      );
    }
  }

  /** 绘制系列产品真实矢量标志（yadoA、yadoI，以及新产品的几何字母回退标志） */
  function drawProductMark(
    ctx: CanvasRenderingContext2D,
    prod: OpeningProductItem,
    cx: number,
    cy: number,
    size: number,
    wipe = 1.0,
    opts: { wireframeOnly?: boolean; strokeColor?: string; lineWidth?: number; bodyColor?: string; accentColor?: string } = {},
  ): void {
    const paths = productPathMap.get(prod.slug);
    if (paths && paths.length >= 2 && prod.mark) {
      const sc = size / 760;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sc, sc);
      ctx.translate(-512, -512);
      const [bodyPath, accentPath] = paths;

      if (opts.wireframeOnly) {
        ctx.strokeStyle = opts.strokeColor ?? prod.accent;
        ctx.lineWidth = (opts.lineWidth ?? 2.2) / sc;
        ctx.stroke(bodyPath);
        if (wipe > 0.01) {
          ctx.strokeStyle = prod.accent;
          ctx.stroke(accentPath);
        }
      } else {
        if (opts.bodyColor) {
          ctx.fillStyle = opts.bodyColor;
        } else if (prod.slug === 'yadoi') {
          const gBody = ctx.createLinearGradient(388, 152, 781.45, 267.19);
          gBody.addColorStop(0.0, '#FFFFFF');
          gBody.addColorStop(0.42, '#C3D2DA');
          gBody.addColorStop(1.0, '#7593A5');
          ctx.fillStyle = gBody;
        } else {
          ctx.fillStyle = COL.chalk;
        }
        ctx.fill(bodyPath);

        if (wipe > 0.005) {
          const [wx, wy, ww, wh] = prod.mark.wipe;
          ctx.save();
          ctx.beginPath();
          if (prod.mark.wipeAxis === 'x') {
            ctx.rect(wx - 5, wy - 5, (ww + 10) * clamp(wipe), wh + 10);
          } else {
            ctx.rect(wx - 2, wy - 2, ww + 4, (wh + 6) * clamp(wipe));
          }
          ctx.clip();
          if (opts.accentColor) {
            ctx.fillStyle = opts.accentColor;
          } else if (prod.slug === 'yadoi') {
            const gFacet = ctx.createLinearGradient(584, 152, 682.2, 175.86);
            gFacet.addColorStop(0.0, '#BAD8E7');
            gFacet.addColorStop(0.5, '#729DB6');
            gFacet.addColorStop(1.0, '#416880');
            ctx.fillStyle = gFacet;
          } else {
            ctx.fillStyle = prod.accent;
          }
          ctx.fill(accentPath);
          ctx.restore();
        }
      }
      ctx.restore();
      return;
    }

    /** 尚未提供独立 SVG 标志的新产品：自动回退为带衬线尾字母的建筑方印 */
    const suffix = prod.codename.slice(-1).toUpperCase();
    const box = size * 0.68;
    ctx.save();
    if (opts.wireframeOnly) {
      ctx.strokeStyle = opts.strokeColor ?? prod.accent;
      ctx.lineWidth = opts.lineWidth ?? 2;
      ctx.strokeRect(cx - box * 0.5, cy - box * 0.5, box, box);
    } else {
      ctx.strokeStyle = opts.bodyColor ?? COL.paper;
      ctx.lineWidth = Math.max(2, size * 0.025);
      ctx.strokeRect(cx - box * 0.5, cy - box * 0.5, box, box);
      ctx.fillStyle = opts.accentColor ?? prod.accent;
      ctx.fillRect(cx - box * 0.5, cy + box * 0.5 - box * 0.14, box * clamp(wipe), box * 0.14);
      ctx.font = `600 ${Math.round(size * 0.44)}px "New York", "Iowan Old Style", Georgia, serif`;
      ctx.fillStyle = opts.bodyColor ?? COL.chalk;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(suffix, cx, cy - size * 0.02);
    }
    ctx.restore();
  }

  /** 手绘账簿墨线渲染（对应 yadoA 的 hand 线条风格） */
  function drawHandInkRule(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y: number,
    width: number,
    progress: number,
    color: string = COL.coral,
    lw = 2.4,
    seed = 1,
  ): void {
    if (progress <= 0.005) return;
    const w = width * clamp(progress);
    const steps = 28;
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const px = x0 + w * u;
      const wobble = Math.sin(u * 13.0 + seed * 3.7) * 1.6 + Math.cos(u * 27.0 + seed) * 0.75;
      if (i === 0) ctx.moveTo(px, y + wobble);
      else ctx.lineTo(px, y + wobble);
    }
    ctx.stroke();
    ctx.restore();
  }

  /** 参数化可变字宽建筑几何字形构建（Y · A · D · O） */
  function buildGlyphPath(
    ctx: CanvasRenderingContext2D,
    char: string,
    x: number,
    y: number,
    w: number,
    h: number,
    opts: { stem?: number; inkTrap?: boolean } = {},
  ): void {
    const x0 = x - w * 0.5;
    const x1 = x + w * 0.5;
    const y0 = y - h * 0.5;
    const y1 = y + h * 0.5;

    const baseStem = opts.stem ?? Math.min(h * 0.22, Math.max(22, Math.min(w * 0.27, h * 0.235)));
    const sw = clamp(baseStem, 14, Math.min(w * 0.42, h * 0.3));
    const sh = clamp(baseStem * 0.88, 13, h * 0.24);
    const trap = opts.inkTrap !== false ? Math.min(sw * 0.22, 11) : 0;

    ctx.beginPath();
    if (char === 'Y') {
      const splitY = y0 + h * 0.5;
      const halfStem = sw * 0.52;
      const topArmW = Math.min(sw * 1.22, w * 0.4);
      const notchY = splitY - sh * 0.52;
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + topArmW, y0);
      ctx.lineTo(x - trap * 0.7, notchY);
      ctx.lineTo(x - trap * 0.35, notchY + trap * 1.35);
      ctx.lineTo(x + trap * 0.35, notchY + trap * 1.35);
      ctx.lineTo(x + trap * 0.7, notchY);
      ctx.lineTo(x1 - topArmW, y0);
      ctx.lineTo(x1, y0);
      ctx.lineTo(x + halfStem, splitY + sh * 0.12);
      ctx.lineTo(x + halfStem, y1);
      ctx.lineTo(x - halfStem, y1);
      ctx.lineTo(x - halfStem, splitY + sh * 0.12);
      ctx.closePath();
    } else if (char === 'A') {
      const topCapW = Math.min(w * 0.36, sw * 1.36);
      const legW = Math.min(sw * 1.2, w * 0.39);
      const barBot = y0 + h * 0.72;
      const barTop = barBot - sh * 0.9;
      ctx.moveTo(x - topCapW * 0.5, y0);
      ctx.lineTo(x + topCapW * 0.5, y0);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x1 - legW, y1);

      const dxFootToApex = x1 - legW - x;
      const dyFootToApex = y1 - (y0 + sh * 0.9);
      const tBarBot = clamp((y1 - barBot) / Math.max(1, dyFootToApex), 0, 0.95);
      const innerRightBarBot = x1 - legW - dxFootToApex * tBarBot;
      const innerLeftBarBot = x0 + legW + dxFootToApex * tBarBot;
      ctx.lineTo(innerRightBarBot, barBot);
      ctx.lineTo(innerLeftBarBot, barBot);
      ctx.lineTo(x0 + legW, y1);
      ctx.lineTo(x0, y1);
      ctx.closePath();

      const apexInY = y0 + sh * 1.08;
      const tBarTop = clamp((y1 - barTop) / Math.max(1, dyFootToApex), 0, 0.95);
      const innerRightBarTop = x1 - legW - dxFootToApex * tBarTop;
      const innerLeftBarTop = x0 + legW + dxFootToApex * tBarTop;
      if (barTop > apexInY + 6 && innerRightBarTop > innerLeftBarTop + 4) {
        ctx.moveTo(x - trap * 0.45, apexInY);
        ctx.lineTo(innerLeftBarTop, barTop);
        ctx.lineTo(innerRightBarTop, barTop);
        ctx.lineTo(x + trap * 0.45, apexInY);
        ctx.closePath();
      }
    } else if (char === 'D') {
      const rOut = Math.min(h * 0.5, w * 0.62);
      const flatEnd = Math.max(x0 + sw * 1.05, x1 - rOut);
      ctx.moveTo(x0, y0);
      ctx.lineTo(flatEnd, y0);
      ctx.bezierCurveTo(x1 + rOut * 0.02, y0, x1 + rOut * 0.02, y1, flatEnd, y1);
      ctx.lineTo(x0, y1);
      ctx.closePath();

      const inX0 = x0 + sw;
      const inY0 = y0 + sh;
      const inY1 = y1 - sh;
      const inX1 = x1 - sw;
      const inFlat = Math.max(inX0 + 2, flatEnd - sw * 0.38);
      if (inX1 > inX0 + 4 && inY1 > inY0 + 8) {
        ctx.moveTo(inX0, inY0 + trap * 0.6);
        ctx.lineTo(inX0, inY1 - trap * 0.6);
        ctx.lineTo(inX0 + trap * 0.6, inY1);
        ctx.lineTo(inFlat, inY1);
        ctx.bezierCurveTo(inX1 + (inY1 - inY0) * 0.04, inY1, inX1 + (inY1 - inY0) * 0.04, inY0, inFlat, inY0);
        ctx.lineTo(inX0 + trap * 0.6, inY0);
        ctx.closePath();
      }
    } else if (char === 'O') {
      const rx = w * 0.5;
      const ry = h * 0.5;
      const rCorner = Math.min(rx, ry);
      const flatX = Math.max(0, rx - rCorner);
      const flatY = Math.max(0, ry - rCorner);
      const k = 0.55228475;
      ctx.moveTo(x - flatX, y0);
      ctx.lineTo(x + flatX, y0);
      ctx.bezierCurveTo(x + flatX + rCorner * k, y0, x1, y - flatY - rCorner * k, x1, y - flatY);
      ctx.lineTo(x1, y + flatY);
      ctx.bezierCurveTo(x1, y + flatY + rCorner * k, x + flatX + rCorner * k, y1, x + flatX, y1);
      ctx.lineTo(x - flatX, y1);
      ctx.bezierCurveTo(x - flatX - rCorner * k, y1, x0, y + flatY + rCorner * k, x0, y + flatY);
      ctx.lineTo(x0, y - flatY);
      ctx.bezierCurveTo(x0, y - flatY - rCorner * k, x - flatX - rCorner * k, y0, x - flatX, y0);
      ctx.closePath();

      const irx = Math.max(3, rx - sw);
      const iry = Math.max(4, ry - sh);
      if (irx > 3 && iry > 4) {
        const irCorner = Math.min(irx, iry);
        const iFlatX = Math.max(0, irx - irCorner);
        const iFlatY = Math.max(0, iry - irCorner);
        const ix0 = x - irx;
        const ix1 = x + irx;
        const iy0 = y - iry;
        const iy1 = y + iry;
        ctx.moveTo(x - iFlatX, iy0);
        ctx.bezierCurveTo(x - iFlatX - irCorner * k, iy0, ix0, y - iFlatY - irCorner * k, ix0, y - iFlatY);
        ctx.lineTo(ix0, y + iFlatY);
        ctx.bezierCurveTo(ix0, y + iFlatY + irCorner * k, x - iFlatX - irCorner * k, iy1, x - iFlatX, iy1);
        ctx.lineTo(x + iFlatX, iy1);
        ctx.bezierCurveTo(x + iFlatX + irCorner * k, iy1, ix1, y + iFlatY + irCorner * k, ix1, y + iFlatY);
        ctx.lineTo(ix1, y - iFlatY);
        ctx.bezierCurveTo(ix1, y - iFlatY - irCorner * k, x + iFlatX + irCorner * k, iy0, x + iFlatX, iy0);
        ctx.closePath();
      }
    }
  }

  function drawGlyph(
    ctx: CanvasRenderingContext2D,
    char: string,
    x: number,
    y: number,
    w: number,
    h: number,
    style: { fill?: string | null; stroke?: string | null; lineWidth?: number; dash?: number[]; stem?: number } = {},
  ): void {
    ctx.save();
    buildGlyphPath(ctx, char, x, y, w, h, style);
    if (style.fill) {
      ctx.fillStyle = style.fill;
      ctx.fill('evenodd');
    }
    if (style.stroke) {
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = style.lineWidth ?? 2;
      if (style.dash) ctx.setLineDash(style.dash);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** 绘制支持自动折行的多行文本并返回最终占用的总高度 */
  function drawWrappedText(
    ctx: CanvasRenderingContext2D,
    text: string,
    x: number,
    y: number,
    maxWidth: number,
    lineHeight: number,
    opts: {
      font: string;
      color: string;
      align?: CanvasTextAlign;
      maxLines?: number;
    },
  ): number {
    ctx.save();
    ctx.font = opts.font;
    ctx.fillStyle = opts.color;
    ctx.textAlign = opts.align ?? 'left';
    ctx.textBaseline = 'middle';

    const hasSpaces = text.includes(' ');
    const tokens = hasSpaces ? text.split(' ') : Array.from(text);
    const lines: string[] = [];
    let current = '';

    for (const tk of tokens) {
      const candidate = current ? (hasSpaces ? `${current} ${tk}` : `${current}${tk}`) : tk;
      if (current && ctx.measureText(candidate).width > maxWidth) {
        lines.push(current);
        current = tk;
      } else {
        current = candidate;
      }
    }
    if (current) lines.push(current);

    const limit = opts.maxLines ?? 2;
    const finalLines = lines.slice(0, limit);
    finalLines.forEach((ln, idx) => {
      ctx.fillText(ln, x, y + idx * lineHeight);
    });
    ctx.restore();
    return Math.max(0, finalLines.length - 1) * lineHeight;
  }

  /** 绘制片头画内 CAD 取景器框线（贴合真实视口四角，竖屏自动抬升底边避让播放控制栏，收束时平滑淡出交棒给 DOM HUD） */
  function drawViewfinderHUD(
    ctx: CanvasRenderingContext2D,
    t: number,
    frame: number,
    scNo: string,
    scTitle: string,
    accentCol: string,
    darkInk = false,
    alpha = 1.0,
  ): void {
    if (alpha <= 0.005) return;
    const ink = darkInk ? '#070709' : COL.paper;
    const inkDim = darkInk ? 'rgba(7, 7, 9, 0.48)' : 'rgba(236, 232, 225, 0.45)';
    const inkFaint = darkInk ? 'rgba(7, 7, 9, 0.12)' : 'rgba(236, 232, 225, 0.11)';
    const recCol = darkInk ? '#070709' : accentCol || COL.coral;

    if (isPortrait) {
      const left = 44;
      const right = W - 44;
      const top = 48;
      const bottom = H - 186;
      const boxW = right - left;
      const boxH = bottom - top;
      const midX = (left + right) * 0.5;
      const midY = (top + bottom) * 0.5;

      ctx.save();
      ctx.globalAlpha *= alpha;
      ctx.strokeStyle = inkFaint;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(left, top, boxW, boxH);

      const bLen = 28;
      ctx.strokeStyle = inkDim;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (const [cx, cy, sx, sy] of [
        [left, top, 1, 1],
        [right, top, -1, 1],
        [left, bottom, 1, -1],
        [right, bottom, -1, -1],
      ]) {
        ctx.moveTo(cx + sx * bLen, cy);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx, cy + sy * bLen);
      }
      ctx.stroke();

      drawCrosshair(ctx, midX, top, 10, inkDim, 1.5);
      drawCrosshair(ctx, midX, bottom, 10, inkDim, 1.5);
      drawCrosshair(ctx, left, midY, 10, inkDim, 1.5);
      drawCrosshair(ctx, right, midY, 10, inkDim, 1.5);

      ctx.save();
      ctx.translate(left + 22, top + 18);
      ctx.scale(0.088, 0.088);
      ctx.fillStyle = ink;
      ctx.fill(faviconPath);
      ctx.restore();

      drawTrackedText(ctx, L.hudStudio, left + 80, top + 40, {
        font: '600 22px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.8,
        color: ink,
      });

      drawTrackedText(ctx, payload.lang === 'zh' ? 'ZH-CN' : 'EN', right - 24, top + 40, {
        font: '600 21px "Menlo", "SF Mono", monospace',
        tracking: 2.8,
        color: inkDim,
        align: 'right',
      });

      const compactTitle = scTitle.length > 26 ? `${scTitle.slice(0, 25)}…` : scTitle;
      drawTrackedText(ctx, `SC.${scNo} // ${compactTitle}`, left + 24, bottom - 34, {
        font: '600 20px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.0,
        color: inkDim,
      });

      const sec = Math.floor(t);
      const ff = frame % 60;
      const tc = `00:00:${String(sec).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
      const tcRightX = right - 24;
      const tcW = drawTrackedText(ctx, tc, tcRightX, bottom - 34, {
        font: '600 22px "Menlo", "SF Mono", monospace',
        tracking: 2.2,
        color: ink,
        align: 'right',
      });

      ctx.fillStyle = recCol;
      ctx.beginPath();
      ctx.arc(tcRightX - tcW - 18, bottom - 34, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = recCol;
      ctx.fillRect(left, bottom - 2.5, boxW * clamp(t / TL.total), 5);
      ctx.restore();
      return;
    }

    const left = visX0 + 56;
    const right = visX0 + visW - 56;
    const top = visY0 + 44;
    const bottom = visY0 + visH - 44;
    const boxW = right - left;
    const boxH = bottom - top;
    const midX = (left + right) * 0.5;
    const midY = (top + bottom) * 0.5;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = inkFaint;
    ctx.lineWidth = 1;
    ctx.strokeRect(left, top, boxW, boxH);

    const bLen = 18;
    ctx.strokeStyle = inkDim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const [cx, cy, sx, sy] of [
      [left, top, 1, 1],
      [right, top, -1, 1],
      [left, bottom, 1, -1],
      [right, bottom, -1, -1],
    ]) {
      ctx.moveTo(cx + sx * bLen, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + sy * bLen);
    }
    ctx.stroke();

    drawCrosshair(ctx, midX, top, 7, inkDim, 1);
    drawCrosshair(ctx, midX, bottom, 7, inkDim, 1);
    drawCrosshair(ctx, left, midY, 7, inkDim, 1);
    drawCrosshair(ctx, right, midY, 7, inkDim, 1);

    ctx.save();
    ctx.translate(left + 16, top + 10);
    ctx.scale(0.048, 0.048);
    ctx.fillStyle = ink;
    ctx.fill(faviconPath);
    ctx.restore();

    drawTrackedText(ctx, L.hudStudio, left + 48, top + 22, {
      font: '600 11px "Menlo", "SF Mono", "PingFang SC", monospace',
      tracking: 2.4,
      color: ink,
    });

    if (boxW > 760) {
      drawTrackedText(ctx, `SC.${scNo} // ${scTitle}`, midX, top + 22, {
        font: '600 11px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.6,
        color: inkDim,
        align: 'center',
      });
    }

    drawTrackedText(ctx, payload.lang === 'zh' ? 'ZH-CN' : 'EN', right - 16, top + 22, {
      font: '600 10px "Menlo", "SF Mono", monospace',
      tracking: 2.2,
      color: inkDim,
      align: 'right',
    });

    drawTrackedText(ctx, L.hudFooterLeft, left + 16, bottom - 18, {
      font: '600 10px "Menlo", "SF Mono", "PingFang SC", monospace',
      tracking: 2.4,
      color: inkDim,
    });

    const sec = Math.floor(t);
    const ff = frame % 60;
    const tc = `00:00:${String(sec).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
    const tcRightX = right - 16;
    const tcW = drawTrackedText(ctx, tc, tcRightX, bottom - 18, {
      font: '600 11px "Menlo", "SF Mono", monospace',
      tracking: 2.0,
      color: ink,
      align: 'right',
    });

    ctx.fillStyle = recCol;
    ctx.beginPath();
    ctx.arc(tcRightX - tcW - 12, bottom - 18, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = recCol;
    ctx.fillRect(left, bottom - 1.5, boxW * clamp(t / TL.total), 3);
    ctx.restore();
  }

  /** 第一幕：手写签名 → 人物基因与爱好遥测 */
  function renderAct1(ctx: CanvasRenderingContext2D, t: number, frame: number, shaderState: ShaderState): void {
    const sigPhaseEnd = 1.0;
    const isFlashInvert = (frame >= 60 && frame <= 61) || (frame >= 96 && frame <= 97);

    if (isFlashInvert) {
      fillFullStage(ctx, frame >= 96 ? COL.coral : COL.paper);
      shaderState.bgOpacity = 0.0;
      shaderState.impact = 0.9;
    } else {
      shaderState.bgOpacity = 1.0;
    }

    const darkInk = isFlashInvert;
    const mainInk = darkInk ? COL.obsidian : COL.paper;
    const subInk = darkInk ? 'rgba(7,7,9,0.25)' : 'rgba(236,232,225,0.18)';

    const implodeP = invLerp(TL.t1 - 0.3, TL.t1, t);
    const implodeScale = lerp(1.0, 0.08, Ease.backIn(implodeP));
    const cx = W * 0.5;
    const cy = isPortrait ? H * 0.465 : H * 0.5;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(implodeScale, implodeScale);
    ctx.rotate(Ease.expoIn(implodeP) * 0.42);
    ctx.translate(-cx, -cy);

    const gridP = Ease.expoOut(invLerp(0.03, 0.48, t));
    ctx.strokeStyle = subInk;
    ctx.lineWidth = isPortrait ? 1.5 : 1;
    const gridCols = isPortrait ? 6 : 8;
    const gridHalfH = (isPortrait ? H * 0.34 : 450) * gridP;
    for (let i = 1; i < gridCols; i++) {
      const gx = lerp(cx, (W / gridCols) * i, gridP);
      ctx.beginPath();
      ctx.moveTo(gx, cy - gridHalfH);
      ctx.lineTo(gx, cy + gridHalfH);
      ctx.stroke();
    }
    const gridHalfW = (isPortrait ? W * 0.44 : 850) * gridP;
    ctx.beginPath();
    ctx.moveTo(cx - gridHalfW, cy);
    ctx.lineTo(cx + gridHalfW, cy);
    ctx.stroke();

    if (t < sigPhaseEnd) {
      const sigWrite = clamp((t - 0.04) / 0.82);
      const sigScale = lerp(0.94, 1.04, Ease.quadOut(t / sigPhaseEnd));

      if (sigWrite > 0.35) {
        ctx.save();
        const ghostAlpha = invLerp(0.35, 0.95, sigWrite) * 0.09;
        const gSc = (isPortrait ? 1.32 : 0.93) * sigScale;
        ctx.translate(cx - 237 * gSc, cy - 252 * gSc);
        ctx.scale(gSc, gSc);
        ctx.fillStyle = `rgba(240, 103, 76, ${ghostAlpha})`;
        ctx.fill(faviconPath);
        ctx.restore();
      }

      drawYadoSignature(ctx, cx, cy - (isPortrait ? 24 : 10), (isPortrait ? 760 : 520) * sigScale, sigWrite, {
        color: COL.paper,
        strokeWidth: 16,
        showPenTip: true,
        tipColor: COL.coral,
        tipScale: isPortrait ? 1.75 : 1.15,
      });

      ctx.save();
      ctx.globalAlpha = Ease.expoOut(invLerp(0.24, 0.78, t));
      drawTrackedText(ctx, L.productionCredit, cx, cy + (isPortrait ? 310 : 215), {
        font: isPortrait
          ? '600 26px "Menlo", "SF Mono", "PingFang SC", monospace'
          : '600 13px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: isPortrait ? 7.2 : 6.2,
        color: COL.coral,
        align: 'center',
      });
      ctx.restore();
    } else if (isPortrait) {
      const glyphs = ['Y', 'A', 'D', 'O'];
      const subSpan = (TL.t1 - sigPhaseEnd) / 4;
      const idx = clamp(Math.floor((t - sigPhaseEnd) / subSpan), 0, 3);
      const localP = clamp((t - sigPhaseEnd - idx * subSpan) / subSpan);
      const snap = Ease.springSnap(clamp(localP * 1.85));
      const ch = glyphs[idx];
      const prodAccent = payload.products[idx % payload.products.length]?.accent ?? COL.coral;
      const stepAccent = darkInk ? COL.obsidian : prodAccent;

      drawYadoSignature(ctx, cx, cy - 16, 860, 1.0, {
        color: darkInk ? 'rgba(7,7,9,0.08)' : 'rgba(236,232,225,0.07)',
        strokeWidth: 12,
      });

      const ringCY = cy - 14;
      const ringR = 360 * snap;
      ctx.save();
      ctx.strokeStyle = subInk;
      ctx.lineWidth = 2.2;
      ctx.setLineDash([10, 9]);
      ctx.beginPath();
      ctx.arc(cx, ringCY, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = stepAccent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      const a0 = -Math.PI * 0.5 + idx * 1.1;
      ctx.arc(cx, ringCY, ringR, a0, a0 + Math.PI * 0.76 * Ease.expoOut(localP));
      ctx.stroke();
      ctx.restore();

      const gw = lerp(380, 520, snap);
      const gh = lerp(660, 570, snap);
      drawGlyph(ctx, ch, cx, ringCY, gw, gh, {
        fill: darkInk ? 'rgba(7,7,9,0.12)' : 'rgba(236,232,225,0.11)',
        stroke: mainInk,
        lineWidth: 4.6,
      });

      drawBezierHandle(
        ctx,
        cx + gw * 0.5,
        ringCY - gh * 0.3,
        cx + gw * 0.5 - 88 * snap,
        ringCY - gh * 0.3 - 58 * snap,
        cx + gw * 0.5 + 88 * snap,
        ringCY - gh * 0.3 + 58 * snap,
        COL.volt,
        1.85,
      );

      /* 上段：人物身份与主张标签（纵向海报式居中排布） */
      const beatCopy = L.personaBeats[idx];
      drawTrackedText(ctx, beatCopy.role, cx, cy - 535, {
        font: '700 25px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 4.0,
        color: darkInk ? COL.obsidian : COL.chalkDim,
        align: 'center',
      });
      drawTrackedText(ctx, beatCopy.sub, cx, cy - 476, {
        font: '700 31px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.8,
        color: stepAccent,
        align: 'center',
      });
      ctx.fillStyle = stepAccent;
      ctx.fillRect(cx - 64, cy - 432, 128, 3.2);

      /* 下段：爱好图标徽章 + 四字步进指示格 */
      const hPath = hobbyPaths[idx % Math.max(1, hobbyPaths.length)];
      const hLabel = payload.hobbies[idx % Math.max(1, payload.hobbies.length)] ?? '';
      const hFont = '600 25px "Menlo", "SF Mono", "PingFang SC", monospace';
      const hTrack = 3.0;
      ctx.save();
      ctx.font = hFont;
      const chars = Array.from(hLabel);
      const labelW =
        chars.reduce((acc, c) => acc + ctx.measureText(c).width, 0) + Math.max(0, chars.length - 1) * hTrack;
      ctx.restore();

      const iconW = hPath ? 52 : 0;
      const pairGap = hPath ? 20 : 0;
      const pairStartX = cx - (iconW + pairGap + labelW) * 0.5;
      const hobbyY = cy + 462;

      if (hPath) {
        ctx.save();
        ctx.translate(pairStartX, hobbyY - 25);
        ctx.scale(2.08, 2.08);
        ctx.fillStyle = stepAccent;
        ctx.fill(hPath, 'evenodd');
        ctx.restore();
      }
      drawTrackedText(ctx, hLabel, pairStartX + iconW + pairGap, hobbyY, {
        font: hFont,
        tracking: hTrack,
        color: mainInk,
      });

      for (let k = 0; k < 4; k++) {
        const sx = cx - 198 + k * 132;
        const sy = cy + 578;
        if (k === idx) {
          ctx.fillStyle = stepAccent;
          ctx.fillRect(sx - 38, sy - 27, 76, 54);
        } else {
          ctx.strokeStyle = subInk;
          ctx.lineWidth = 1.6;
          ctx.strokeRect(sx - 38, sy - 27, 76, 54);
        }
        drawTrackedText(ctx, glyphs[k], sx, sy + 2, {
          font: '800 28px "Helvetica Neue", sans-serif',
          tracking: 0,
          color: k === idx ? (darkInk ? COL.paper : COL.obsidian) : mainInk,
          align: 'center',
        });
      }
    } else {
      const glyphs = ['Y', 'A', 'D', 'O'];
      const subSpan = (TL.t1 - sigPhaseEnd) / 4;
      const idx = clamp(Math.floor((t - sigPhaseEnd) / subSpan), 0, 3);
      const localP = clamp((t - sigPhaseEnd - idx * subSpan) / subSpan);
      const snap = Ease.springSnap(clamp(localP * 1.85));
      const ch = glyphs[idx];
      const prodAccent = payload.products[idx % payload.products.length]?.accent ?? COL.coral;
      const stepAccent = darkInk ? COL.obsidian : prodAccent;

      drawYadoSignature(ctx, W * 0.5, H * 0.5, 640, 1.0, {
        color: darkInk ? 'rgba(7,7,9,0.08)' : 'rgba(236,232,225,0.07)',
        strokeWidth: 12,
      });

      ctx.save();
      ctx.strokeStyle = subInk;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(W * 0.5, H * 0.5, 305 * snap, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = stepAccent;
      ctx.lineWidth = 3;
      ctx.beginPath();
      const a0 = -Math.PI * 0.5 + idx * 1.1;
      ctx.arc(W * 0.5, H * 0.5, 305 * snap, a0, a0 + Math.PI * 0.72 * Ease.expoOut(localP));
      ctx.stroke();
      ctx.restore();

      const gw = lerp(330, 470, snap);
      const gh = lerp(600, 510, snap);
      drawGlyph(ctx, ch, W * 0.5, H * 0.5, gw, gh, {
        fill: darkInk ? 'rgba(7,7,9,0.12)' : 'rgba(236,232,225,0.11)',
        stroke: mainInk,
        lineWidth: 3.2,
      });

      drawBezierHandle(
        ctx,
        W * 0.5 + gw * 0.5,
        H * 0.5 - gh * 0.3,
        W * 0.5 + gw * 0.5 - 60 * snap,
        H * 0.5 - gh * 0.3 - 40 * snap,
        W * 0.5 + gw * 0.5 + 60 * snap,
        H * 0.5 - gh * 0.3 + 40 * snap,
        COL.volt,
        1.15,
      );

      const beatCopy = L.personaBeats[idx];
      drawTrackedText(ctx, beatCopy.role, W * 0.5 + 350, H * 0.5 - 28, {
        font: '700 13px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.6,
        color: mainInk,
      });
      drawTrackedText(ctx, beatCopy.sub, W * 0.5 + 350, H * 0.5 + 4, {
        font: '600 13px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.0,
        color: stepAccent,
      });

      const hPath = hobbyPaths[idx % Math.max(1, hobbyPaths.length)];
      if (hPath) {
        ctx.save();
        ctx.translate(W * 0.5 - 535, H * 0.5 - 14);
        ctx.scale(1.12, 1.12);
        ctx.fillStyle = stepAccent;
        ctx.fill(hPath, 'evenodd');
        ctx.restore();
      }
      const hLabel = payload.hobbies[idx % Math.max(1, payload.hobbies.length)] ?? '';
      drawTrackedText(ctx, hLabel, W * 0.5 - 496, H * 0.5, {
        font: '600 11px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 1.8,
        color: darkInk ? COL.obsidian : COL.chalkDim,
      });

      for (let k = 0; k < 4; k++) {
        const sx = W * 0.5 - 120 + k * 80;
        const sy = H * 0.5 + 372;
        if (k === idx) {
          ctx.fillStyle = stepAccent;
          ctx.fillRect(sx - 22, sy - 15, 44, 30);
        }
        drawTrackedText(ctx, glyphs[k], sx, sy + 1, {
          font: '800 15px "Helvetica Neue", sans-serif',
          tracking: 0,
          color: k === idx ? (darkInk ? COL.paper : COL.obsidian) : mainInk,
          align: 'center',
        });
      }
    }

    ctx.restore();

    shaderState.sceneMode = 0.0;
    shaderState.rimColor = hexToNormRGB(COL.coral);
    shaderState.camZoom = 1.0 + Ease.expoIn(implodeP) * 2.2;
    drawViewfinderHUD(ctx, t, frame, '01', L.scenes.s1, COL.coral, darkInk);
  }

  /** 第二幕：芽豆系列产品快闪 + 预留片单圆环奇点 */
  function renderAct2(ctx: CanvasRenderingContext2D, t: number, frame: number, shaderState: ShaderState): void {
    const local = t - TL.t1;
    const prodsEnd = TL.nProd * TL.perProdDur;

    shaderState.sceneMode = 1.0;
    shaderState.bgOpacity = 1.0;

    if (local < prodsEnd) {
      const idx = clamp(Math.floor(local / TL.perProdDur), 0, TL.nProd - 1);
      const p = clamp((local - idx * TL.perProdDur) / TL.perProdDur);
      const prod = payload.products[idx];
      const isEven = idx % 2 === 0;

      shaderState.glyphIndex = prod.sdfShape || (isEven ? 1.0 : 2.0);
      shaderState.rimColor = hexToNormRGB(prod.accent);
      if (p < 0.15) shaderState.impact = (1 - p / 0.15) * 0.98;

      if (idx > 0 && p < 2.1 / (TL.perProdDur * FPS)) {
        fillFullStage(ctx, prod.accent);
        drawProductMark(
          ctx,
          prod,
          isPortrait ? W * 0.5 : isEven ? W * 0.5 - 140 : W * 0.5 + 130,
          isPortrait ? H * 0.43 : H * 0.5,
          isPortrait ? 680 : 540,
          1.0,
          {
            bodyColor: COL.obsidian,
            accentColor: COL.obsidian,
          },
        );
        drawViewfinderHUD(ctx, t, frame, '02', L.scenes.s2Flash(idx, prod.codename), COL.obsidian, true);
        return;
      }

      const wipe = Ease.expoOut(invLerp(0.14, 0.58, p));

      if (isPortrait) {
        const exitShift = Ease.expoIn(invLerp(0.85, 1.0, p)) * (isEven ? -220 : 220);
        const markCX = W * 0.5;
        const markCY = H * 0.335;
        const cardX = 92;
        const cardY = H * 0.545;
        const maxCardW = W - 184;

        ctx.save();
        ctx.translate(exitShift, 0);

        if (prod.linesStyle === 'hand') {
          for (let r = -2; r <= 2; r++) {
            if (r === 0) continue;
            drawHandInkRule(
              ctx,
              64,
              markCY + r * 140,
              W - 128,
              Ease.expoOut(clamp(p * 1.6 - Math.abs(r) * 0.12)),
              `${prod.accent}33`,
              2.0,
              r + 5 + idx,
            );
          }
          const bars = 26;
          const barSpan = 650;
          for (let b = 0; b < bars; b++) {
            const bx = markCX - barSpan * 0.5 + (b / (bars - 1)) * barSpan;
            const dist = Math.abs(b / bars - wipe);
            const amp =
              (18 + 74 * Math.exp(-dist * 6.5)) *
              Math.abs(Math.sin(t * 18.0 + b * 0.75)) *
              (1 - invLerp(0.76, 1.0, p));
            ctx.fillStyle = b / bars <= wipe ? prod.accent : 'rgba(236, 232, 225, 0.26)';
            ctx.fillRect(bx - 2.5, markCY + 272 - amp * 0.5, 5, Math.max(5, amp));
          }
        } else {
          const fineSpan = Ease.expoOut(p);
          ctx.strokeStyle = `${prod.accent}2e`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(markCX, 118);
          ctx.lineTo(markCX, 118 + (H - 360) * fineSpan);
          ctx.moveTo(64, markCY - 48);
          ctx.lineTo(64 + (W - 128) * fineSpan, markCY - 48);
          ctx.stroke();

          ctx.strokeStyle = `${prod.accent}a6`;
          ctx.lineWidth = 3.0;
          ctx.beginPath();
          ctx.moveTo(markCX - 375, markCY + 215);
          ctx.lineTo(markCX + 375, markCY - 235);
          ctx.stroke();
        }

        const markSize = lerp(700, 540, Ease.heavySlam(clamp(p * 2.1)));
        drawProductMark(ctx, prod, markCX, markCY, markSize * 1.12, wipe, {
          wireframeOnly: true,
          strokeColor: `${prod.accent}52`,
          lineWidth: 2.4,
        });
        drawProductMark(ctx, prod, markCX, markCY, markSize, wipe);

        /* 下半屏大字号产品海报卡 */
        const textIn = Ease.expoOut(invLerp(0.08, 0.42, p));
        ctx.globalAlpha = textIn;

        const statusFont = '700 22px "Menlo", "SF Mono", "PingFang SC", monospace';
        const statusTrack = 3.0;
        ctx.save();
        ctx.font = statusFont;
        const sChars = Array.from(prod.status);
        const statusTextW =
          sChars.reduce((acc, c) => acc + ctx.measureText(c).width, 0) + Math.max(0, sChars.length - 1) * statusTrack;
        ctx.restore();

        const chipW = statusTextW + 84;
        ctx.fillStyle = `${prod.accent}24`;
        ctx.strokeStyle = `${prod.accent}92`;
        ctx.lineWidth = 1.8;
        ctx.fillRect(cardX, cardY, chipW, 50);
        ctx.strokeRect(cardX, cardY, chipW, 50);
        ctx.fillStyle = prod.accent;
        ctx.beginPath();
        ctx.arc(cardX + 26, cardY + 25, 6.5, 0, Math.PI * 2);
        ctx.fill();
        drawTrackedText(ctx, prod.status, cardX + 48, cardY + 26, {
          font: statusFont,
          tracking: statusTrack,
          color: prod.accent,
        });

        ctx.font = '600 126px "New York", "Iowan Old Style", Georgia, serif';
        ctx.fillStyle = COL.chalk;
        ctx.fillText(prod.codename, cardX, cardY + 160);

        if (prod.linesStyle === 'hand') {
          drawHandInkRule(ctx, cardX, cardY + 196, 450, wipe, prod.accent, 4.4, 2 + idx);
        } else {
          ctx.fillStyle = prod.accent;
          ctx.fillRect(cardX, cardY + 194, 440 * wipe, 3.5);
        }

        drawTrackedText(ctx, prod.name, cardX, cardY + 252, {
          font:
            payload.lang === 'zh'
              ? '600 40px "PingFang SC", "Helvetica Neue", sans-serif'
              : '600 38px "New York", Georgia, serif',
          tracking: payload.lang === 'zh' ? 5.0 : 2.6,
          color: COL.paper,
        });

        const extraLoglineH = drawWrappedText(ctx, prod.logline, cardX, cardY + 318, maxCardW, 44, {
          font: '500 30px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
          color: 'rgba(236, 232, 225, 0.72)',
          maxLines: 2,
        });

        if (prod.stillFlash && wipe > 0.25) {
          const flashStr = prod.stillFlash.length > 34 ? `${prod.stillFlash.slice(0, 33)}…` : prod.stillFlash;
          drawTrackedText(ctx, flashStr, cardX, cardY + 382 + extraLoglineH, {
            font: '700 22px "Menlo", "SF Mono", "PingFang SC", monospace',
            tracking: 2.0,
            color: prod.accent,
          });
        }

        ctx.restore();
        drawViewfinderHUD(ctx, t, frame, '02', L.scenes.s2Flash(idx, prod.codename), prod.accent, false);
        return;
      }

      const exitShift = Ease.expoIn(invLerp(0.85, 1.0, p)) * (isEven ? -160 : 160);
      const markCX = isEven ? W * 0.5 - 145 : W * 0.5 + 145;
      const cardX = isEven ? W * 0.5 + 215 : 170;

      ctx.save();
      ctx.translate(exitShift, 0);

      if (prod.linesStyle === 'hand') {
        for (let r = -2; r <= 2; r++) {
          if (r === 0) continue;
          drawHandInkRule(
            ctx,
            130,
            H * 0.5 + r * 135,
            W - 260,
            Ease.expoOut(clamp(p * 1.6 - Math.abs(r) * 0.12)),
            `${prod.accent}2e`,
            1.3,
            r + 5 + idx,
          );
        }
        const bars = 26;
        for (let b = 0; b < bars; b++) {
          const bx = markCX - 260 + b * 20.8;
          const dist = Math.abs(b / bars - wipe);
          const amp =
            (12 + 52 * Math.exp(-dist * 6.5)) *
            Math.abs(Math.sin(t * 18.0 + b * 0.75)) *
            (1 - invLerp(0.76, 1.0, p));
          ctx.fillStyle = b / bars <= wipe ? prod.accent : 'rgba(236, 232, 225, 0.24)';
          ctx.fillRect(bx, H * 0.5 + 58 - amp * 0.5, 3, Math.max(3, amp));
        }
      } else {
        const fineSpan = Ease.expoOut(p);
        ctx.strokeStyle = `${prod.accent}26`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(markCX, 95);
        ctx.lineTo(markCX, 95 + (H - 190) * fineSpan);
        ctx.moveTo(120, H * 0.5 - 62);
        ctx.lineTo(120 + (W - 240) * fineSpan, H * 0.5 - 62);
        ctx.stroke();

        ctx.strokeStyle = `${prod.accent}99`;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(markCX - 330, H * 0.5 + 160);
        ctx.lineTo(markCX + 330, H * 0.5 - 230);
        ctx.stroke();
      }

      const markSize = lerp(700, 535, Ease.heavySlam(clamp(p * 2.1)));
      drawProductMark(ctx, prod, markCX, H * 0.5, markSize * 1.1, wipe, {
        wireframeOnly: true,
        strokeColor: `${prod.accent}48`,
        lineWidth: 1.5,
      });
      drawProductMark(ctx, prod, markCX, H * 0.5, markSize, wipe);

      const textIn = Ease.expoOut(invLerp(0.08, 0.42, p));
      ctx.globalAlpha = textIn;

      const chipW = Math.max(215, prod.status.length * 11 + 42);
      ctx.fillStyle = `${prod.accent}22`;
      ctx.strokeStyle = `${prod.accent}88`;
      ctx.lineWidth = 1.2;
      ctx.fillRect(cardX, H * 0.5 - 134, chipW, 28);
      ctx.strokeRect(cardX, H * 0.5 - 134, chipW, 28);
      ctx.fillStyle = prod.accent;
      ctx.beginPath();
      ctx.arc(cardX + 16, H * 0.5 - 120, 4, 0, Math.PI * 2);
      ctx.fill();
      drawTrackedText(ctx, prod.status, cardX + 30, H * 0.5 - 119, {
        font: '700 10px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.0,
        color: prod.accent,
      });

      ctx.font = '600 72px "New York", "Iowan Old Style", Georgia, serif';
      ctx.fillStyle = COL.chalk;
      ctx.fillText(prod.codename, cardX, H * 0.5 - 36);

      if (prod.linesStyle === 'hand') {
        drawHandInkRule(ctx, cardX, H * 0.5 - 12, 290, wipe, prod.accent, 3.0, 2 + idx);
      } else {
        ctx.fillStyle = prod.accent;
        ctx.fillRect(cardX, H * 0.5 - 13, 280 * wipe, 2);
      }

      drawTrackedText(ctx, prod.name, cardX, H * 0.5 + 22, {
        font:
          payload.lang === 'zh'
            ? '600 20px "PingFang SC", "Helvetica Neue", sans-serif'
            : '600 18px "New York", Georgia, serif',
        tracking: payload.lang === 'zh' ? 3.5 : 1.8,
        color: COL.paper,
      });

      drawTrackedText(ctx, prod.logline, cardX, H * 0.5 + 60, {
        font: '500 13px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif',
        tracking: 1.0,
        color: 'rgba(236, 232, 225, 0.65)',
      });

      if (prod.stillFlash && wipe > 0.25) {
        drawTrackedText(ctx, prod.stillFlash, cardX, H * 0.5 + 98, {
          font: '700 11px "Menlo", "SF Mono", "PingFang SC", monospace',
          tracking: 1.5,
          color: prod.accent,
        });
      }

      ctx.restore();
      drawViewfinderHUD(ctx, t, frame, '02', L.scenes.s2Flash(idx, prod.codename), prod.accent, false);
    } else {
      const p = clamp((local - prodsEnd) / TL.slatePortalDur);
      shaderState.glyphIndex = 3.0;
      shaderState.rimColor = hexToNormRGB(COL.coral);
      const diveScale = 1.0 + Ease.expoIn(invLerp(0.3, 1.0, p)) * 8.8;
      const portalCY = isPortrait ? H * 0.455 : H * 0.5;

      ctx.save();
      ctx.translate(W * 0.5, portalCY);
      ctx.scale(diveScale, diveScale);
      ctx.rotate(Ease.expoIn(p) * 0.32);

      const orbitNodes: { label: string; col: string; solid: boolean }[] = payload.products.map((pr) => ({
        label: pr.codename,
        col: pr.accent,
        solid: true,
      }));
      for (let r = 0; r < payload.reservedCount; r++) {
        orbitNodes.push({
          label: L.slateSlot(payload.products.length + r + 1),
          col: COL.chalkDim,
          solid: false,
        });
      }

      const totalNodes = orbitNodes.length;
      const orbitRX = isPortrait ? 340 : 440;
      const orbitRY = isPortrait ? 465 : 285;
      const pillW = isPortrait ? 244 : 152;
      const pillH = isPortrait ? 60 : 36;

      for (let i = 0; i < totalNodes; i++) {
        const nd = orbitNodes[i];
        const ang = -Math.PI * 0.75 + (i / totalNodes) * Math.PI * 2;
        const nx = Math.cos(ang) * orbitRX;
        const ny = Math.sin(ang) * orbitRY;
        ctx.save();
        ctx.strokeStyle = nd.col;
        ctx.lineWidth = (isPortrait ? 2.4 : 1.5) / Math.sqrt(diveScale);
        if (!nd.solid) ctx.setLineDash(isPortrait ? [8, 6] : [5, 4]);
        ctx.strokeRect(nx - pillW * 0.5, ny - pillH * 0.5, pillW, pillH);
        ctx.restore();

        if (diveScale < 3.2) {
          drawTrackedText(ctx, nd.label, nx, ny + 1, {
            font: isPortrait
              ? '700 22px "Menlo", "SF Mono", "PingFang SC", monospace'
              : '700 11px "Menlo", "SF Mono", "PingFang SC", monospace',
            tracking: isPortrait ? 2.6 : 1.8,
            color: nd.col,
            align: 'center',
          });
        }
      }

      const oSize = isPortrait ? 510 : 555;
      drawGlyph(ctx, 'O', 0, 0, oSize, oSize, { fill: COL.paper, stem: isPortrait ? 108 : 118 });
      ctx.restore();

      if (p < 0.58 && payload.reservedCount > 0) {
        drawTrackedText(ctx, L.slateMore(payload.reservedCount), W * 0.5, isPortrait ? H - 268 : H - 112, {
          font: isPortrait
            ? '700 24px "Menlo", "SF Mono", "PingFang SC", monospace'
            : '700 12px "Menlo", "SF Mono", "PingFang SC", monospace',
          tracking: isPortrait ? 4.2 : 3.6,
          color: COL.coral,
          align: 'center',
        });
      }

      shaderState.camZoom = 1.0 + Ease.expoIn(p) * 2.5;
      drawViewfinderHUD(ctx, t, frame, '02', L.scenes.s2Slate, COL.coral, false);
    }
  }

  /** 第三幕：守恒宽度可变矩阵与狭缝扫描波形 */
  function renderAct3(ctx: CanvasRenderingContext2D, t: number, frame: number, shaderState: ShaderState): void {
    const local = t - TL.t2;
    const dur = TL.t3 - TL.t2;
    const half = dur * 0.5;
    const isPhaseB = local >= half;

    const accents = payload.products.map((p) => p.accent);
    const c0 = hexToNormRGB(accents[0] ?? COL.coral);
    const c1 = hexToNormRGB(accents[1 % accents.length] ?? COL.glacier);

    shaderState.sceneMode = 2.0;
    shaderState.bgOpacity = 1.0;
    shaderState.morph = local / dur;
    shaderState.rimColor = lerpRGB(c0, c1, 0.5 + 0.5 * Math.sin(t * 2.4));

    if (Math.abs(local) < 0.08 || Math.abs(local - half) < 0.08) {
      shaderState.impact = 0.92;
    }

    if (!isPhaseB) {
      const enterP = Ease.expoOut(clamp(local / 0.28));

      if (isPortrait) {
        /* 竖屏满幅 4×2 瑞士海报可变字宽矩阵（YA / DO 双周期满高呼吸） */
        const padX = 64;
        const startX = padX;
        const startY = 136;
        const gridW = W - padX * 2;
        const gridH = H - 418;
        const rows = 4;
        const cols = 2;
        const gapX = 20;
        const gapY = 20;

        const rowWeights: number[] = [];
        let rowSum = 0;
        for (let r = 0; r < rows; r++) {
          const rw = 1.0 + 0.52 * Math.sin(t * 4.5 - r * 1.35);
          rowWeights.push(rw);
          rowSum += rw;
        }

        const availH = gridH - gapY * (rows - 1);
        const availW = gridW - gapX * (cols - 1);
        let curY = startY;

        for (let r = 0; r < rows; r++) {
          const rh = (rowWeights[r] / rowSum) * availH * enterP;
          const rowAccent = accents[r % accents.length] ?? COL.coral;
          const pair = r % 2 === 0 ? ['Y', 'A'] : ['D', 'O'];

          const colWeights: number[] = [];
          let colSum = 0;
          for (let c = 0; c < cols; c++) {
            const wave = Math.sin(t * 5.6 - c * 1.55 + r * 1.7);
            const wgt = Math.pow(1.15 + 0.85 * wave, 2.0) + 0.28;
            colWeights.push(wgt);
            colSum += wgt;
          }

          let curX = startX;
          for (let c = 0; c < cols; c++) {
            const cw = (colWeights[c] / colSum) * availW;
            const ch = pair[c];
            const cx = curX + cw * 0.5;
            const cy = curY + rh * 0.5;
            const ratio = cw / availW;

            if (ratio > 0.62) {
              ctx.fillStyle = rowAccent;
              ctx.fillRect(curX, curY, cw, rh);
              drawGlyph(ctx, ch, cx, cy, cw * 0.86, rh * 0.84, { fill: COL.obsidian });
            } else if ((r + c) % 3 === 1) {
              ctx.strokeStyle = 'rgba(236, 232, 225, 0.24)';
              ctx.lineWidth = 1.6;
              ctx.strokeRect(curX, curY, cw, rh);
              drawGlyph(ctx, ch, cx, cy, cw * 0.9, rh * 0.86, {
                stroke: rowAccent,
                lineWidth: 3.4,
              });
            } else {
              drawGlyph(ctx, ch, cx, cy, cw * 0.92, rh * 0.88, { fill: COL.paper });
            }
            curX += cw + gapX;
          }
          curY += rh + gapY;
        }
      } else {
        const gridW = 1680;
        const gridH = 810;
        const startX = (W - gridW) * 0.5;
        const startY = (H - gridH) * 0.5 + 4;
        const rows = 3;
        const gapX = 18;
        const gapY = 18;

        const rowWeights: number[] = [];
        let rowSum = 0;
        for (let r = 0; r < rows; r++) {
          const rw = 1.0 + 0.56 * Math.sin(t * 4.5 - r * 1.45);
          rowWeights.push(rw);
          rowSum += rw;
        }

        const word = ['Y', 'A', 'D', 'O'];
        let curY = startY;
        const availH = gridH - gapY * (rows - 1);

        for (let r = 0; r < rows; r++) {
          const rh = (rowWeights[r] / rowSum) * availH * enterP;
          const rowAccent = accents[r % accents.length] ?? COL.coral;
          const colWeights: number[] = [];
          let colSum = 0;
          for (let c = 0; c < 4; c++) {
            const wave = Math.sin(t * 5.8 - c * 1.25 + r * 1.65);
            const wgt = Math.pow(1.15 + 0.92 * wave, 2.2) + 0.22;
            colWeights.push(wgt);
            colSum += wgt;
          }

          const availW = gridW - gapX * 3;
          let curX = startX;

          for (let c = 0; c < 4; c++) {
            const cw = (colWeights[c] / colSum) * availW;
            const ch = word[(c + r) % 4];
            const cx = curX + cw * 0.5;
            const cy = curY + rh * 0.5;
            const ratio = cw / availW;

            if (ratio > 0.43) {
              ctx.fillStyle = rowAccent;
              ctx.fillRect(curX, curY, cw, rh);
              drawGlyph(ctx, ch, cx, cy, cw * 0.88, rh * 0.84, { fill: COL.obsidian });
            } else if ((r + c) % 3 === 1) {
              ctx.strokeStyle = 'rgba(236, 232, 225, 0.20)';
              ctx.lineWidth = 1;
              ctx.strokeRect(curX, curY, cw, rh);
              drawGlyph(ctx, ch, cx, cy, cw * 0.92, rh * 0.86, {
                stroke: rowAccent,
                lineWidth: 2.2,
              });
            } else {
              drawGlyph(ctx, ch, cx, cy, cw * 0.94, rh * 0.88, { fill: COL.paper });
            }
            curX += cw + gapX;
          }
          curY += rh + gapY;
        }
      }
    } else if (isPortrait) {
      /* 竖屏双层巨幅 YA / DO 狭缝扫描波形撕裂 */
      const subT = local - half;
      const bands = 36;
      const boxTop = 156;
      const boxH = H - 392;
      const bandH = boxH / bands;
      const wordW = W - 152;
      const cellW = wordW * 0.5;
      const baseLeft = (W - wordW) * 0.5;
      const deckH = boxH * 0.43;
      const deckY0 = boxTop + boxH * 0.265;
      const deckY1 = boxTop + boxH * 0.735;

      for (let b = 0; b < bands; b++) {
        const u = b / (bands - 1);
        const by = boxTop + b * bandH;
        const wave1 = Math.sin(u * 8.2 - subT * 10.2) * 118;
        const wave2 = Math.cos(u * 15.5 + subT * 6.4) * 30;
        const envelope = Math.sin(clamp(subT / half) * Math.PI * 0.85 + 0.15);
        const dx = (wave1 + wave2) * envelope;

        let fillCol: string | null = COL.paper;
        let strokeCol: string | null = null;
        if (dx > 96) fillCol = accents[0] ?? COL.coral;
        else if (dx < -96) fillCol = accents[1 % accents.length] ?? COL.glacier;
        else if (Math.abs(dx) > 74 && b % 2 === 0) {
          fillCol = null;
          strokeCol = accents[b % accents.length] ?? COL.coral;
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, by - 0.5, W, bandH + 1.0);
        ctx.clip();
        const topPair = ['Y', 'A'];
        const botPair = ['D', 'O'];
        for (let i = 0; i < 2; i++) {
          const lxTop = baseLeft + i * cellW + cellW * 0.5 + dx * (1 + (i - 0.5) * 0.2);
          const lxBot = baseLeft + i * cellW + cellW * 0.5 - dx * (0.92 + (0.5 - i) * 0.2);
          drawGlyph(ctx, topPair[i], lxTop, deckY0, cellW * 0.86, deckH, {
            fill: fillCol,
            stroke: strokeCol,
            lineWidth: 3.6,
          });
          drawGlyph(ctx, botPair[i], lxBot, deckY1, cellW * 0.86, deckH, {
            fill: fillCol,
            stroke: strokeCol,
            lineWidth: 3.6,
          });
        }
        ctx.restore();
      }

      const scanY = boxTop + ((subT * 0.95) % 1.0) * boxH;
      const scanCol = accents[0] ?? COL.coral;
      ctx.strokeStyle = scanCol;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(56, scanY);
      ctx.lineTo(W - 56, scanY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(7, 7, 9, 0.92)';
      ctx.fillRect(68, scanY - 46, 680, 38);
      ctx.fillStyle = scanCol;
      ctx.fillRect(80, scanY - 34, 14, 14);
      drawTrackedText(ctx, L.waveBadge(Math.round(scanY)), 108, scanY - 26, {
        font: '700 20px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 2.2,
        color: accents[1 % accents.length] ?? COL.glacier,
      });
    } else {
      const subT = local - half;
      const bands = 28;
      const boxTop = 150;
      const boxH = H - 300;
      const bandH = boxH / bands;
      const letters = ['Y', 'A', 'D', 'O'];
      const wordW = 1580;
      const cellW = wordW / 4;
      const baseLeft = (W - wordW) * 0.5;

      for (let b = 0; b < bands; b++) {
        const u = b / (bands - 1);
        const by = boxTop + b * bandH;
        const wave1 = Math.sin(u * 7.5 - subT * 10.2) * 115;
        const wave2 = Math.cos(u * 15.0 + subT * 6.4) * 28;
        const envelope = Math.sin(clamp(subT / half) * Math.PI * 0.85 + 0.15);
        const dx = (wave1 + wave2) * envelope;

        let fillCol: string | null = COL.paper;
        let strokeCol: string | null = null;
        if (dx > 94) fillCol = accents[0] ?? COL.coral;
        else if (dx < -94) fillCol = accents[1 % accents.length] ?? COL.glacier;
        else if (Math.abs(dx) > 74 && b % 2 === 0) {
          fillCol = null;
          strokeCol = accents[b % accents.length] ?? COL.coral;
        }

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, by - 0.4, W, bandH + 0.8);
        ctx.clip();
        for (let i = 0; i < 4; i++) {
          const lx = baseLeft + i * cellW + cellW * 0.5 + dx * (1 + (i - 1.5) * 0.14);
          drawGlyph(ctx, letters[i], lx, H * 0.5, cellW * 0.86, 620, {
            fill: fillCol,
            stroke: strokeCol,
            lineWidth: 2.4,
          });
        }
        ctx.restore();
      }

      const scanY = boxTop + ((subT * 0.95) % 1.0) * boxH;
      const scanCol = accents[0] ?? COL.coral;
      ctx.strokeStyle = scanCol;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(90, scanY);
      ctx.lineTo(W - 90, scanY);
      ctx.stroke();

      ctx.fillStyle = 'rgba(7, 7, 9, 0.92)';
      ctx.fillRect(100, scanY - 26, 370, 20);
      ctx.fillStyle = scanCol;
      ctx.fillRect(106, scanY - 20, 8, 8);
      drawTrackedText(ctx, L.waveBadge(Math.round(scanY)), 122, scanY - 15, {
        font: '700 10px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: 1.8,
        color: accents[1 % accents.length] ?? COL.glacier,
      });
    }

    drawViewfinderHUD(
      ctx,
      t,
      frame,
      '03',
      isPhaseB ? L.scenes.s3Wave : L.scenes.s3Matrix,
      (isPhaseB ? accents[1 % accents.length] : accents[0]) ?? COL.coral,
      false,
    );
  }

  /** 第四幕：主张满屏冲击 + 图腾宫格阵列 + 磁吸蓄力 */
  function renderAct4(ctx: CanvasRenderingContext2D, t: number, frame: number, shaderState: ShaderState): void {
    const local = t - TL.t3;
    const act4Dur = TL.t4 - TL.t3;
    const c1End = act4Dur * 0.182;
    const c2End = act4Dur * 0.364;
    const c3End = act4Dur * 0.727;
    shaderState.sceneMode = 3.0;

    if (local < c1End) {
      const p = local / c1End;
      shaderState.bgOpacity = 0.0;
      if (p < 0.18) shaderState.impact = 1.0;

      fillFullStage(ctx, COL.coral);

      if (isPortrait) {
        ctx.save();
        ctx.translate(W * 0.5, H * 0.48);
        ctx.rotate(-0.11 + p * 0.04);
        const sc = lerp(1.3, 1.06, Ease.expoOut(p));
        ctx.scale(sc, sc);
        drawGlyph(ctx, 'Y', -195, -265, 620, 760, { fill: COL.obsidian });
        drawGlyph(ctx, 'A', 195, 255, 640, 760, { fill: COL.obsidian });
        ctx.restore();

        const pillW = W - 136;
        ctx.fillStyle = COL.obsidian;
        ctx.fillRect(68, 152, pillW, 88);
        drawTrackedText(ctx, L.flood1, W * 0.5, 197, {
          font: '700 32px "PingFang SC", "Helvetica Neue", sans-serif',
          tracking: payload.lang === 'en' ? 3.2 : 4.6,
          color: COL.paper,
          align: 'center',
        });
      } else {
        ctx.save();
        ctx.translate(W * 0.5, H * 0.5);
        ctx.rotate(-0.13 + p * 0.05);
        const sc = lerp(1.34, 1.08, Ease.expoOut(p));
        ctx.scale(sc, sc);
        drawGlyph(ctx, 'Y', -390, 20, 740, 920, { fill: COL.obsidian });
        drawGlyph(ctx, 'A', 390, 20, 760, 920, { fill: COL.obsidian });
        ctx.restore();

        ctx.fillStyle = COL.obsidian;
        ctx.fillRect(110, 118, 550, 58);
        drawTrackedText(ctx, L.flood1, 136, 148, {
          font: '700 20px "PingFang SC", "Helvetica Neue", sans-serif',
          tracking: 3.8,
          color: COL.paper,
        });
      }

      drawViewfinderHUD(ctx, t, frame, '04', L.scenes.s4Persona, COL.obsidian, true);
    } else if (local < c2End) {
      const p = (local - c1End) / (c2End - c1End);
      shaderState.bgOpacity = 0.0;
      if (p < 0.18) shaderState.impact = 1.0;

      fillFullStage(ctx, COL.paper);

      ctx.fillStyle = COL.glacier;
      ctx.beginPath();
      ctx.arc(
        W * 0.52,
        isPortrait ? H * 0.48 : H * 0.5,
        (isPortrait ? 430 : 350) * Ease.springSnap(clamp(p * 1.8)),
        0,
        Math.PI * 2,
      );
      ctx.fill();

      if (isPortrait) {
        ctx.save();
        ctx.translate(W * 0.5, H * 0.48);
        ctx.rotate(0.09 - p * 0.035);
        const sc = lerp(1.28, 1.05, Ease.expoOut(p));
        ctx.scale(sc, sc);
        drawGlyph(ctx, 'D', -195, -255, 620, 750, { fill: COL.obsidian });
        drawGlyph(ctx, 'O', 195, 255, 620, 750, { stroke: COL.obsidian, lineWidth: 54 });
        ctx.restore();

        const pillW = W - 136;
        const pillY = H - 332;
        ctx.fillStyle = COL.obsidian;
        ctx.fillRect(68, pillY, pillW, 88);
        drawTrackedText(ctx, L.flood2, W * 0.5, pillY + 45, {
          font:
            payload.lang === 'en'
              ? '700 24px "Helvetica Neue", sans-serif'
              : '600 30px "PingFang SC", "Helvetica Neue", sans-serif',
          tracking: payload.lang === 'en' ? 2.2 : 3.4,
          color: COL.glacier,
          align: 'center',
        });
      } else {
        ctx.save();
        ctx.translate(W * 0.5, H * 0.5);
        ctx.rotate(0.1 - p * 0.04);
        const sc = lerp(1.3, 1.06, Ease.expoOut(p));
        ctx.scale(sc, sc);
        drawGlyph(ctx, 'D', -390, 0, 740, 900, { fill: COL.obsidian });
        drawGlyph(ctx, 'O', 390, 0, 740, 900, { stroke: COL.obsidian, lineWidth: 52 });
        ctx.restore();

        const pillW = payload.lang === 'en' ? 680 : 560;
        ctx.fillStyle = COL.obsidian;
        ctx.fillRect(W - 110 - pillW, H - 178, pillW, 58);
        drawTrackedText(ctx, L.flood2, W - 110 - pillW + 26, H - 148, {
          font: '600 18px "PingFang SC", "Helvetica Neue", sans-serif',
          tracking: payload.lang === 'en' ? 2.6 : 3.2,
          color: COL.glacier,
        });
      }

      drawViewfinderHUD(ctx, t, frame, '04', L.scenes.s4Manifesto, COL.obsidian, true);
    } else if (local < c3End) {
      const totemSpan = c3End - c2End;
      type TotemCell =
        | { kind: 'logo'; tag: string; bg: string; accent: string }
        | { kind: 'product'; prod: OpeningProductItem; tag: string; bg: string; accent: string }
        | { kind: 'reserved'; tag: string; bg: string; accent: string };

      const cells: TotemCell[] = [
        { kind: 'logo', tag: L.totemLogoTag, bg: COL.paper, accent: COL.coral },
        ...payload.products.map((pr, idx) => ({
          kind: 'product' as const,
          prod: pr,
          tag: `0${idx + 2} // ${pr.codename} · ${pr.name}`,
          bg: pr.accent,
          accent: pr.accent,
        })),
      ];
      if (payload.reservedCount > 0) {
        cells.push({
          kind: 'reserved',
          tag: L.slateTotemTag(cells.length + 1, payload.reservedCount),
          bg: COL.paper,
          accent: COL.coral,
        });
      }

      const totalCells = cells.length;
      const cols = isPortrait ? 2 : totalCells <= 4 ? 2 : 3;
      const rows = Math.ceil(totalCells / cols);

      const cellDur = totemSpan / totalCells;
      const step = clamp(Math.floor((local - c2End) / cellDur), 0, totalCells - 1);
      const sp = clamp((local - c2End - step * cellDur) / cellDur);

      shaderState.bgOpacity = 0.82;
      shaderState.rimColor = hexToNormRGB(cells[step].accent || COL.coral);
      if (sp < 0.24) shaderState.impact = 0.85;

      const padX = isPortrait ? 44 : 56;
      const topY = isPortrait ? 126 : 88;
      const botY = isPortrait ? H - 262 : H - 82;
      const qw = (W - padX * 2) / cols;
      const qh = (botY - topY) / rows;

      for (let q = 0; q < totalCells; q++) {
        const cell = cells[q];
        const colIdx = q % cols;
        const rowIdx = Math.floor(q / cols);
        const qx = padX + colIdx * qw;
        const qy = topY + rowIdx * qh;
        const cx = qx + qw * 0.5;
        const cy = qy + qh * 0.5 + (isPortrait ? 18 : 8);

        const isActive = q === step;
        const isDone = q < step;
        const gScale = isActive ? lerp(1.3, 1.0, Ease.expoOut(sp)) : 1.0;

        ctx.save();
        ctx.beginPath();
        ctx.rect(qx, qy, qw, qh);
        ctx.clip();

        if (isActive) {
          ctx.fillStyle = cell.bg;
          ctx.fillRect(qx, qy, qw, qh);
        } else if (isDone) {
          ctx.fillStyle = 'rgba(236, 232, 225, 0.045)';
          ctx.fillRect(qx, qy, qw, qh);
        }

        if (cell.kind === 'logo') {
          ctx.save();
          const fSc = (isPortrait ? 0.6 : 0.56) * gScale * (rows > 2 ? 0.75 : 1.0);
          ctx.translate(cx - 237.6 * fSc, cy - 253.5 * fSc);
          ctx.scale(fSc, fSc);
          ctx.fillStyle = isActive ? COL.obsidian : isDone ? COL.paper : 'rgba(236,232,225,0.18)';
          ctx.fill(faviconPath);
          ctx.restore();
        } else if (cell.kind === 'product') {
          const pSize = (isPortrait ? 340 : cols === 2 ? 345 : 275) * gScale;
          if (isActive) {
            drawProductMark(ctx, cell.prod, cx, cy, pSize, 1.0, {
              bodyColor: COL.obsidian,
              accentColor: cell.prod.slug === 'yadoi' ? '#3A5A70' : COL.paper,
            });
          } else if (isDone) {
            drawProductMark(ctx, cell.prod, cx, cy, pSize * 0.92, 1.0);
          } else {
            drawProductMark(ctx, cell.prod, cx, cy, pSize * 0.88, 1.0, {
              wireframeOnly: true,
              strokeColor: `${cell.prod.accent}52`,
              lineWidth: isPortrait ? 2.4 : 2.0,
            });
          }
        } else {
          const cardW = (isPortrait ? 350 : 280) * gScale;
          const cardH = (isPortrait ? 215 : 165) * gScale;
          ctx.save();
          ctx.strokeStyle = isActive ? COL.obsidian : 'rgba(236, 232, 225, 0.34)';
          ctx.lineWidth = isPortrait ? 2.8 : 2;
          ctx.setLineDash(isPortrait ? [11, 8] : [8, 6]);
          ctx.strokeRect(cx - cardW * 0.5, cy - cardH * 0.5, cardW, cardH);
          ctx.setLineDash([]);
          drawTrackedText(ctx, L.slateTotemCenter(payload.reservedCount), cx, cy - (isPortrait ? 18 : 12), {
            font: isPortrait
              ? '700 36px "Menlo", "SF Mono", "PingFang SC", monospace'
              : '700 26px "Menlo", "SF Mono", "PingFang SC", monospace',
            tracking: 3.0,
            color: isActive ? COL.obsidian : COL.paper,
            align: 'center',
          });
          drawTrackedText(ctx, L.slateTotemSub, cx, cy + (isPortrait ? 34 : 26), {
            font: isPortrait
              ? '600 19px "Menlo", "SF Mono", "PingFang SC", monospace'
              : '600 11px "Menlo", "SF Mono", "PingFang SC", monospace',
            tracking: isPortrait ? 2.4 : 2.5,
            color: isActive ? COL.obsidian : COL.coral,
            align: 'center',
          });
          ctx.restore();
        }

        ctx.strokeStyle = 'rgba(236, 232, 225, 0.22)';
        ctx.lineWidth = isPortrait ? 2.0 : 1.5;
        ctx.strokeRect(qx, qy, qw, qh);
        drawTrackedText(ctx, cell.tag, qx + 24, qy + (isPortrait ? 42 : 28), {
          font: isPortrait
            ? '700 20px "Menlo", "SF Mono", "PingFang SC", monospace'
            : '700 11px "Menlo", "SF Mono", "PingFang SC", monospace',
          tracking: isPortrait ? 1.6 : 2.0,
          color: isActive ? COL.obsidian : cell.accent,
        });
        ctx.restore();
      }

      drawViewfinderHUD(ctx, t, frame, '04', L.scenes.s4Totem(step, totalCells), cells[step].accent, false);
    } else {
      const p = clamp((local - c3End) / (act4Dur - c3End));
      const pull = Ease.expoInOut(p);
      shaderState.bgOpacity = 1.0;
      shaderState.camZoom = lerp(0.86, 1.35, Ease.expoIn(p));
      shaderState.rimColor = hexToNormRGB(COL.coral);

      const letters = ['Y', 'A', 'D', 'O'];
      const convCY = isPortrait ? H * 0.455 : H * 0.5;
      const startOffsets: [number, number][] = isPortrait
        ? [
            [-345, -520],
            [-140, 480],
            [140, -480],
            [345, 520],
          ]
        : [
            [-640, -220],
            [-220, 240],
            [220, -240],
            [640, 220],
          ];
      const targetXs = isPortrait ? [-315, -105, 105, 315] : [-450, -150, 150, 450];

      ctx.save();
      ctx.strokeStyle = p > 0.84 ? COL.paper : COL.coral;
      ctx.lineWidth = lerp(isPortrait ? 1.8 : 1, isPortrait ? 9.5 : 7, Ease.expoIn(p));
      ctx.beginPath();
      const beamHalf = lerp(isPortrait ? 90 : 120, isPortrait ? W * 0.46 : 880, Ease.expoIn(p));
      ctx.moveTo(W * 0.5 - beamHalf, convCY);
      ctx.lineTo(W * 0.5 + beamHalf, convCY);
      ctx.stroke();
      ctx.restore();

      const accents = payload.products.map((pr) => pr.accent);
      const endGW = isPortrait ? 184 : 260;
      const endGH = isPortrait ? 268 : 320;
      const startGW = isPortrait ? 156 : 190;
      const startGH = isPortrait ? 220 : 240;

      for (let i = 0; i < 4; i++) {
        const [ox, oy] = startOffsets[i];
        const gx = W * 0.5 + lerp(ox, targetXs[i], pull);
        const gy = convCY + lerp(oy, 0, pull);
        drawGlyph(ctx, letters[i], gx, gy, lerp(startGW, endGW, pull), lerp(startGH, endGH, pull), {
          stroke: accents[i % accents.length] ?? COL.coral,
          lineWidth: lerp(isPortrait ? 2.6 : 1.8, isPortrait ? 4.4 : 3.2, p),
        });
      }

      drawTrackedText(ctx, L.convergeCue, W * 0.5, convCY + (isPortrait ? 375 : 310), {
        font: isPortrait
          ? '700 26px "Menlo", "SF Mono", "PingFang SC", monospace'
          : '700 12px "Menlo", "SF Mono", "PingFang SC", monospace',
        tracking: isPortrait ? 6.0 : 5.0,
        color: COL.coral,
        align: 'center',
      });

      drawViewfinderHUD(ctx, t, frame, '04', L.scenes.s4Converge, COL.coral, false);
    }
  }

  /** 第五幕：YADO. 纪念碑定版 + 珊瑚橙手写签名加冕 + 系列生态居中条（不落遮幅，收束后直接常驻为首页第一屏） */
  function renderAct5(ctx: CanvasRenderingContext2D, t: number, frame: number, shaderState: ShaderState): void {
    const local = Math.max(0, t - TL.t4);
    const dur = Math.max(0.1, TL.total - TL.t4);

    shaderState.sceneMode = 4.0;
    shaderState.bgOpacity = 1.0;
    shaderState.morph = clamp(local / dur);
    shaderState.rimColor = hexToNormRGB(COL.coral);

    if (local < 0.36) {
      shaderState.impact = Math.pow(1.0 - local / 0.36, 1.8) * 1.15;
    }

    const dropFrame = Math.round(TL.t4 * FPS);
    if (frame === dropFrame && local < 0.05) {
      fillFullStage(ctx, COL.paper);
      return;
    }

    const shakeAmp = local < dur ? Math.exp(-local * 9.5) * 20.0 : 0.0;
    const shakeX = Math.sin(local * 95.0) * shakeAmp;
    const shakeY = Math.cos(local * 112.0) * shakeAmp * 0.7;
    const centerY = isPortrait ? H * 0.455 : H * 0.5 + 4;

    ctx.save();
    ctx.translate(shakeX, shakeY);

    for (let r = 0; r < 2; r++) {
      const rp = clamp((local - r * 0.12) / 1.15);
      if (rp > 0 && rp < 1) {
        ctx.strokeStyle =
          r === 0 ? `rgba(240, 103, 76, ${(1 - rp) * 0.58})` : `rgba(185, 217, 240, ${(1 - rp) * 0.45})`;
        ctx.lineWidth = lerp(isPortrait ? 9 : 7, 1.2, Ease.expoOut(rp));
        ctx.beginPath();
        ctx.arc(W * 0.5, centerY - 6, 120 + Ease.expoOut(rp) * (isPortrait ? 1080 : 860), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    const sigCrownP = clamp((local - 0.16) / 0.9);
    if (sigCrownP > 0.01) {
      drawYadoSignature(
        ctx,
        W * 0.5,
        isPortrait ? centerY - 285 : H * 0.5 - 262,
        isPortrait ? 256 : 178,
        sigCrownP,
        {
          color: COL.coral,
          strokeWidth: isPortrait ? 17 : 18,
        },
      );
    }

    const letters = ['Y', 'A', 'D', 'O'];
    const glyphW = isPortrait ? 184 : 248;
    const glyphH = isPortrait ? 268 : 308;
    const kerning = isPortrait
      ? lerp(72, 26, Ease.expoOut(clamp(local / 0.4)))
      : lerp(108, 40, Ease.expoOut(clamp(local / 0.4)));
    const dotGap = isPortrait ? 20 : 26;
    const dotSize = isPortrait ? 42 : 50;
    const totalLockupW = letters.length * glyphW + 3 * kerning + dotGap + dotSize;
    const startX = W * 0.5 - totalLockupW * 0.5;

    const guideAlpha = clamp(invLerp(0.18, 0.6, local));
    if (guideAlpha > 0.01) {
      const guideInset = isPortrait ? 56 : 140;
      ctx.strokeStyle = `rgba(236, 232, 225, ${(isPortrait ? 0.14 : 0.12) * guideAlpha})`;
      ctx.lineWidth = isPortrait ? 1.4 : 1;
      ctx.beginPath();
      ctx.moveTo(guideInset, centerY - glyphH * 0.5);
      ctx.lineTo(W - guideInset, centerY - glyphH * 0.5);
      ctx.moveTo(guideInset, centerY + glyphH * 0.5);
      ctx.lineTo(W - guideInset, centerY + glyphH * 0.5);
      ctx.stroke();
    }

    const accents = payload.products.map((pr) => pr.accent);
    for (let i = 0; i < 4; i++) {
      const stagger = clamp((local - i * 0.024) / 0.46);
      const s = lerp(1.36, 1.0, Ease.heavySlam(stagger));
      const gx = startX + i * (glyphW + kerning) + glyphW * 0.5;

      if (local < 0.32) {
        const off = (1 - local / 0.32) * (isPortrait ? 17 : 15);
        drawGlyph(ctx, letters[i], gx + off, centerY + off * 0.5, glyphW * s, glyphH * s, {
          fill: accents[i % accents.length] ?? COL.coral,
        });
      }
      drawGlyph(ctx, letters[i], gx, centerY, glyphW * s, glyphH * s, { fill: COL.chalk });
    }

    const dotPop = Ease.backOut(clamp((local - 0.14) / 0.34));
    const dotX = startX + 4 * glyphW + 3 * kerning + dotGap;
    const pulseT = TL.total - 0.72;
    const beatPulse = t <= TL.total ? 1.0 + 0.22 * Math.exp(-Math.pow((t - pulseT) * 10.0, 2)) : 1.0;
    const ds = dotSize * dotPop * beatPulse;
    ctx.fillStyle = COL.coral;
    ctx.fillRect(dotX, centerY + glyphH * 0.5 - ds, ds, ds);

    const subReveal = Ease.expoOut(invLerp(0.28, 0.88, local));
    if (subReveal > 0.01) {
      ctx.save();
      ctx.globalAlpha = subReveal;

      if (isPortrait) {
        /* 竖屏定版碑文：大字号分层出品署名 + 双层系列产品生态条 */
        const creditY = centerY + glyphH * 0.5 + 88;
        let nextRowY = creditY;

        if (payload.lang === 'en') {
          drawTrackedText(ctx, 'A YADO PRODUCTION  ·  INDIE DEVELOPER', W * 0.5, creditY, {
            font: '600 25px "Menlo", "SF Mono", monospace',
            tracking: lerp(6.8, 2.6, subReveal),
            color: COL.paper,
            align: 'center',
          });
          drawTrackedText(ctx, 'YADO.RUN', W * 0.5, creditY + 46, {
            font: '700 23px "Menlo", "SF Mono", monospace',
            tracking: lerp(11.0, 6.2, subReveal),
            color: COL.coral,
            align: 'center',
          });
          nextRowY = creditY + 122;
        } else {
          drawTrackedText(ctx, '芽豆出品  ·  独立开发  ·  YADO.RUN', W * 0.5, creditY, {
            font: '600 28px "Menlo", "SF Mono", "PingFang SC", monospace',
            tracking: lerp(9.5, 4.4, subReveal),
            color: COL.paper,
            align: 'center',
          });
          nextRowY = creditY + 86;
        }

        const itemFont = '600 25px "Menlo", "SF Mono", "PingFang SC", monospace';
        const itemTracking = 2.2;
        ctx.font = itemFont;

        const measureTracked = (str: string, trk: number): number => {
          const chs = Array.from(str);
          return chs.reduce((acc, c) => acc + ctx.measureText(c).width, 0) + Math.max(0, chs.length - 1) * trk;
        };

        const prodEntries = payload.products.map((pr) => {
          const label = `${pr.codename} ${pr.name}`;
          return { prod: pr, label, width: 52 + measureTracked(label, itemTracking) };
        });

        /* 每行最多排 2 款公开产品，后续新增产品时自动纵向换行 */
        const sepGap = 52;
        for (let i = 0; i < prodEntries.length; i += 2) {
          const rowSlice = prodEntries.slice(i, i + 2);
          const rowW =
            rowSlice.reduce((s, it) => s + it.width, 0) + Math.max(0, rowSlice.length - 1) * sepGap;
          let curX = W * 0.5 - rowW * 0.5;

          rowSlice.forEach((it, idx) => {
            drawProductMark(ctx, it.prod, curX + 20, nextRowY, 42, 1.0);
            drawTrackedText(ctx, it.label, curX + 52, nextRowY + 2, {
              font: itemFont,
              tracking: itemTracking,
              color: it.prod.accent,
            });
            curX += it.width;
            if (idx < rowSlice.length - 1) {
              drawTrackedText(ctx, '/', curX + sepGap * 0.5, nextRowY + 2, {
                font: '400 24px "Menlo", monospace',
                tracking: 0,
                color: COL.chalkDim,
                align: 'center',
              });
              curX += sepGap;
            }
          });
          nextRowY += 74;
        }

        if (payload.reservedCount > 0) {
          const rLabel = L.finalReservedChip(payload.reservedCount);
          const rFont = '600 23px "Menlo", "SF Mono", "PingFang SC", monospace';
          const rTrack = 3.2;
          ctx.font = rFont;
          const rW = measureTracked(rLabel, rTrack) + 56;
          const rH = 48;
          ctx.save();
          ctx.strokeStyle = 'rgba(236, 232, 225, 0.34)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 5]);
          ctx.strokeRect(W * 0.5 - rW * 0.5, nextRowY - rH * 0.5, rW, rH);
          ctx.restore();
          drawTrackedText(ctx, rLabel, W * 0.5, nextRowY + 1, {
            font: rFont,
            tracking: rTrack,
            color: COL.chalkDim,
            align: 'center',
          });
        }
      } else {
        const lineY = centerY + glyphH * 0.5 + 54;

        drawTrackedText(ctx, L.finalCreditLine, W * 0.5, lineY, {
          font: '600 13px "Menlo", "SF Mono", "PingFang SC", monospace',
          tracking: lerp(11.0, 4.4, subReveal),
          color: COL.paper,
          align: 'center',
        });

        const stripY = lineY + 42;
        const itemFont = '600 11px "Menlo", "SF Mono", "PingFang SC", monospace';
        const itemTracking = 1.8;
        ctx.font = itemFont;

        const measureTracked = (str: string, trk: number): number => {
          const chs = Array.from(str);
          return chs.reduce((acc, c) => acc + ctx.measureText(c).width, 0) + Math.max(0, chs.length - 1) * trk;
        };

        type StripItem =
          | { kind: 'prod'; prod: OpeningProductItem; label: string; width: number }
          | { kind: 'reserved'; label: string; width: number };

        const stripItems: StripItem[] = payload.products.map((pr) => {
          const label = `${pr.codename} ${pr.name}`;
          return { kind: 'prod', prod: pr, label, width: 26 + measureTracked(label, itemTracking) };
        });
        if (payload.reservedCount > 0) {
          const rLabel = L.finalReservedChip(payload.reservedCount);
          stripItems.push({ kind: 'reserved', label: rLabel, width: measureTracked(rLabel, itemTracking) + 20 });
        }

        const sepGap = 36;
        const totalStripW =
          stripItems.reduce((s, it) => s + it.width, 0) + Math.max(0, stripItems.length - 1) * sepGap;
        let curStripX = W * 0.5 - totalStripW * 0.5;

        stripItems.forEach((it, idx) => {
          if (it.kind === 'prod') {
            drawProductMark(ctx, it.prod, curStripX + 10, stripY, 22, 1.0);
            drawTrackedText(ctx, it.label, curStripX + 26, stripY + 1, {
              font: itemFont,
              tracking: itemTracking,
              color: it.prod.accent,
            });
          } else {
            ctx.save();
            ctx.strokeStyle = 'rgba(236, 232, 225, 0.30)';
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(curStripX, stripY - 11, it.width, 22);
            ctx.restore();
            drawTrackedText(ctx, it.label, curStripX + it.width * 0.5, stripY + 1, {
              font: itemFont,
              tracking: itemTracking,
              color: COL.chalkDim,
              align: 'center',
            });
          }
          curStripX += it.width;
          if (idx < stripItems.length - 1) {
            drawTrackedText(ctx, '/', curStripX + sepGap * 0.5, stripY + 1, {
              font: '400 11px "Menlo", monospace',
              tracking: 0,
              color: COL.chalkDim,
              align: 'center',
            });
            curStripX += sepGap;
          }
        });
      }

      ctx.restore();
    }

    ctx.restore();

    const hudFadeOut = 1.0 - Ease.cubicInOut(invLerp(TL.total - 0.55, TL.total - 0.05, t));
    drawViewfinderHUD(ctx, t, frame, '05', L.scenes.s5Premiere, COL.coral, false, hudFadeOut);
  }

  /** 根据真实容器宽高比切换「桌面横银幕母版」与「移动竖海报母版」，并同步 GPU 渲染缓冲 */
  function syncCanvasMetrics(): boolean {
    const cssW = Math.max(320, stageEl!.clientWidth || window.innerWidth);
    const cssH = Math.max(320, stageEl!.clientHeight || window.innerHeight);
    const aspect = cssW / cssH;

    const nextPortrait = aspect < 0.82;
    let nextStageW = LAND_W;
    let nextStageH = LAND_H;
    let nextBufW = LAND_W;
    let nextBufH = LAND_H;

    if (nextPortrait) {
      if (aspect <= PORT_BASE_W / PORT_MIN_H) {
        nextStageW = PORT_BASE_W;
        nextStageH = Math.round(PORT_BASE_W / aspect);
      } else {
        nextStageH = PORT_MIN_H;
        nextStageW = Math.round(PORT_MIN_H * aspect);
      }
      const dpr = Math.min(window.devicePixelRatio || 2, 2.5);
      nextBufH = Math.round(clamp(cssH * dpr, 1360, 1920));
      nextBufW = Math.max(540, Math.round(nextBufH * aspect));
    } else if (aspect >= LAND_W / LAND_H) {
      nextBufH = LAND_H;
      nextBufW = Math.round(LAND_H * aspect);
    } else {
      nextBufW = LAND_W;
      nextBufH = Math.round(LAND_W / aspect);
    }

    const changed =
      nextPortrait !== isPortrait ||
      nextStageW !== W ||
      nextStageH !== H ||
      nextBufW !== bufW ||
      nextBufH !== bufH ||
      (glCanvas !== null && glCanvas.width !== nextBufW);

    isPortrait = nextPortrait;
    W = nextStageW;
    H = nextStageH;
    bufW = nextBufW;
    bufH = nextBufH;
    artScale = Math.min(bufW / W, bufH / H);
    artOffX = (bufW - W * artScale) * 0.5;
    artOffY = (bufH - H * artScale) * 0.5;
    visX0 = -artOffX / artScale;
    visY0 = -artOffY / artScale;
    visW = bufW / artScale;
    visH = bufH / artScale;

    if (glCanvas && (glCanvas.width !== bufW || glCanvas.height !== bufH)) {
      glCanvas.width = bufW;
      glCanvas.height = bufH;
    }
    if (typoCanvas && (typoCanvas.width !== bufW || typoCanvas.height !== bufH)) {
      typoCanvas.width = bufW;
      typoCanvas.height = bufH;
    }
    return changed;
  }

  /** 动态初始化 WebGL2 画布与离屏 2D 排版画布 */
  function ensureGpuContext(): boolean {
    if (glCanvas && ctx2d) {
      syncCanvasMetrics();
      return true;
    }

    glCanvas = document.createElement('canvas');
    glCanvas.className = 'opening__canvas';
    stageEl!.appendChild(glCanvas);

    typoCanvas = document.createElement('canvas');
    syncCanvasMetrics();

    ctx2d = typoCanvas.getContext('2d');
    if (!ctx2d) return false;

    gl = glCanvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
    if (!gl) return true;

    /** 画布已被锁定为 webgl2，getContext('2d') 会返回 null：着色器失败时换一块新画布走 2D 回退 */
    const fallBackTo2d = (): boolean => {
      const fresh = document.createElement('canvas');
      fresh.className = 'opening__canvas';
      fresh.width = bufW;
      fresh.height = bufH;
      glCanvas?.replaceWith(fresh);
      glCanvas = fresh;
      gl = null;
      glProg = null;
      typoTex = null;
      return true;
    };

    const compile = (type: number, src: string): WebGLShader | null => {
      const s = gl!.createShader(type);
      if (!s) return null;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      return gl!.getShaderParameter(s, gl!.COMPILE_STATUS) ? s : null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return fallBackTo2d();

    glProg = gl.createProgram();
    if (!glProg) return fallBackTo2d();
    gl.attachShader(glProg, vs);
    gl.attachShader(glProg, fs);
    gl.linkProgram(glProg);
    if (!gl.getProgramParameter(glProg, gl.LINK_STATUS)) return fallBackTo2d();

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(glProg, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    typoTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, typoTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    glUniforms = {};
    for (const name of [
      'u_typoTex',
      'u_res',
      'u_time',
      'u_sceneMode',
      'u_glyphIndex',
      'u_morph',
      'u_impact',
      'u_bgOpacity',
      'u_camZoom',
      'u_rimColor',
    ]) {
      glUniforms[name] = gl.getUniformLocation(glProg, name);
    }
    return true;
  }

  /** 将当前 typoCanvas 上传至 WebGL 纹理 */
  function uploadTypoTexture(): void {
    if (!gl || !typoTex || !typoCanvas) return;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, typoTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, typoCanvas);
  }

  /** 仅执行 WebGL 着色器绘制（首屏常驻态每帧只跑一次全屏三角形，不重绘 2D 也不重传纹理） */
  function drawGlFrame(shaderTime: number, shaderState: ShaderState): void {
    if (gl && glProg && typoTex) {
      gl.viewport(0, 0, bufW, bufH);
      gl.useProgram(glProg);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, typoTex);

      gl.uniform1i(glUniforms.u_typoTex, 0);
      gl.uniform2f(glUniforms.u_res, bufW, bufH);
      gl.uniform1f(glUniforms.u_time, shaderTime);
      gl.uniform1f(glUniforms.u_sceneMode, shaderState.sceneMode);
      gl.uniform1f(glUniforms.u_glyphIndex, shaderState.glyphIndex);
      gl.uniform1f(glUniforms.u_morph, shaderState.morph);
      gl.uniform1f(glUniforms.u_impact, shaderState.impact);
      gl.uniform1f(glUniforms.u_bgOpacity, shaderState.bgOpacity);
      gl.uniform1f(glUniforms.u_camZoom, shaderState.camZoom);
      gl.uniform3fv(glUniforms.u_rimColor, shaderState.rimColor);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else if (glCanvas && typoCanvas) {
      const fallback2d = glCanvas.getContext('2d');
      fallback2d?.clearRect(0, 0, bufW, bufH);
      fallback2d?.drawImage(typoCanvas, 0, 0);
    }
  }

  /** 首屏常驻态的固定着色器参数（第五幕双环黑曜石雕塑） */
  const idleShaderState: ShaderState = {
    sceneMode: 4.0,
    glyphIndex: 0.0,
    morph: 1.0,
    impact: 0.0,
    bgOpacity: 1.0,
    camZoom: 1.0,
    rimColor: hexToNormRGB(COL.coral),
  };

  /** 一次性烘焙第五幕最终定版 2D 画面并上传到 GPU 纹理 */
  function bakeSettledHeroTypo(): void {
    if (!ctx2d || !typoCanvas) return;
    ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    ctx2d.clearRect(0, 0, bufW, bufH);
    ctx2d.setTransform(artScale, 0, 0, artScale, artOffX, artOffY);
    renderAct5(ctx2d, TL.total + 1.0, TL.totalFrames, idleShaderState);
    uploadTypoTexture();
  }

  /** 渲染播放时间线上指定秒数的完整帧画面 */
  function renderAtTime(timeSec: number): void {
    if (!ctx2d || !typoCanvas) return;
    const t = clamp(timeSec, 0, TL.total - 0.0001);
    const frame = clamp(Math.floor(t * FPS + 1e-5), 0, TL.totalFrames - 1);

    ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    ctx2d.clearRect(0, 0, bufW, bufH);
    ctx2d.setTransform(artScale, 0, 0, artScale, artOffX, artOffY);

    const shaderState: ShaderState = {
      sceneMode: 0.0,
      glyphIndex: 0.0,
      morph: 0.0,
      impact: 0.0,
      bgOpacity: 1.0,
      camZoom: 1.0,
      rimColor: hexToNormRGB(COL.coral),
    };

    if (t < TL.t1) renderAct1(ctx2d, t, frame, shaderState);
    else if (t < TL.t2) renderAct2(ctx2d, t, frame, shaderState);
    else if (t < TL.t3) renderAct3(ctx2d, t, frame, shaderState);
    else if (t < TL.t4) renderAct4(ctx2d, t, frame, shaderState);
    else renderAct5(ctx2d, t, frame, shaderState);

    uploadTypoTexture();
    drawGlFrame(t, shaderState);
  }

  /** 更新悬浮控制条状态 */
  function syncHudControls(): void {
    if (fillEl) fillEl.style.width = `${((currentTime / TL.total) * 100).toFixed(2)}%`;
    if (timeEl) timeEl.textContent = `${currentTime.toFixed(2).padStart(5, '0')}s / ${TL.total.toFixed(2)}s`;
    if (muteBtn) {
      muteBtn.textContent = audio.muted ? payload.ui.soundOff : payload.ui.soundOn;
      muteBtn.classList.toggle('is-on', !audio.muted);
    }
  }

  /** 判断首屏镜头是否处于可见滚动区间（滚出首屏后立即停帧省电） */
  function shouldRunIdleLoop(): boolean {
    if (playing || !settled) return false;
    if (document.hidden || reducedMotionQuery.matches) return false;
    return window.scrollY <= window.innerHeight * 0.78;
  }

  /** 首屏常驻态轻量化 3D 双环悬浮帧循环 */
  function idleTick(now: number): void {
    if (!shouldRunIdleLoop()) {
      rafId = 0;
      return;
    }
    if (!lastRAF) lastRAF = now;
    const dt = Math.min(0.05, (now - lastRAF) / 1000);
    lastRAF = now;

    idleTime += dt;
    drawGlFrame(idleTime, idleShaderState);
    rafId = requestAnimationFrame(idleTick);
  }

  /** 根据滚动位置与标签页可见性自动启停首屏 3D 悬浮循环 */
  function syncIdleLoop(): void {
    if (playing) return;
    if (shouldRunIdleLoop()) {
      if (!rafId) {
        lastRAF = 0;
        rafId = requestAnimationFrame(idleTick);
      }
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  /** 绑定/解绑跳过交互事件 */
  function attachSkipListeners(): void {
    window.addEventListener('wheel', onWheelOrTouch, { passive: true });
    window.addEventListener('touchmove', onWheelOrTouch, { passive: true });
    window.addEventListener('keydown', onKeyDown);
  }

  function detachSkipListeners(): void {
    window.removeEventListener('wheel', onWheelOrTouch);
    window.removeEventListener('touchmove', onWheelOrTouch);
    window.removeEventListener('keydown', onKeyDown);
  }

  /** 收束或跳过片头：不关闭画布，无缝定格为首页第一屏（Shot 01）并解锁滚动 */
  function settleAsHero(startShaderTime = TL.total): void {
    playing = false;
    settled = true;
    detachSkipListeners();
    audio.suspend();

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    root.dataset.opening = 'skip';

    if (!ensureGpuContext()) return;
    idleTime = startShaderTime;
    bakeSettledHeroTypo();
    drawGlFrame(idleTime, idleShaderState);
    syncIdleLoop();
  }

  function onWheelOrTouch(): void {
    if (playing) settleAsHero(TL.total);
  }

  function onKeyDown(e: KeyboardEvent): void {
    if (!playing) return;
    if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      settleAsHero(TL.total);
    }
  }

  /** 主播放帧循环：播满 15.00s 后无缝衔接为首页第一屏 */
  function tick(now: number): void {
    if (!playing) return;
    try {
      if (!lastRAF) lastRAF = now;
      const dt = Math.min(0.05, (now - lastRAF) / 1000);
      lastRAF = now;

      currentTime += dt;
      if (currentTime >= TL.total) {
        currentTime = TL.total;
        syncHudControls();
        settleAsHero(TL.total);
        return;
      }

      audio.update(currentTime, TL);
      renderAtTime(currentTime);
      syncHudControls();
      rafId = requestAnimationFrame(tick);
    } catch (err) {
      // 播放中任何异常都不能把首页锁在 overflow:hidden 的全黑首屏：尽量收束为首屏，至少解锁滚动
      console.error(err);
      try {
        settleAsHero(TL.total);
      } catch (settleErr) {
        console.error(settleErr);
        root.dataset.opening = 'skip';
      }
    }
  }

  /** 启动 15 秒开场短片（withSound = true 用于用户主动点击 HUD「重播片头」） */
  function startOpening(withSound: boolean): void {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    settled = false;
    root.dataset.opening = 'active';

    if (!ensureGpuContext()) {
      root.dataset.opening = 'skip';
      return;
    }

    currentTime = 0;
    lastRAF = 0;
    audio.resetCycle();
    if (withSound) {
      audio.muted = false;
      audio.init();
      audio.setMuted(false);
    } else {
      audio.muted = true;
    }

    playing = true;
    renderAtTime(0);
    syncHudControls();
    attachSkipListeners();

    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(tick);
  }

  /** 播放过程中点击控制条之外的舞台区域，直接跳至第五幕首屏定版态 */
  overlayEl.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-opening-controls]')) return;
    if (playing) settleAsHero(TL.total);
  });

  skipBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    settleAsHero(TL.total);
  });

  muteBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    audio.init();
    audio.setMuted(!audio.muted);
    syncHudControls();
  });

  /** 监听 HUD 右上角「重播片头」按钮 */
  document.querySelectorAll<HTMLElement>('[data-opening-replay]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      startOpening(true);
    });
  });

  /** 监听滚动、窗口尺寸与标签页切换：滚离首屏即停帧省电，窗口缩放自动重适配画幅 */
  window.addEventListener('scroll', syncIdleLoop, { passive: true });
  document.addEventListener('visibilitychange', syncIdleLoop);
  reducedMotionQuery.addEventListener('change', syncIdleLoop);
  window.addEventListener(
    'resize',
    () => {
      if (!glCanvas || !ctx2d) return;
      const resized = syncCanvasMetrics();
      if (!resized) return;
      if (playing) {
        renderAtTime(currentTime);
      } else if (settled) {
        bakeSettledHeroTypo();
        drawGlFrame(idleTime, idleShaderState);
      }
    },
    { passive: true },
  );

  /** 会话首次进入首页：自动从第一幕播到第五幕并留在首屏；其余情况直接展示第五幕定版首屏 */
  if (root.dataset.opening === 'active') {
    startOpening(false);
  } else {
    settleAsHero(TL.total);
  }
}
