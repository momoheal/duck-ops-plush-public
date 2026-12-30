// 低多边形枪械程序化模型（移植自用户搭建的「Dark Ops 低多边形枪械展厅」）。
// 所有模型：+X 为枪口方向，Y 向上，单位约为“米”；调用 buildGunModel(id) 得到 { group, muzzle, spin }。
// 源建模代码为原样移植，使用宽松类型（ts-nocheck）以保留原有几何细节。
// @ts-nocheck
import * as THREE from 'three';
import { isToy } from './plush-toys';
import { toyModel } from './plush-toy-model';
import { LASER_WEAPONS, WEAPONS } from './data';
import { gearMods, type TuneType } from './warehouse';

export interface GunModel {
  group: THREE.Group;
  muzzle?: THREE.Object3D;
  spin?: THREE.Group;
}

const GUN_COLORS: Record<string, string> = {
  pistol: '#2b2b2e', smg: '#303338', mp9: '#33373d', shotgun: '#5a3d26',
  rifle: '#3a3f36', ak: '#4a3324', sniper: '#4a5a3a', dmr: '#3c4631',
  chicago: '#343551', lmg: '#2f3230', frostmp9: '#7fd8ef', m4legend: '#8e5bd6',
  awmlegend: '#c0392b', minigun: '#6b4a1e', ironbreaker: '#8f1d1d',
  rpg: '#4d5238', aa12: '#2d5a52', hk416: '#2f3d4a', barrett: '#5a5f45',
  dusthowl: '#c99a4e', sphinxshot: '#8a6b3a', teddy: '#e8a7b8', carnage: '#7fc4d8',
  cookie_smg: '#c97b3e', wheat_revolver: '#d9a23b', blacksail_shotgun: '#1c273b',
  ironhook_rifle: '#29687c', furnace_rifle: '#2d292a', brood_carbine: '#2e755c',
  ace_vulcan: '#b82924', radar_sniper: '#dce8ee', king_scepter: '#52287a',
};

/* ============ 建模工具 ============ */
      var _matCache = {};
      function mat(color, rough, metal, extra) {
        var k = color + "|" + rough + "|" + metal + "|" + (extra ? JSON.stringify(extra) : "");
        if (_matCache[k]) return _matCache[k];
        var o = { color: new THREE.Color(color), roughness: rough, metalness: metal, flatShading: true };
        if (extra) for (var p in extra) o[p] = extra[p];
        var m = new THREE.MeshStandardMaterial(o);
        _matCache[k] = m;
        return m;
      }
      function shade(hex, f) {
        var c = new THREE.Color(hex);
        c.multiplyScalar(f);
        return "#" + c.getHexString();
      }
      /* 零件登记：记录原位与分解方向 */
      function reg(mesh, ex, ey, ez) {
        mesh.userData.home = mesh.position.clone();
        mesh.userData.exp = new THREE.Vector3(ex || 0, ey || 0, ez || 0);
        mesh.castShadow = true;
        return mesh;
      }
      function B(parent, w, h, d, color, x, y, z, o) {
        o = o || {};
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
          o.mat || mat(color, o.rough != null ? o.rough : 0.62, o.metal != null ? o.metal : 0.35));
        m.position.set(x, y, z);
        if (o.rx) m.rotation.x = o.rx;
        if (o.ry) m.rotation.y = o.ry;
        if (o.rz) m.rotation.z = o.rz;
        parent.add(m);
        return reg(m, o.ex, o.ey, o.ez);
      }
      /* 圆柱：默认沿 X 轴（枪管方向） */
      function CY(parent, r1, r2, len, color, x, y, z, o) {
        o = o || {};
        var m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, len, o.seg || 10),
          o.mat || mat(color, o.rough != null ? o.rough : 0.5, o.metal != null ? o.metal : 0.55));
        m.position.set(x, y, z);
        m.rotation.z = Math.PI / 2;
        if (o.rx) m.rotation.x = o.rx;
        if (o.ry) m.rotation.y = o.ry;
        if (o.rz) m.rotation.z = Math.PI / 2 + o.rz;
        if (o.axis === "y") m.rotation.set(0, 0, 0);
        if (o.axis === "z") m.rotation.set(Math.PI / 2, 0, 0);
        parent.add(m);
        return reg(m, o.ex, o.ey, o.ez);
      }
      function CO(parent, r, h, color, x, y, z, o) {
        o = o || {};
        var m = new THREE.Mesh(new THREE.ConeGeometry(r, h, o.seg || 10),
          o.mat || mat(color, 0.55, 0.4));
        m.position.set(x, y, z);
        m.rotation.z = -Math.PI / 2; /* 尖朝 +X */
        if (o.rz != null) m.rotation.z = o.rz;
        if (o.rx) m.rotation.x = o.rx;
        parent.add(m);
        return reg(m, o.ex, o.ey, o.ez);
      }
      var STEEL = "#777d84", DARKMETAL = "#1d1e20", BLACKPOLY = "#26282b";

      /* 通用零件：握把（向后倾）、扳机护圈、前倾弹匣、瞄具 */
      function grip(g, x, y, color, len) {
        var grp = new THREE.Group(); grp.position.set(x, y, 0); g.add(grp);
        B(grp, 0.17, len || 0.52, 0.2, color, 0, -(len || 0.52) / 2 + 0.04, 0, { rz: -0.32, ey: -0.7 });
        return grp;
      }
      function triggerGuard(g, x, y, color) {
        B(g, 0.3, 0.05, 0.06, color, x, y, 0, { ey: -0.4 });
        B(g, 0.05, 0.16, 0.05, color, x - 0.13, y + 0.08, 0, { ey: -0.4 });
        B(g, 0.05, 0.15, 0.05, shade(color, 0.8), x + 0.02, y + 0.09, 0, { rz: 0.25, ey: -0.4 });
      }
      /* 弹匣：贴合机匣近竖直下插，只留极轻微前倾；弧形弹匣靠分段顺弧呈现弯曲，
         倾角不随匣长放大，长弹匣也不会看着斜插 */
      function magFwd(g, x, y, len, w, color, curve) {
        var grp = new THREE.Group(); grp.position.set(x, y, 0); grp.rotation.z = curve ? 0.05 : 0.03; g.add(grp);
        grp.name = 'factory-magazine';
        reg(grp, 0.1, -1, 0);
        if (curve) {
          B(grp, w, len * 0.55, w * 1.15, color, 0, -len * 0.27, 0, {});
          var low = new THREE.Group(); low.position.set(0.01, -len * 0.52, 0); low.rotation.z = 0.07; grp.add(low);
          B(low, w * 0.96, len * 0.55, w * 1.1, shade(color, 0.92), 0, -len * 0.26, 0, {});
          B(low, w * 1.05, 0.07, w * 1.2, shade(color, 0.7), 0.01, -len * 0.55, 0, {});
        } else {
          B(grp, w, len, w * 1.15, color, 0, -len / 2, 0, {});
          B(grp, w * 1.08, 0.07, w * 1.25, shade(color, 0.7), 0, -len - 0.02, 0, {});
        }
        return grp;
      }
      function scopeTube(g, x, y, len, r, color, ex) {
        var grp = new THREE.Group(); grp.position.set(x, y, 0); g.add(grp); reg(grp, 0, 1, 0);
        grp.name = 'factory-optic';
        CY(grp, r, r, len, color, 0, 0, 0, { seg: 12 });
        CY(grp, r * 1.35, r * 1.35, len * 0.22, shade(color, 0.8), -len * 0.36, 0, 0, { seg: 12 });
        CY(grp, r * 1.2, r * 1.2, len * 0.16, shade(color, 0.8), len * 0.4, 0, 0, { seg: 12 });
        CY(grp, r * 0.7, r * 0.7, 0.03, "#9fd4e8", len * 0.49, 0, 0, { seg: 12, mat: mat("#9fd4e8", 0.15, 0.1, { emissive: 0x2a4a5a }) });
        B(grp, 0.07, 0.16, 0.07, shade(color, 0.75), -len * 0.22, -r - 0.06, 0, {});
        B(grp, 0.07, 0.16, 0.07, shade(color, 0.75), len * 0.22, -r - 0.06, 0, {});
        return grp;
      }
      function bipod(g, x, y, color) {
        const up = new THREE.Vector3(0, 1, 0);
        [-1, 1].forEach(function (s) {
          const hinge = new THREE.Vector3(x, y - .01, s * .10);
          const foot = new THREE.Vector3(x + .14, y - .65, s * .51);
          const direction = hinge.clone().sub(foot);
          const center = hinge.clone().lerp(foot, .5);
          const leg = B(g, .062, direction.length(), .062, color, center.x, center.y, center.z, { ey: -.6, ez: s * .5 });
          leg.name = 'bipod-leg';
          leg.quaternion.setFromUnitVectors(up, direction.normalize());
          B(g, .15, .045, .12, shade(color, .8), foot.x, foot.y - .01, foot.z, { ey: -.6, ez: s * .5 }).name = 'bipod-foot';
        });
        B(g, 0.12, 0.1, 0.3, shade(color, 0.8), x, y + 0.02, 0, { ey: -0.5 });
      }
      function muzzleBrake(g, x, y, r, color) {
        CY(g, r * 1.25, r * 1.25, 0.34, color, x, y, 0, { seg: 10, ex: 1.2 });
        CY(g, r * 0.8, r * 0.8, 0.1, DARKMETAL, x + 0.2, y, 0, { seg: 8, ex: 1.2 });
      }
      function muzzleRef(g, x, y) {
        var o = new THREE.Object3D(); o.position.set(x, y, 0); g.add(o); return o;
      }
      /* 用侧视轮廓挤出实体，避免主枪身只由矩形堆叠、轮廓彼此雷同。 */
      function profile(parent, points, depth, color, z, options) {
        options = options || {};
        var shape = new THREE.Shape();
        shape.moveTo(points[0][0], points[0][1]);
        for (var i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
        shape.closePath();
        var mesh = new THREE.Mesh(
          new THREE.ExtrudeGeometry(shape, { depth: depth, bevelEnabled: false, curveSegments: 1 }),
          options.mat || mat(color, options.rough != null ? options.rough : 0.62, options.metal != null ? options.metal : 0.35),
        );
        mesh.position.z = z == null ? -depth / 2 : z;
        parent.add(mesh);
        return reg(mesh, options.ex, options.ey, options.ez);
      }
      /* ============ 各枪建模（+X 为枪口方向） ============ */
      function buildPistol(w) {
        var g = new THREE.Group();
        var base = w.color, slide = shade(base, 1.5), dark = shade(base, 0.6);
        B(g, 1.45, 0.15, 0.19, dark, 0.08, -0.06, 0, { ex: -0.2, ey: -0.3 });            // 套筒座/底把
        B(g, 1.3, 0.15, 0.085, slide, 0.16, 0.13, 0.068, { ex: 0.3, ey: 0.7 });          // 套筒左壁（开放式）
        B(g, 1.3, 0.15, 0.085, slide, 0.16, 0.13, -0.068, { ex: 0.3, ey: 0.7 });
        CY(g, 0.052, 0.052, 1.34, STEEL, 0.18, 0.13, 0, { seg: 10, ex: 1 });            // 外露枪管
        CY(g, 0.07, 0.07, 0.16, dark, 0.88, 0.13, 0, { seg: 10, ex: 1.2 });             // 枪口套
        B(g, 0.09, 0.12, 0.1, dark, -0.52, 0.16, 0, { ey: 0.8 });                        // 后瞄
        B(g, 0.06, 0.09, 0.06, dark, 0.78, 0.17, 0, { ey: 0.8 });                        // 前瞄
        B(g, 0.1, 0.14, 0.12, dark, -0.66, 0.1, 0, { rz: 0.5, ex: -0.8, ey: 0.4 });      // 击锤
        grip(g, -0.52, -0.12, base, 0.62);
        B(g, 0.2, 0.66, 0.23, shade(base, 1.25), -0.585, -0.42, 0, { rz: -0.32, ey: -0.7 }); // 握把片
        B(g, 0.24, 0.07, 0.22, dark, -0.68, -0.76, 0, { rz: -0.32, ey: -1 }).name = 'factory-magazine-cap';
        triggerGuard(g, 0.22, -0.22, dark);
        B(g, 0.16, 0.06, 0.21, slide, -0.2, 0.03, 0, { ey: 0.5 });                      // 套筒后段
        return { g: g, muzzle: muzzleRef(g, 1.0, 0.13) };
      }

      function buildMP5(w) {
        var g = new THREE.Group();
        var base = w.color, dark = shade(base, 0.62), lite = shade(base, 1.3);
        CY(g, 0.155, 0.155, 1.75, base, 0.15, 0.1, 0, { seg: 12, ex: 0.2 });            // 机匣管
        B(g, 1.15, 0.2, 0.22, dark, 0.05, -0.1, 0, { ey: -0.3 });                       // 下机匣
        CY(g, 0.05, 0.05, 0.62, dark, 1.28, 0.1, 0, { seg: 8, ex: 1 });                 // 枪管
        CY(g, 0.062, 0.062, 0.9, lite, 0.62, 0.24, 0, { seg: 8, ey: 0.5 });             // 拉机柄管
        B(g, 0.8, 0.3, 0.33, dark, 0.78, 0.02, 0, { ex: 0.7 });                          // 护木
        [-0.18, 0, 0.18].forEach(function (dx) {
          B(g, 0.06, 0.32, 0.35, shade(base, 0.75), 0.78 + dx, 0.02, 0, { ex: 0.7 });   // 护木肋
        });
        B(g, 0.07, 0.3, 0.07, dark, 1.32, 0.26, 0, { ey: 0.8 });                         // 前瞄柱
        CY(g, 0.075, 0.075, 0.05, dark, 1.32, 0.44, 0, { axis: "z", seg: 10, ey: 0.9 }); // 前瞄环
        CY(g, 0.11, 0.11, 0.14, dark, -0.68, 0.3, 0, { axis: "y", seg: 10, ey: 0.8 });   // 后瞄鼓
        B(g, 0.88, 0.36, 0.21, base, -1.15, 0.02, 0, { ex: -1 });                       // 实心枪托
        B(g, 0.09, 0.44, 0.23, dark, -1.6, 0.0, 0, { ex: -1.2 });                       // 托底板
        B(g, 0.3, 0.1, 0.2, dark, -0.72, 0.16, 0, { ey: 0.5 });                         // 机匣尾
        B(g, 0.24, 0.2, 0.25, dark, 0.13, -0.2, 0, { rz: 0.05, ey: -0.4 });             // 弹匣井座
        /* MP5 弧形弹匣：三段顺弧逐段加大前弯角，段与段交错搭接不断层，
           匣身越往下越向前弯，是 MP5 标志性的香蕉形弧线，不再套用通用弹匣 */
        var mag5 = new THREE.Group(); mag5.position.set(0.14, -0.24, 0); g.add(mag5); reg(mag5, 0.1, -1, 0);
        mag5.name = 'factory-magazine';
        var segTilt = [0.05, 0.14, 0.23], stepX = 0, stepY = 0;
        for (var mi = 0; mi < 3; mi++) {
          var seg = new THREE.Group(); seg.position.set(stepX, stepY, 0); seg.rotation.z = segTilt[mi]; mag5.add(seg);
          B(seg, 0.16, 0.34, 0.18, mi === 1 ? shade(lite, 0.92) : lite, 0, -0.16, 0, {});
          stepX += Math.sin(segTilt[mi]) * 0.3; stepY -= Math.cos(segTilt[mi]) * 0.3;
        }
        var magTip = new THREE.Group(); magTip.position.set(stepX, stepY, 0); magTip.rotation.z = segTilt[2]; mag5.add(magTip);
        B(magTip, 0.18, 0.07, 0.2, dark, 0, -0.02, 0, {});                               // 弹匣底托（顺末段弧线）
        grip(g, -0.42, -0.16, dark, 0.5);
        triggerGuard(g, -0.05, -0.3, dark);
        return { g: g, muzzle: muzzleRef(g, 1.62, 0.1) };
      }

      function buildMP9(w, frost) {
        var g = new THREE.Group();
        var base = frost ? "#a8e2f2" : w.color;
        var body = frost ? "#8fd4ec" : base;
        var dark = frost ? "#5ba8c4" : shade(base, 0.6);
        var lite = frost ? "#e8faff" : shade(base, 1.35);
        var accent = frost ? "#ffffff" : shade(base, 1.6);
        B(g, 1.5, 0.42, 0.3, body, 0, 0.05, 0, { ey: 0.2 });                             // 方正机匣
        B(g, 1.1, 0.08, 0.34, dark, 0.05, 0.3, 0, { ey: 0.7 });                         // 顶导轨
        B(g, 0.22, 0.16, 0.2, dark, -0.3, 0.42, 0, { ey: 0.9 });                        // 小型瞄具
        CY(g, 0.045, 0.045, 0.34, DARKMETAL, 0.9, 0.08, 0, { seg: 8, ex: 1 });          // 枪管
        CY(g, 0.105, 0.105, 0.52, dark, 1.28, 0.08, 0, { seg: 10, ex: 1.2 });           // 消音器式枪口
        B(g, 0.66, 0.15, 0.17, body, -1.02, 0.22, 0, { ex: -0.9, ey: 0.4 });            // 折叠托杆
        B(g, 0.09, 0.42, 0.2, dark, -1.36, 0.08, 0, { ex: -1.2 });                      // 托底板
        B(g, 0.13, 0.42, 0.15, dark, 0.42, -0.32, 0, { rz: 0.1, ey: -0.7 });            // 前握把
        magFwd(g, -0.08, -0.16, 0.62, 0.14, lite, false);                               // 直弹匣（前倾）
        grip(g, -0.55, -0.14, dark, 0.48);
        triggerGuard(g, 0.12, -0.28, dark);
        B(g, 0.3, 0.2, 0.32, accent, 0.55, -0.05, 0, { ez: 0.6 });                      // 侧板点缀
        if (frost) {
          CO(g, 0.09, 0.34, "#eafcff", 0.28, 0.52, 0, { rz: 0, ey: 1 });      // 冰晶（朝上）
          CO(g, 0.07, 0.26, "#eafcff", -0.05, 0.5, 0.1, { rz: 0.4, ey: 1 });
          CO(g, 0.07, 0.26, "#dff6ff", 0.5, 0.48, -0.08, { rz: -0.4, ey: 1 });
          CO(g, 0.06, 0.22, "#eafcff", -1.3, 0.36, 0, { rz: 1.0, ey: 0.8 });
          B(g, 0.5, 0.1, 0.32, "#ffffff", -0.45, 0.24, 0, { ey: 0.6 });                 // 积雪顶盖
        }
        return { g: g, muzzle: muzzleRef(g, 1.58, 0.08) };
      }

      function buildShotgun(w) {
        var g = new THREE.Group();
        var wood = "#6e4a2c", woodDark = "#54371f", metal = "#2c2c2e", dark = "#1e1e20";
        B(g, 1.05, 0.3, 0.22, metal, -0.15, 0.05, 0, { ey: 0.2 });                      // 机匣
        CY(g, 0.062, 0.062, 2.3, dark, 1.35, 0.14, 0, { seg: 10, ex: 0.8 });            // 枪管
        CY(g, 0.055, 0.055, 1.95, shade(metal, 1.3), 1.15, -0.03, 0, { seg: 10, ex: 0.6 }).name = 'factory-tube';
        var pump = new THREE.Group(); pump.position.set(0.95, -0.03, 0); g.add(pump); reg(pump, 0.5, -0.3, 0);
        B(pump, 0.58, 0.21, 0.27, wood, 0, 0, 0, {});                                   // 泵动护木
        [-0.16, 0, 0.16].forEach(function (dx) {
          B(pump, 0.05, 0.23, 0.29, woodDark, dx, 0, 0, {});
        });
        CY(g, 0.075, 0.075, 0.14, dark, 2.52, 0.14, 0, { seg: 8, ex: 1.2 });            // 枪口
        B(g, 0.05, 0.08, 0.05, STEEL, 2.45, 0.24, 0, { ey: 0.8 });                      // 准星珠座
        /* 木枪托：按 M870 侧面轮廓挤出成型——贴腮面自机匣平直向后微降，
           托腹从握把颈向下收成楔形、托尾最高，不再是一块等高方木向上斜放 */
        var stockShape = new THREE.Shape();
        stockShape.moveTo(-0.5, 0.17);
        stockShape.lineTo(-1.62, 0.09);
        stockShape.lineTo(-1.67, -0.42);
        stockShape.lineTo(-1.08, -0.31);
        stockShape.lineTo(-0.7, -0.21);
        stockShape.lineTo(-0.52, -0.05);
        stockShape.closePath();
        var stockMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(stockShape, { depth: 0.18, bevelEnabled: false }),
          mat(wood, 0.72, 0.05));
        stockMesh.position.z = -0.09;
        g.add(stockMesh); reg(stockMesh, -1, 0, 0);
        B(g, 0.52, 0.06, 0.2, woodDark, -1.22, 0.09, 0, { rz: 0.07, ey: 0.5 });          // 贴腮面衬木（顺托顶斜面）
        B(g, 0.07, 0.56, 0.21, woodDark, -1.68, -0.17, 0, { rz: -0.07, ex: -1.2 });     // 托底板（顺托尾斜面）
        B(g, 0.4, 0.08, 0.14, dark, -0.1, -0.14, 0, { ey: -0.5 });                      // 装弹口盖
        triggerGuard(g, -0.28, -0.18, dark);
        return { g: g, muzzle: muzzleRef(g, 2.62, 0.14) };
      }

      function buildM4(w, legend) {
        var g = new THREE.Group();
        var base = legend ? "#7a4cc4" : w.color;
        var dark = legend ? "#4c2a86" : shade(base, 0.6);
        var lite = legend ? "#a678ee" : shade(base, 1.3);
        var gold = "#d9a441";
        B(g, 1.3, 0.34, 0.24, base, 0, 0.05, 0, { ey: 0.2 });                           // 机匣
        B(g, 0.5, 0.2, 0.26, dark, -0.35, -0.06, 0, { ey: -0.2 });                      // 下机匣
        if (legend) {
          B(g, 1.25, 0.07, 0.14, dark, 0.1, 0.28, 0, { ey: 0.7 });                      // 平顶导轨
          B(g, 0.24, 0.2, 0.22, DARKMETAL, 0.28, 0.42, 0, { ey: 0.9 }).name = 'factory-optic';
          CY(g, 0.045, 0.045, 0.05, "#ff5a4a", 0.28, 0.44, 0.12, { axis: "z", seg: 8, mat: mat("#ff5a4a", 0.3, 0, { emissive: 0x8a1408 }) }).name = 'factory-optic';
          B(g, 1.35, 0.3, 0.3, lite, 1.15, 0.05, 0, { ex: 0.7 });                       // 修长悬浮护木
          for (var i = 0; i < 4; i++) B(g, 0.07, 0.32, 0.32, gold, 0.68 + i * 0.3, 0.05, 0, { ex: 0.7, mat: mat(gold, 0.35, 0.85) });
          B(g, 0.12, 0.36, 0.13, dark, 0.72, -0.3, 0, { rz: 0.18, ey: -0.7 });          // 斜前握把
        } else {
          B(g, 0.95, 0.09, 0.13, dark, 0.05, 0.3, 0, { ey: 0.7 });                      // 提把
          B(g, 0.1, 0.12, 0.13, dark, -0.35, 0.22, 0, { ey: 0.7 });
          B(g, 0.1, 0.12, 0.13, dark, 0.45, 0.22, 0, { ey: 0.7 });
          B(g, 1.05, 0.36, 0.33, dark, 1.05, 0.05, 0, { ex: 0.7 });                     // 圆护木
          [-0.36, -0.12, 0.12, 0.36].forEach(function (dx) {
            B(g, 0.07, 0.38, 0.35, shade(base, 0.8), 1.05 + dx, 0.05, 0, { ex: 0.7 });  // 护木肋
          });
          B(g, 0.07, 0.34, 0.06, dark, 1.72, 0.24, 0, { ey: 0.8 });                     // 三角准星柱
          B(g, 0.16, 0.07, 0.06, dark, 1.72, 0.42, 0, { ey: 0.8 });
        }
        CY(g, 0.05, 0.05, legend ? 0.6 : 0.76, DARKMETAL, legend ? 2.05 : 1.93, 0.08, 0, { seg: 8, ex: 1 });
        CY(g, 0.085, 0.085, 0.24, dark, legend ? 2.38 : 2.36, 0.08, 0, { seg: 8, ex: 1.2 }); // 鸟笼枪口
        CY(g, 0.07, 0.07, 0.5, dark, -0.85, 0.08, 0, { seg: 8, ex: -0.7 });             // 缓冲管
        B(g, 0.58, 0.36, 0.2, base, -1.32, 0.02, 0, { ex: -1 });                        // 伸缩托
        B(g, 0.08, 0.42, 0.22, DARKMETAL, -1.62, 0.0, 0, { ex: -1.2 });                 // 托底板
        magFwd(g, 0.08, -0.14, 0.74, 0.15, legend ? gold : lite, true);                 // 弹匣（前倾）
        grip(g, -0.48, -0.12, dark, 0.52);
        triggerGuard(g, -0.12, -0.26, dark);
        B(g, 0.2, 0.14, 0.05, dark, 0.1, 0.1, 0.14, { ez: 0.7 });                       // 抛壳窗
        return { g: g, muzzle: muzzleRef(g, 2.52, 0.08) };
      }

      function buildAK(w, useCurvedMagazine = true) {
        var g = new THREE.Group();
        var wood = "#6b4426", woodLite = "#7d5230", metal = "#2e2a26", dark = "#201d1a";
        B(g, 1.35, 0.3, 0.22, metal, 0, 0.05, 0, { ey: 0.2 });                          // 机匣
        B(g, 1.0, 0.36, 0.19, wood, -1.15, -0.02, 0, { ex: -1 });                       // 木枪托
        B(g, 0.08, 0.42, 0.21, dark, -1.66, -0.03, 0, { ex: -1.2 });                    // 托底板
        B(g, 0.72, 0.3, 0.29, wood, 0.95, 0.02, 0, { ex: 0.6 });                        // 木护木
        CY(g, 0.055, 0.055, 0.62, woodLite, 0.95, 0.26, 0, { seg: 8, ey: 0.6 });        // 导气管木盖
        CY(g, 0.045, 0.045, 1.35, dark, 1.85, 0.1, 0, { seg: 8, ex: 0.9 });             // 枪管
        CY(g, 0.028, 0.028, 1.1, shade(metal, 1.5), 1.75, -0.06, 0, { seg: 6, ex: 0.7 }); // 通条
        B(g, 0.07, 0.36, 0.06, dark, 2.32, 0.26, 0, { ey: 0.8 });                       // 准星柱
        B(g, 0.05, 0.14, 0.16, dark, 2.32, 0.42, 0, { ey: 0.8 });                       // 准星护耳
        CY(g, 0.075, 0.075, 0.22, dark, 2.6, 0.1, 0, { seg: 8, ex: 1.2 });              // 枪口帽（与枪管同轴，不再斜切）
        B(g, 0.14, 0.1, 0.1, dark, -0.55, 0.24, 0, { ey: 0.7 });                        // 后瞄座
        if (useCurvedMagazine) magFwd(g, 0.18, -0.12, 0.88, 0.15, "#7a4a26", true);     // 香蕉弹匣（顺弧弯曲，近竖直下插）
        grip(g, -0.42, -0.12, wood, 0.52);
        triggerGuard(g, -0.08, -0.26, dark);
        B(g, 0.34, 0.06, 0.05, dark, -0.3, 0.24, 0.13, { rz: -0.15, ez: 0.6 });         // 拉机柄
        return { g: g, muzzle: muzzleRef(g, 2.74, 0.1) };
      }
      function buildAWM(w, legend) {
        var g = new THREE.Group();
        var base = legend ? "#a92c20" : w.color;
        var dark = legend ? "#6e1a12" : shade(base, 0.6);
        var lite = legend ? "#cf4433" : shade(base, 1.3);
        var gold = "#d9a441", goldMat = mat(gold, 0.32, 0.85);
        B(g, 1.55, 0.4, 0.22, base, -0.85, -0.02, 0, { ex: -0.7 });                      // 枪托身
        B(g, 0.55, 0.16, 0.2, dark, -1.05, -0.16, 0, { ex: -0.7, ey: -0.4 });           // 握把凹口下沿
        B(g, 0.5, 0.14, 0.24, lite, -1.15, 0.24, 0, { ey: 0.6 });                       // 贴腮板
        B(g, 0.09, 0.46, 0.24, dark, -1.64, -0.02, 0, { ex: -1.2 });                    // 托底板
        B(g, 0.95, 0.3, 0.25, dark, 0.28, 0.08, 0, { ey: 0.2 });                        // 机匣
        CY(g, 0.055, 0.055, 1.95, legend ? "#7e1d14" : "#3a3f36", 1.65, 0.12, 0, { seg: 10, ex: 0.8 }); // 枪管
        if (legend) {
          [1.05, 1.5, 1.95].forEach(function (x) {
            CY(g, 0.075, 0.075, 0.09, gold, x, 0.12, 0, { seg: 10, ex: 0.9, mat: goldMat }); // 金箍
          });
          for (var s = 0; s < 5; s++) {
            B(g, 0.16, 0.16, 0.03, gold, -1.35 + s * 0.24, 0.02, 0.125, { rz: Math.PI / 4, ez: 0.7, mat: goldMat }); // 龙鳞
          }
        }
        muzzleBrake(g, 2.72, 0.12, 0.075, DARKMETAL);
        scopeTube(g, 0.15, 0.48, 1.0, 0.115, legend ? "#5e130c" : "#24261f");
        CY(g, 0.035, 0.035, 0.3, dark, -0.05, 0.05, 0.2, { axis: "z", seg: 8, ez: 0.7 }); // 拉机柄
        B(g, 0.11, 0.11, 0.11, dark, -0.05, 0.05, 0.38, { ez: 0.9 });                   // 枪栓球
        magFwd(g, 0.32, -0.055, 0.585, 0.17, lite, false);                                 // 盒式弹匣（前倾）
        grip(g, -0.42, -0.14, dark, 0.46);
        triggerGuard(g, -0.02, -0.26, dark);
        bipod(g, 2.05, 0.015, dark);
        if (legend) B(g, 0.7, 0.08, 0.26, gold, -0.85, 0.22, 0, { ey: 0.7, mat: goldMat }); // 金顶线
        return { g: g, muzzle: muzzleRef(g, 2.95, 0.12) };
      }

      function buildSVD(w) {
        var g = new THREE.Group();
        var wood = "#74522f", woodDark = "#573d21", metal = "#33382c", dark = "#22251e";
        B(g, 1.1, 0.28, 0.21, metal, 0, 0.06, 0, { ey: 0.2 });                          // 机匣
        B(g, 0.9, 0.27, 0.28, wood, 1.0, 0.03, 0, { ex: 0.6 });                         // 木护木
        [-0.25, 0, 0.25].forEach(function (dx) {
          B(g, 0.09, 0.1, 0.3, woodDark, 1.0 + dx, 0.1, 0, { ex: 0.6 });                // 散热孔
        });
        CY(g, 0.042, 0.042, 1.55, dark, 2.2, 0.1, 0, { seg: 8, ex: 0.9 });              // 细长枪管
        B(g, 0.16, 0.2, 0.16, dark, 1.55, 0.08, 0, { ey: 0.3 });                        // 导气箍
        B(g, 0.06, 0.34, 0.06, dark, 2.85, 0.26, 0, { ey: 0.8 });                       // 准星柱
        CY(g, 0.062, 0.062, 0.3, dark, 3.05, 0.1, 0, { seg: 8, ex: 1.2 });              // 开槽枪口
        var stock = new THREE.Group(); stock.position.set(-0.5, 0.04, 0); g.add(stock); reg(stock, -1, 0, 0);
        B(stock, 1.05, 0.15, 0.19, wood, -0.5, 0.12, 0, {});                            // 镂空托上梁
        B(stock, 0.95, 0.13, 0.19, wood, -0.48, -0.24, 0, { rz: 0.1 });                 // 镂空托下梁
        B(stock, 0.09, 0.52, 0.21, woodDark, -1.0, -0.05, 0, {});                       // 托底板
        B(stock, 0.42, 0.13, 0.23, woodDark, -0.72, 0.26, 0, {});                       // 贴腮板
        scopeTube(g, -0.05, 0.425, 0.72, 0.095, "#26281f");                              // PSO 瞄具
        B(g, 0.3, 0.14, 0.1, dark, -0.05, 0.26, 0.1, { ey: 0.5 });                      // 瞄具侧座
        magFwd(g, 0.22, -0.065, 0.655, 0.14, shade(metal, 1.35), true);                    // 弧形弹匣（前倾）
        grip(g, -0.4, -0.1, woodDark, 0.44);
        triggerGuard(g, -0.05, -0.22, dark);
        return { g: g, muzzle: muzzleRef(g, 3.22, 0.1) };
      }

      function buildM249(w) {
        var g = new THREE.Group();
        var base = w.color, dark = shade(base, 0.6), lite = shade(base, 1.35);
        B(g, 1.6, 0.44, 0.3, base, 0, 0.06, 0, { ey: 0.2 });                            // 大机匣
        B(g, 1.3, 0.13, 0.33, dark, -0.05, 0.34, 0, { ey: 0.7 });                       // 上机匣盖
        B(g, 0.08, 0.14, 0.08, dark, -0.55, 0.44, 0, { ey: 0.8 });                      // 提把脚
        B(g, 0.08, 0.14, 0.08, dark, 0.3, 0.44, 0, { ey: 0.8 });
        B(g, 1.0, 0.08, 0.1, dark, -0.12, 0.54, 0, { ey: 0.9 });                        // 提把
        B(g, 0.95, 0.4, 0.22, base, -1.25, 0.02, 0, { ex: -1 });                        // 枪托
        B(g, 0.09, 0.46, 0.24, dark, -1.74, 0.0, 0, { ex: -1.2 });                      // 托底板
        CY(g, 0.055, 0.055, 1.6, DARKMETAL, 1.55, 0.12, 0, { seg: 8, ex: 0.9 });        // 枪管
        B(g, 0.85, 0.27, 0.29, lite, 1.0, 0.1, 0, { ex: 0.7 });                         // 隔热护筒
        [-0.28, 0, 0.28].forEach(function (dx) {
          B(g, 0.08, 0.12, 0.31, dark, 1.0 + dx, 0.1, 0, { ex: 0.7 });                  // 护筒孔
        });
        CY(g, 0.08, 0.08, 0.2, dark, 2.4, 0.12, 0, { seg: 8, ex: 1.2 });                // 枪口
        B(g, 0.06, 0.26, 0.06, dark, 2.1, 0.3, 0, { ey: 0.8 });                         // 准星
        var ammo = new THREE.Group(); ammo.position.set(0.28, -0.42, 0); g.add(ammo); reg(ammo, 0.2, -1, 0);
        ammo.name = 'factory-side-feed';
        B(ammo, 0.66, 0.52, 0.38, "#3d4438", 0, 0, 0, {});                              // 弹链箱
        B(ammo, 0.68, 0.09, 0.4, dark, 0, 0.28, 0, {});                                 // 箱盖
        for (var i = 0; i < 4; i++) {
          B(g, 0.11, 0.09, 0.06, "#c8a24a", 0.42 + i * 0.1, -0.12 + i * 0.02, 0.17, { rz: -0.35, ez: 0.6, mat: mat("#c8a24a", 0.35, 0.8) }); // 弹链
        }
        grip(g, -0.5, -0.14, dark, 0.5);
        triggerGuard(g, -0.15, -0.28, dark);
        bipod(g, 1.85, -0.04, dark);
        return { g: g, muzzle: muzzleRef(g, 2.55, 0.12) };
      }

      function buildMinigun(w) {
        var g = new THREE.Group();
        var brass = w.color, dark = "#3a2c14", metal = "#4c4c4c";
        B(g, 1.45, 0.6, 0.52, shade(brass, 0.85), -0.25, 0.08, 0, { ey: 0.2 });         // 机匣壳
        CY(g, 0.27, 0.27, 0.55, dark, -1.2, 0.08, 0, { seg: 12, ex: -0.8 });            // 后部电机
        B(g, 0.08, 0.16, 0.08, dark, -0.6, 0.46, 0, { ey: 0.8 });                       // 提把脚
        B(g, 0.08, 0.16, 0.08, dark, 0.15, 0.46, 0, { ey: 0.8 });
        B(g, 0.9, 0.09, 0.11, dark, -0.22, 0.57, 0, { ey: 0.9 });                       // 顶部提把
        var spin = new THREE.Group(); spin.position.set(0.45, 0.08, 0); g.add(spin); reg(spin, 1, 0, 0);
        for (var i = 0; i < 6; i++) {
          var a = (i / 6) * Math.PI * 2;
          CY(spin, 0.052, 0.052, 1.7, metal, 0.85, Math.cos(a) * 0.17, Math.sin(a) * 0.17, { seg: 8 });
        }
        CY(spin, 0.26, 0.26, 0.14, dark, 0.25, 0, 0, { seg: 14 });                       // 管束环（前）
        CY(spin, 0.26, 0.26, 0.14, dark, 1.45, 0, 0, { seg: 14 });                      // 管束环（后）
        CY(spin, 0.07, 0.07, 1.75, shade(metal, 1.3), 0.85, 0, 0, { seg: 8 });          // 中心轴
        var drum = new THREE.Group(); drum.position.set(-0.35, -0.15, -0.48); g.add(drum); reg(drum, 0, -0.3, -1);
        drum.name = 'factory-side-feed';
        CY(drum, 0.36, 0.36, 0.26, shade(brass, 1.1), 0, 0, 0, { axis: "z", seg: 16 }); // 侧弹鼓
        CY(drum, 0.14, 0.14, 0.3, dark, 0, 0, 0, { axis: "z", seg: 10 });
        B(g, 0.5, 0.18, 0.2, dark, -0.3, 0.12, -0.3, { ry: 0.5, ez: -0.7 });             // 输弹槽
        B(g, 0.14, 0.5, 0.12, dark, -1.05, -0.3, 0.18, { rz: -0.4, rx: 0.3, ey: -0.7 }); // 左握柄
        B(g, 0.14, 0.5, 0.12, dark, -1.05, -0.3, -0.18, { rz: -0.4, rx: -0.3, ey: -0.7 }); // 右握柄
        B(g, 0.12, 0.1, 0.5, dark, -1.22, -0.52, 0, { ey: -0.8 });                      // 握柄横杆
        B(g, 0.06, 0.2, 0.06, dark, 0.6, 0.5, 0, { ey: 0.8 });                          // 前瞄
        return { g: g, spin: spin, muzzle: muzzleRef(g, 2.2, 0.08) };
      }

      function buildIronbreaker(w) {
        var g = new THREE.Group();
        var iron = "#2b2b2f", dark = "#1b1b1e", red = w.color, redLite = "#b02a24";
        B(g, 1.7, 0.5, 0.34, iron, 0, 0.06, 0, { ey: 0.2 });                            // 玄铁机匣
        B(g, 1.0, 0.14, 0.36, red, -0.2, 0.36, 0, { ey: 0.7 });                         // 红色顶盖
        B(g, 0.08, 0.13, 0.08, dark, -0.6, 0.48, 0, { ey: 0.8 });
        B(g, 0.08, 0.13, 0.08, dark, 0.25, 0.48, 0, { ey: 0.8 });
        B(g, 1.0, 0.08, 0.1, dark, -0.17, 0.58, 0, { ey: 0.9 });                        // 提把
        B(g, 1.15, 0.36, 0.36, shade(iron, 1.25), 1.35, 0.08, 0, { ex: 0.7 });          // 枪管护罩
        [-0.35, 0, 0.35].forEach(function (dx) {
          B(g, 0.1, 0.14, 0.38, dark, 1.35 + dx, 0.08, 0, { ex: 0.7 });                 // 护罩散热槽
        });
        CY(g, 0.06, 0.06, 0.55, DARKMETAL, 2.15, 0.08, 0, { seg: 8, ex: 1 });
        muzzleBrake(g, 2.5, 0.08, 0.08, dark);
        B(g, 0.95, 0.46, 0.26, iron, -1.3, 0.0, 0, { ex: -1 });                         // 重型枪托
        B(g, 0.09, 0.52, 0.28, red, -1.8, -0.01, 0, { ex: -1.2 });                      // 红托底板
        /* 红星徽记（挤出星形） */
        var starShape = new THREE.Shape();
        for (var i = 0; i < 10; i++) {
          var ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
          var rr = i % 2 === 0 ? 0.19 : 0.08;
          var px = Math.cos(ang) * rr, py = Math.sin(ang) * rr;
          if (i === 0) starShape.moveTo(px, py); else starShape.lineTo(px, py);
        }
        starShape.closePath();
        var star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.04, bevelEnabled: false }),
          mat(redLite, 0.4, 0.3, { emissive: 0x4a0d0a }));
        star.position.set(-0.15, 0.08, 0.18); g.add(star); reg(star, 0, 0, 1);
        var ammoBox = new THREE.Group(); ammoBox.position.set(0.35, -0.1, -0.36); g.add(ammoBox); reg(ammoBox, 0, -0.4, -1);
        ammoBox.name = 'factory-side-feed';
        B(ammoBox, 0.72, 0.42, 0.26, "#3a3d42", 0, 0, 0, {});                            // 侧弹箱
        B(ammoBox, 0.74, 0.08, 0.28, red, 0, 0.22, 0, {});                              // 箱盖红线
        for (var bIdx = 0; bIdx < 7; bIdx++) {
          var t = bIdx / 6;
          B(g, 0.11, 0.09, 0.06, "#c8a24a", 0.62 - t * 0.35, 0.28 + Math.sin(t * Math.PI) * 0.14, -0.3 + t * 0.28,
            { rz: -0.3 + t * 0.5, ez: 0.5, mat: mat("#c8a24a", 0.35, 0.8) });             //  draped 弹链
        }
        B(g, 0.13, 0.4, 0.14, dark, 1.15, -0.32, 0, { rz: 0.12, ey: -0.7 });            // 前握把
        grip(g, -0.55, -0.16, dark, 0.52);
        triggerGuard(g, -0.18, -0.3, dark);
        return { g: g, muzzle: muzzleRef(g, 2.72, 0.08) };
      }

      function buildRPG(w) {
        var g = new THREE.Group();
        var olive = w.color, dark = shade(olive, 0.6), wood = "#7a5a34";
        CY(g, 0.145, 0.145, 3.3, olive, -0.3, 0.1, 0, { seg: 12, ex: -0.2 }).name = 'factory-load-port';
        CY(g, 0.16, 0.16, 0.5, dark, -1.75, 0.1, 0, { seg: 12, ex: -0.6 });             // 筒身环
        CY(g, 0.15, 0.27, 0.55, dark, -2.2, 0.1, 0, { seg: 12, ex: -1 });               // 尾喷口（外张）
        B(g, 1.05, 0.35, 0.35, wood, -0.75, 0.08, 0, { ex: -0.3 });                     // 木质隔热段
        CY(g, 0.05, 0.05, 0.55, STEEL, 1.6, 0.1, 0, { seg: 8, ex: 0.9 });               // 战斗部连接杆
        CY(g, 0.21, 0.21, 0.55, "#5d6248", 2.05, 0.1, 0, { seg: 12, ex: 1 });           // 战斗部筒
        CO(g, 0.21, 0.8, "#6d7256", 2.7, 0.1, 0, { seg: 12, ex: 1.2 });                 // 锥形弹头
        CY(g, 0.03, 0.03, 0.22, DARKMETAL, 3.18, 0.1, 0, { seg: 6, ex: 1.3 });          // 引信尖
        B(g, 0.07, 0.3, 0.07, dark, 1.05, 0.38, 0, { ey: 0.8 });                        // 前瞄柱
        B(g, 0.2, 0.22, 0.06, dark, -0.35, 0.36, 0, { ey: 0.8 });                       // 后瞄框
        grip(g, -0.15, -0.05, dark, 0.5);                                               // 主握把
        B(g, 0.12, 0.36, 0.13, dark, 0.55, -0.2, 0, { rz: 0.15, ey: -0.7 });            // 前握把
        triggerGuard(g, 0.12, -0.18, dark);
        B(g, 0.3, 0.1, 0.2, dark, -1.35, 0.3, 0, { ey: 0.6 });                           // 肩托垫
        return { g: g, muzzle: muzzleRef(g, 3.3, 0.1) };
      }

      var BUILDERS = {
        pistol: function (w) { return buildPistol(w); },
        smg: function (w) { return buildMP5(w); },
        mp9: function (w) { return buildMP9(w, false); },
        shotgun: function (w) { return buildShotgun(w); },
        rifle: function (w) { return buildM4(w, false); },
        ak: function (w) { return buildAK(w); },
        sniper: function (w) { return buildAWM(w, false); },
        dmr: function (w) { return buildSVD(w); },
        lmg: function (w) { return buildM249(w); },
        frostmp9: function (w) { return buildMP9(w, true); },
        m4legend: function (w) { return buildM4(w, true); },
        awmlegend: function (w) { return buildAWM(w, true); },
        minigun: function (w) { return buildMinigun(w); },
        ironbreaker: function (w) { return buildIronbreaker(w); },
        rpg: function (w) { return buildRPG(w); }
      };

/* ===== 游戏额外三把：基于同源零件改造，保持同一美术语言 ===== */
function buildAA12(w) {
  const r = buildShotgun({ ...w, color: '#2d5a52' });
  const g = r.g;
  const steel = '#3f4a45', drumDark = '#1f2a27';
  CY(g, 0.34, 0.34, 0.3, steel, 0.16, -0.34, 0, { axis: 'z', seg: 14 }).name = 'factory-drum';
  CY(g, 0.14, 0.14, 0.34, drumDark, 0.16, -0.34, 0, { axis: 'z', seg: 12 }).name = 'factory-drum';
  B(g, 0.9, 0.14, 0.28, '#24443f', 0.05, 0.255, 0, { ey: 0.7 });               // 顶部导轨
  B(g, 0.2, 0.16, 0.2, drumDark, 0.4, 0.375, 0, { ey: 0.9 });                  // 红点
  return r;
}
function buildHK416(w) {
  const r = buildM4({ ...w, color: '#37424e' }, false);
  const g = r.g;
  B(g, 1.3, 0.08, 0.15, '#20272f', 0.05, 0.33, 0, { ey: 0.7 });               // 加高平顶导轨
  B(g, 0.22, 0.2, 0.22, '#1a1f24', 0.3, 0.47, 0, { ey: 0.9 }).name = 'factory-optic';
  CY(g, 0.05, 0.05, 0.05, '#ff6a4a', 0.3, 0.49, 0.12,
    { axis: 'z', seg: 8, mat: mat('#ff6a4a', 0.3, 0, { emissive: 0x8a1408 }) }).name = 'factory-optic';
  B(g, 0.16, 0.38, 0.17, '#20272f', -0.5, -0.13, 0, { rz: 0.18, ey: -0.7 }); // 斜前握把
  return r;
}
function buildBarrett(w) {
  const r = buildAWM({ ...w, color: '#5a5f45' }, false);
  const g = r.g;
  CY(g, 0.085, 0.085, 2.1, '#4b5140', 1.62, 0.12, 0, { seg: 10, ex: 0.8 });  // 加粗重型枪管
  muzzleBrake(g, 2.85, 0.12, 0.105, '#24271f');
  B(g, 0.42, 0.12, 0.3, '#3e4436', -0.85, 0.32, 0, { ey: 0.7 });             // 重型顶部提把
  B(g, 0.1, 0.4, 0.1, '#3e4436', -1.0, 0.16, 0, {});
  return { ...r, muzzle: muzzleRef(g, 3.08, 0.12) };
}
BUILDERS.aa12 = function (w) { return buildAA12(w); };
BUILDERS.hk416 = function (w) { return buildHK416(w); };
BUILDERS.barrett = function (w) { return buildBarrett(w); };

// 金砂绿洲双枪：沙地霰弹「沙嚎」（热沙护罩 + 黄铜散热环）与连弩式狙击「狮吼」（外露弩臂与蓄能弦）。
BUILDERS.dusthowl = (w) => {
  const model = buildShotgun({ ...w, color: '#c99a4e' });
  const g = model.g;
  CY(g, 0.13, 0.13, 0.7, '#e8d5a0', 1.28, 0.12, 0, { seg: 10 });          // 加长散热枪管
  for (const dx of [1.06, 1.3, 1.54]) CY(g, 0.155, 0.155, 0.05, '#bb9756', dx, 0.12, 0, { seg: 10 });
  B(g, 1.0, 0.1, 0.14, '#8a6b3a', 1.3, 0.3, 0, { ey: 0.8 });               // 顶置散热口
  return { ...model, muzzle: muzzleRef(g, 1.66, 0.12) };
};
BUILDERS.sphinxshot = (w) => {
  const g = new THREE.Group();
  const sand = '#8a6b3a', brass = '#c9a86a', dark = '#4a3b24', string = '#efe3c0';
  B(g, 1.9, 0.2, 0.16, dark, 0.1, 0.08, 0, {});                            // 弩身
  B(g, 0.5, 0.44, 0.1, sand, -0.72, 0.1, 0, {});                           // 后托
  // 金翼属于基础轮廓；换装只替换中间的顶饰，不能把两翼一起移除。
  B(g, 0.2, 0.18, 0.16, brass, 0.5, 0.26, 0, {}).name = 'factory-optic';
  B(g, 0.12, 0.72, 0.1, sand, 1.06, 0, 0, {});
  for (const side of [-1, 1]) {                                            // 外露弓臂 + 弦
    B(g, 1.5, 0.09, 0.07, brass, 0.4, side * 0.42, 0, { rz: side * -0.12 });
    CY(g, 0.028, 0.028, 0.62, string, 1.12, side * 0.14, 0, { seg: 6 });
  }
  CY(g, 0.16, 0.16, 0.5, dark, -0.3, 0.08, 0, { axis: 'z', seg: 8 }).name = 'factory-cylinder'; // 弩轮
  CY(g, 0.09, 0.09, 2.0, sand, 0.9, 0.08, 0, { seg: 10 });                // 弩箭仓
  CO(g, 0.055, 0.16, '#efe3c0', 1.97, 0.08, 0, {});                          // 待发弩箭
  grip(g, -0.55, -0.1, sand, 0.5);
  triggerGuard(g, 0.05, -0.14, dark);
  return { g, muzzle: muzzleRef(g, 2.05, 0.08) };
};

// 绒云乐园双枪：棉花糖色的「泰迪波波枪」（圆润软胶 SMG）与软胶弹头游乐炮弹。
/** Shared felt drum, drawn for the actual game rather than a mechanical diagram.
 *  Paired discs occupy the XY plane so their faces are visible on either side.
 *  The top cloth tab stays in the receiver; the stitched chevrons point +X.
 *  A tuned drum keeps this same attachment instead of inheriting a box slot. */
function thompsonDrum(parent, name, enhanced = false) {
  const spool=new THREE.Group();
  spool.name=name;
  spool.position.set(.13,-.411,0);
  parent.add(spool);
  const width=enhanced?.466:.388;
  const radius=enhanced?.455:.414;
  const felt={rough:.87,metal:.02};
  B(spool,.244,.157,.262,'#64536a',.019,radius-.038,0,felt).name='thompson-drum-seat';
  CY(spool,radius,radius,width,'#24213d',0,0,0,{axis:'z',seg:24,...felt}).name='thompson-drum-body';
  CY(spool,radius*.87,radius*.87,width+.021,enhanced?'#ffd17f':'#dda85f',0,0,0,{axis:'z',seg:24,...felt});
  CY(spool,radius*.79,radius*.79,width+.034,'#353650',0,0,0,{axis:'z',seg:24,...felt});
  for(const side of [-1,1]) {
    const layer=side*(width/2+.028)-.004;
    profile(spool,[[-.065,.105],[.023,.105],[.211,0],[.023,-.105],[-.065,-.105],[.095,0]],
      .008,'#fff0bb',layer,felt).name='thompson-drum-front';
    B(spool,.085,.151,.022,'#8d6b78',-.221,0,side*(width/2+.024),felt).name='thompson-drum-rear';
    for(const sign of [-1,1])
      B(spool,.111,.027,.017,enhanced?'#f0c795':'#a78789',.059,sign*radius*.58,side*(width/2+.023),{rz:sign*.15,...felt});
  }
  return spool;
}

// Midnight-blue toy with caramel felt and a clearly keyed side-drum.
// Boss, player, and equipment preview all use this very same prop.
BUILDERS.chicago = (w) => {
  const g = new THREE.Group();
  const ink = w.color, plum = '#28233d', honey = '#c5733c', gold = '#f6c064', cream = '#fff0be';
  const felt = { rough: .91, metal: .02 };
  profile(g, [[-2.01,.04],[-1.92,.14],[-1.03,.17],[-.70,.09],[-.68,-.13],
    [-1.24,-.19],[-1.86,-.54],[-2.01,-.48]], .30, honey, undefined, felt);
  // Contrast the broad felt shoulder pad with the round, dark front opening.
  B(g,.136,.59,.373,plum,-1.97,-.21,0,{rz:-.045,...felt}).name='chicago-stock-heel';
  B(g,.057,.54,.359,gold,-1.868,-.198,0,{rz:-.045});
  for (const side of [-1,1]) {
    B(g,.275,.094,.033,'#ffe4aa',-1.64,-.31,side*.156,{rz:.25,...felt});
  }
  for (const [x,y,a] of [[-.62,-.31,-.24],[.94,-.24,.18]]) {
    B(g,.235,.59,.245,honey,x,y+.044,0,{rz:a,...felt});
    B(g,.256,.067,.263,gold,x+.225*Math.sin(a),y-.225*Math.cos(a),0,{rz:a});
    const socket = new THREE.Object3D();
    socket.name = x < 0 ? 'boss-palm-rear' : 'boss-palm-front';
    socket.position.set(x,y,0);
    g.add(socket);
  }
  profile(g,[[-1.04,-.103],[-1.04,.22],[-.95,.324],[.54,.324],[.69,.205],
    [1.14,.205],[1.14,-.077],[.54,-.077],[.46,-.162],[-.88,-.162]],.35,ink);
  B(g,1.54,.055,.356,gold,-.21,.326,0);
  B(g,.147,.073,.236,plum,-.75,.363,0);
  B(g,.47,.12,.283,honey,.915,-.083,0,felt);
  CY(g,.103,.103,.85,plum,1.505,.10,0,{seg:12});
  for (const x of [1.16,1.28,1.4,1.52,1.64,1.83]) CY(g,.133,.133,.061,x===1.16||x===1.83?gold:ink,x,.10,0,{seg:12});
  CY(g,.161,.161,.10,ink,1.90,.10,0,{seg:16});
  CY(g,.131,.131,.012,'#171525',1.953,.10,0,{seg:16,...felt});
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.138,.023,8,20),mat('#eeb573',.87,.02));
  rim.name='chicago-muzzle-rim';
  rim.position.set(1.958,.10,0);
  rim.rotation.y=Math.PI/2;
  g.add(reg(rim,.28,0,0));
  for (let i=0;i<6;i++) B(g,.105,i%3===1?.087:.145,.378,i%3===1?gold:cream,-.49+.151*i,.135,0,felt);
  thompsonDrum(g,'factory-drum');
  return {g,muzzle:muzzleRef(g,1.982,.10)};
};

BUILDERS.teddy = (w) => {
  const model = buildMP9({ ...w, color: '#e8a7b8' });
  const g = model.g;
  const pink = '#f7d7de', cream = '#fff1e0';
  B(g, 1.32, 0.14, 0.1, cream, 0.1, 0.3, 0, { ey: 0.7 });                  // 奶油顶盖
  CY(g, 0.05, 0.05, 0.3, pink, 0.98, 0.1, 0, { seg: 8 });
  CY(g, 0.12, 0.12, 0.24, cream, 0.98, 0.1, 0, { seg: 10 }).name = 'factory-drum'; // 软胶枪口
  CO(g, 0.09, 0.14, pink, -1.3, 0.36, 0, { rz: Math.PI / 2, ey: 0.8 });    // 软糖后托
  return model;
};
BUILDERS.carnage = (w) => {
  const g = new THREE.Group();
  const blue = '#7fc4d8', dark = '#3d6a78', cream = '#fff1e0';
  B(g, 1.2, 0.42, 0.42, blue, -0.3, 0.05, 0, {});                          // 圆润机匣
  CY(g, 0.21, 0.21, 1.0, dark, 0.75, 0.1, 0, { seg: 12 });                // 软胶发射管
  CY(g, 0.27, 0.27, 0.34, cream, 1.15, 0.1, 0, { seg: 12 });              // 奶油炮口
  B(g, 0.7, 0.16, 0.16, cream, 0.2, 0.36, 0, { ey: 0.6 });                // 糖霜瞄具
  CY(g, 0.14, 0.14, 0.5, dark, -0.15, -0.36, 0, { axis: 'z', seg: 10 }).name = 'factory-cylinder';
  grip(g, -0.62, -0.1, blue, 0.52);
  triggerGuard(g, 0.02, -0.24, dark);
  return { g, muzzle: muzzleRef(g, 1.36, 0.1) };
};

// Reuse the established low-poly parts, with distinct silhouettes for each family.
BUILDERS.m1911 = (w) => {
  const model = buildPistol(w);
  B(model.g, 1.28, 0.11, 0.21, shade(w.color, 1.4), 0.17, 0.21, 0, { ey: 0.9 });
  B(model.g, 0.21, 0.45, 0.25, '#754a30', -0.58, -0.46, 0, { rz: -0.32 });
  return model;
};
BUILDERS.revolver = (w) => {
  const g = new THREE.Group(), steel = shade(w.color, 1.4);
  B(g, 0.85, 0.28, 0.24, w.color, -0.25, 0.12, 0, {});
  CY(g, 0.24, 0.24, 0.45, steel, 0.01, 0.04, 0, { seg: 10 }).name = 'factory-cylinder';
  CY(g, 0.09, 0.09, 0.92, steel, 0.65, 0.15, 0, { seg: 10 });
  grip(g, -0.49, -0.055, '#7c5434', 0.575);
  triggerGuard(g, 0.01, -0.22, w.color);
  return { g, muzzle: muzzleRef(g, 1.12, 0.15) };
};
BUILDERS.s12k = (w) => {
  const model = buildAK(w, false);
  magFwd(model.g, .23, -.10, .54, .30, '#323d35', false);
  B(model.g, 0.88, 0.31, 0.28, w.color, 0.94, 0.11, 0, {});
  return model;
};
BUILDERS.mini14 = (w) => {
  const model = buildSVD(w);
  B(model.g, 1.25, 0.29, 0.29, '#9b7750', -0.8, -0.12, 0, {});
  B(model.g, 0.52, 0.12, 0.21, '#2f3334', 0.52, 0.38, 0, {});
  return model;
};
BUILDERS.sr25 = (w) => {
  const model = buildM4(w, false);
  CY(model.g, 0.115, 0.115, 0.86, '#263235', 0.05, 0.44, 0, { seg: 10 }).name = 'factory-optic';
  B(model.g, 0.68, 0.1, 0.32, '#5a635f', 1.2, -0.11, 0, {});
  return model;
};
function buildGrenadeLauncher(color: string, rotary: boolean) {
  const g = new THREE.Group(), dark = shade(color, 0.6);
  B(g, 0.86, 0.32, 0.31, rotary ? dark : '#856145', -0.92, 0.02, 0, { rz: 0.15 });
  B(g, 0.66, 0.32, 0.34, color, -0.21, 0.12, 0, {}).name = 'factory-load-port';
  CY(g, 0.15, 0.15, rotary ? 0.86 : 1.36, color, rotary ? 0.93 : 0.61, 0.16, 0, { seg: 12 });
  CY(g, 0.18, 0.18, 0.16, dark, 1.36, 0.16, 0, { seg: 12 });
  if (rotary) {
    CY(g, 0.38, 0.38, 0.58, dark, 0.32, -0.08, 0, { seg: 12 }).name = 'factory-cylinder';
    CY(g, 0.28, 0.28, 0.62, color, 0.32, -0.08, 0, { seg: 12 }).name = 'factory-cylinder';
  }
  grip(g, -0.32, -0.1, dark, 0.49);
  triggerGuard(g, -0.01, -0.16, dark);
  B(g, 0.16, 0.26, 0.11, dark, 0.7, 0.32, 0, {});
  return { g, muzzle: muzzleRef(g, 1.45, 0.16) };
}
BUILDERS.m79 = (w) => buildGrenadeLauncher(w.color, false);
BUILDERS.m32 = (w) => buildGrenadeLauncher(w.color, true);
// A salvaged workshop tool with a wide intake and exposed feed hardware.
BUILDERS.scraplauncher = () => {
  const g = new THREE.Group();
  const rust = '#926040', steel = '#666762', brass = '#bb9756', rubber = '#353c37';
  B(g, .96, .48, .48, rust, -.35, .09, 0, {});
  B(g, .36, .34, .44, rubber, -.995, .03, 0, {});
  B(g, .51, .16, .72, brass, -.22, .54, 0, {});
  for (const side of [-1, 1]) {
    B(g, .70, .25, .08, steel, -.39, .37, side * .27, { rz: .12 });
    CY(g, .065, .065, 1.45, brass, .36, -.17, side * .31, { seg: 10 });
    B(g, .26, .37, .10, rust, .33, .02, side * .36, {});
  }
  CY(g, .24, .34, 1.03, steel, .64, .10, 0, { seg: 12 });
  CY(g, .36, .36, .19, rust, .99, .10, 0, { seg: 12 });
  CY(g, .31, .42, .30, brass, 1.30, .10, 0, { seg: 12 });
  CY(g, .28, .28, .022, rubber, 1.46, .10, 0, { seg: 12 });
  grip(g, -.53, -.11, rubber, .49);
  triggerGuard(g, -.23, -.16, steel);
  return { g, muzzle: muzzleRef(g, 1.49, .10) };
};
// The silhouettes below use centered, solid side profiles. All attachment
// origins stay on the same centerline as the receiver and muzzle.
function pistolSights(g, rear, front, height) {
  B(g, .13, .066, .22, BLACKPOLY, rear, height, 0, {});
  B(g, .075, .074, .085, BLACKPOLY, front, height, 0, {});
  B(g, .025, .026, .018, '#fff0ca', front - .046, height + .01, 0, {});
}

BUILDERS.glock = (w) => {
  const g = new THREE.Group();
  profile(g, [[-.83,.08],[.87,.08],[.87,-.10],[.22,-.16],[-.10,-.16],[-.24,-.33],[-.64,-.31],[-.83,-.03]], .33, '#303039', null, { rough: .86, metal: .05 });
  profile(g, [[-.84,.09],[-.84,.32],[-.75,.39],[.79,.39],[.89,.31],[.89,.09]], .34, shade(w.color,.52));
  B(g, 1.42, .046, .25, shade(w.color,.82), .01, .392, 0, {});
  profile(g, [[-.72,-.06],[-.28,-.10],[-.34,-.31],[-.60,-.86],[-1.00,-.82],[-.83,-.36]], .31, '#34343e', null, { rough: .9, metal: .04 });
  B(g, .40, .068, .33, BLACKPOLY, -.798, -.854, 0, { rz: -.10 }).name = 'factory-magazine-cap';
  triggerGuard(g, .005, -.25, '#353541');
  B(g, .062, .14, .12, '#686078', -.025, -.17, 0, { rz: -.32 });
  for (const side of [-1,1]) {
    B(g, .30, .09, .029, '#35313b', .15, .27, side * .17, {});
    for (let i = 0; i < 6; i++) B(g, .025, .192, .018, '#29252e', -.73 + i * .052, .236, side * .171, { rz: -.13 });
    for (let i = 0; i < 5; i++) B(g, .22, .026, .021, '#56505e', -.665 - i * .049, -.32 - i * .087, side * .155, { rz: -.045 });
  }
  CY(g, .087,.087,.036,'#22222a', .898,.247,0,{seg:12});
  CY(g, .051,.051,.019,'#111019', .920,.247,0,{seg:12});
  pistolSights(g,-.71,.73,.444);
  return { g, muzzle: muzzleRef(g,.94,.247) };
};

BUILDERS.magnum = (w) => {
  const g = new THREE.Group();
  const frame = '#484349', steel = '#9d9595';
  profile(g, [[-.94,.01],[-.79,.35],[-.46,.46],[.49,.46],[.57,.34],[.43,-.12],[-.29,-.15],[-.52,-.42],[-.77,-.27]], .30, frame);
  CY(g,.275,.275,.59,shade(w.color,.69),.03,.145,0,{seg:18}).name = 'factory-cylinder';
  for (let i=0;i<6;i++) {
    const a = i * Math.PI / 3;
    CY(g,.037,.037,.46,shade(w.color,.32), .04,.145+Math.cos(a)*.27,Math.sin(a)*.27,{seg:8});
  }
  profile(g, [[.31,.19],[1.59,.19],[1.66,.28],[1.66,.48],[.40,.48],[.34,.40]], .31, steel);
  B(g,1.04,.11,.18,'#555058',.95,.12,0,{});
  B(g,.21,.15,.16,'#76686b',-.61,.48,0,{rz:.62});
  profile(g, [[-.76,-.075],[-.46,-.17],[-.50,-.40],[-.76,-.92],[-1.14,-.89],[-1.16,-.68],[-.98,-.33]], .34, '#694733');
  for (const side of [-1,1]) {
    CY(g,.082,.082,.022,w.color,-.86,-.51,side*.176,{axis:'z',seg:12});
    B(g,.43,.05,.023,'#bfb3a9',.91,.415,side*.158,{});
  }
  triggerGuard(g,-.20,-.25,steel);
  B(g,.06,.16,.12,'#b5a39a',-.27,-.205,0,{rz:-.34});
  CY(g,.086,.086,.038,'#252128',1.666,.33,0,{seg:14});
  pistolSights(g,-.38,1.52,.518);
  return { g, muzzle: muzzleRef(g,1.70,.33) };
};

BUILDERS.blackstar = (w) => {
  const g = new THREE.Group();
  const blued = '#3a343e', steel = '#5a525d', gripTone = '#302728';
  profile(g, [[-.80,.11],[1.09,.11],[.96,-.085],[.22,-.085],[.06,-.20],[-.62,-.20],[-.80,-.01]], .29, blued);
  profile(g, [[-.82,.105],[-.82,.29],[-.72,.365],[.94,.365],[1.06,.30],[1.06,.105]], .285, steel, null, { metal: .65 });
  B(g, .37,.068,.13,'#685859',.06,.346,0,{});
  B(g,.18,.14,.13,'#6e5862',-.87,.29,0,{rz:.45});
  profile(g, [[-.71,-.13],[-.36,-.14],[-.34,-.32],[-.53,-.93],[-.92,-.87],[-.86,-.45]], .30, gripTone);
  B(g,.40,.055,.32,blued,-.73,-.901,0,{rz:-.10}).name = 'factory-magazine-cap';
  for (const side of [-1,1]) {
    for (let i=0;i<7;i++) B(g,.022,.18,.018,'#27222a',-.72+i*.055,.224,side*.145,{});
    for (let i=0;i<5;i++) B(g,.24,.021,.018,'#584040',-.63-i*.036,-.43-i*.071,side*.154,{});
    const star = Array.from({length:10},(_,i) => {
      const angle = Math.PI / 2 + i * Math.PI / 5, radius = i % 2 ? .044 : .096;
      return [-.630 + Math.cos(angle)*radius,-.46 + Math.sin(angle)*radius];
    });
    profile(g,star,.015,shade(w.color,.8),side > 0 ? .161 : -.176);
  }
  triggerGuard(g,-.06,-.23,blued);
  B(g,.058,.14,.11,'#a17675',-.14,-.19,0,{rz:-.36});
  CY(g,.091,.091,.067,'#2b2731',1.066,.229,0,{seg:14});
  CY(g,.053,.053,.020,'#121019',1.105,.229,0,{seg:12});
  pistolSights(g,-.68,.88,.403);
  return { g, muzzle: muzzleRef(g,1.13,.229) };
};

// In all three bullpups the magazine is behind the firing grip. The rest of
// the silhouette is specific to each gun: optic, carry bridge or lower loop.
BUILDERS.aug = (w) => {
  const g = new THREE.Group();
  const stock = '#72794f', metal = '#464b45';
  profile(g,[[-2.37,.42],[-1.5,.45],[-.98,.31],[.40,.30],[.92,.25],[1.40,.12],[1.40,-.13],[.43,-.16],[.07,-.36],[-.43,-.43],[-.98,-.24],[-2.37,-.22]],.43,stock).name = 'bullpup-stock';
  B(g,.14,.67,.46,'#30342c',-2.39,.09,0,{});
  B(g,1.16,.21,.39,metal,.62,.21,0,{});
  profile(g,[[-.66,-.26],[-.40,-.28],[-.45,-.91],[-.67,-.89],[-.79,-.45]],.23,stock).name = 'firing-grip';
  profile(g,[[-.45,-.83],[.18,-.79],[.45,-.23],[.32,-.22],[.08,-.65],[-.48,-.69]],.145,stock);
  const mag = magFwd(g,-1.28,-.20,.63,.29,'#8e754f',true);
  for (const side of [-1,1]) for (let i=0;i<3;i++) B(mag,.14,.034,.025,'#c4aa74',0,-.13-i*.1,side*.168,{});
  B(g,.21,.58,.23,stock,.92,-.35,0,{rz:.13});
  CY(g,.073,.073,1.05,metal,1.83,.11,0,{seg:12});
  muzzleBrake(g,2.39,.11,.082,metal);
  const optic = new THREE.Group(); optic.name='factory-optic'; optic.position.set(-.02,.63,0); g.add(optic);
  B(optic,.17,.36,.27,stock,-.34,-.16,0,{rz:-.26});
  B(optic,.15,.31,.26,stock,.30,-.17,0,{rz:.21});
  CY(optic,.137,.137,1.04,metal,0,.046,0,{seg:14});
  CY(optic,.162,.162,.22,metal,.48,.046,0,{seg:14});
  CY(optic,.102,.102,.03,'#79a38c',.596,.046,0,{seg:12});
  return { g,muzzle:muzzleRef(g,2.65,.11) };
};

BUILDERS.famas = (w) => {
  const g = new THREE.Group();
  const body='#494e58', metal='#30323c';
  profile(g,[[-2.44,.28],[-2.28,.43],[-1.36,.39],[-.97,.32],[.36,.32],[1.34,.24],[1.51,.08],[1.34,-.16],[.32,-.16],[-.40,-.27],[-1.28,-.27],[-2.37,-.36]],.41,body).name='bullpup-stock';
  B(g,.137,.70,.45,'#262731',-2.44,.01,0,{rz:-.06});
  profile(g,[[-.28,-.17],[-.05,-.19],[-.16,-.92],[-.40,-.91],[-.44,-.74]],.23,metal).name='firing-grip';
  triggerGuard(g,.13,-.31,metal);
  magFwd(g,-1.11,-.24,.66,.23,'#655e61',false);
  // Tall carry handle has an open window and a continuous upper rail.
  const bridge = new THREE.Group(); bridge.name='factory-optic'; bridge.position.set(.02,.74,0); g.add(bridge);
  profile(bridge,[[-1.36,-.40],[-1.05,.17],[.94,.17],[1.24,-.39],[1.06,-.40],[.83,.02],[-.93,.02],[-1.19,-.40]],.30,metal);
  B(bridge,1.48,.047,.28,'#666473',-.05,.184,0,{});
  CY(g,.063,.063,.92,metal,1.87,.105,0,{seg:12});
  muzzleBrake(g,2.37,.105,.070,metal);
  for (const side of [-1,1]) {
    B(g,.74,.063,.083,'#797985',.79,.255,side*.26,{rz:.18});
    B(g,.082,.14,.10,metal,.51,.238,side*.25,{});
    for (let i=0;i<4;i++) B(g,.075,.07,.019,'#2b2d34',.57+i*.14,.117,side*.209,{});
  }
  return {g,muzzle:muzzleRef(g,2.64,.105)};
};

BUILDERS.qbz = (w) => {
  const g = new THREE.Group();
  const stock='#484b47', dark='#272c2a';
  profile(g,[[-2.33,.32],[-2.07,.46],[-1.32,.41],[-.88,.30],[.50,.28],[1.14,.18],[1.32,.00],[1.16,-.24],[.28,-.26],[-.32,-.20],[-1.02,-.18],[-2.33,-.27]],.45,stock).name='bullpup-stock';
  B(g,.14,.60,.47,dark,-2.32,.026,0,{rz:-.09});
  profile(g,[[-.48,-.21],[-.24,-.20],[-.28,-.89],[-.51,-.89],[-.64,-.77]],.24,dark).name='firing-grip';
  // The lower frame returns to the wide fore-end, leaving a real opening.
  profile(g,[[-.48,-.89],[.49,-.87],[.87,-.29],[.80,-.17],[.68,-.23],[.41,-.68],[-.51,-.71]],.21,dark);
  magFwd(g,-1.21,-.16,.73,.31,'#414946',true);
  const bridge = new THREE.Group(); bridge.name='factory-optic'; bridge.position.set(.01,.53,0); g.add(bridge);
  profile(bridge,[[-.83,-.24],[-.64,.15],[.48,.15],[.73,-.25],[.53,-.24],[.35,.02],[-.51,.02],[-.66,-.24]],.29,dark);
  B(bridge,.74,.055,.30,'#656661',-.08,.17,0,{});
  CY(g,.074,.074,1.09,dark,1.71,.065,0,{seg:12});
  muzzleBrake(g,2.33,.065,.088,dark);
  B(g,.097,.16,.12,stock,1.34,.18,0,{});
  for(const side of [-1,1]) {
    B(g,.57,.15,.027,'#656a5d',.78,-.03,side*.23,{});
    for(let i=0;i<4;i++) B(g,.07,.065,.022,'#30342e',.53+i*.134,-.024,side*.25,{rz:-.16});
    B(g,.31,.08,.038,dark,-1.07,.18,side*.228,{});
  }
  return {g,muzzle:muzzleRef(g,2.60,.065)};
};

// ===== 各首领专属定制涂装武器 3D 模型（带专属漆面、纹饰与标志性附件） =====
BUILDERS.cookie_smg = (w) => {
  const model = buildMP5({ ...w, color: '#c97b3e' });
  const g = model.g;
  const cream = '#fff0d6', choc = '#4a2b1c', gold = '#f5c547';
  const felt = { rough: .82, metal: .05 };
  B(g, 1.38, .09, .26, cream, .12, .27, 0, { ey: .6, ...felt });
  for (let i = 0; i < 4; i++) {
    B(g, .09, .09, .36, cream, .46 + i * .2, .12, 0, { ex: .7, ...felt });
  }
  for (const side of [-1, 1]) {
    for (const [cx, cy] of [[-.32, .11], [-.05, .04], [.22, .13], [.52, .05]]) {
      CY(g, .048, .048, .03, choc, cx, cy, side * .17, { axis: 'z', seg: 8, ...felt });
    }
  }
  CY(g, .11, .11, .11, gold, -1.32, -.24, 0, { axis: 'z', seg: 12, rough: .32, metal: .82 });
  B(g, .05, .1, .05, choc, -1.32, -.13, 0, {});
  return model;
};

BUILDERS.wheat_revolver = (w) => {
  const model = BUILDERS.magnum({ ...w, color: '#d9a23b' });
  const g = model.g;
  const wheat = '#f7e29a', brass = '#c98e2b', burlap = '#9e7446';
  B(g, 1.24, .075, .20, wheat, .98, .50, 0, { rough: .42, metal: .55 });
  for (let i = 0; i < 5; i++) {
    for (const side of [-1, 1]) {
      B(g, .12, .045, .03, wheat, .52 + i * .22, .35, side * .165, { rz: .45, rough: .38, metal: .6 });
    }
  }
  for (let i = 0; i < 3; i++) {
    B(g, .36, .06, .37, burlap, -.84 - i * .06, -.36 - i * .16, 0, { rz: -.18, rough: .9, metal: .02 });
  }
  CY(g, .11, .11, .09, brass, 1.62, .33, 0, { seg: 12, rough: .35, metal: .78 });
  return model;
};

BUILDERS.blacksail_shotgun = (w) => {
  const model = buildShotgun({ ...w, color: '#1c273b' });
  const g = model.g;
  const navy = '#1c273b', brass = '#c6933d', crimson = '#a62a35', gold = '#f0c45a';
  const brassMat = mat(brass, .34, .82);
  B(g, 1.12, .33, .25, navy, -.14, .05, 0, { rough: .58, metal: .42 });
  CO(g, .155, .34, brass, 2.58, .14, 0, { rz: Math.PI / 2, seg: 12, mat: brassMat });
  for (const bx of [.68, 1.38, 2.10]) {
    CY(g, .095, .095, .08, brass, bx, .14, 0, { seg: 10, mat: brassMat });
  }
  B(g, .26, .24, .30, crimson, .95, -.03, 0, { rough: .88, metal: .04 });
  for (const side of [-1, 1]) {
    B(g, .22, .05, .03, gold, -.14, .06, side * .14, { mat: brassMat });
    B(g, .05, .20, .03, gold, -.14, .06, side * .14, { mat: brassMat });
  }
  return { ...model, muzzle: muzzleRef(g, 2.78, .14) };
};

BUILDERS.ironhook_rifle = (w) => {
  const model = buildM4({ ...w, color: '#29687c' }, false);
  const g = model.g;
  const teal = '#29687c', buoyOrange = '#e86a2c', white = '#e6eff2', steel = '#5f6c75';
  B(g, 1.34, .36, .26, teal, 0, .05, 0, { rough: .52, metal: .38 });
  for (let i = 0; i < 4; i++) {
    B(g, .13, .38, .36, i % 2 === 0 ? buoyOrange : white, .68 + i * .24, .05, 0, { rz: -.22, ex: .7 });
  }
  B(g, .48, .08, .08, steel, 1.96, -.08, 0, { ex: .95, rough: .4, metal: .75 });
  B(g, .12, .24, .08, steel, 2.16, -.18, 0, { rz: .45, ex: .95, rough: .4, metal: .75 });
  B(g, .16, .08, .08, buoyOrange, 2.08, -.28, 0, { rz: -.3, ex: .95 });
  return model;
};

BUILDERS.furnace_rifle = (w) => {
  const model = buildAK({ ...w, color: '#2d292a' });
  const g = model.g;
  const iron = '#2d292a', copper = '#b56734', emberMat = mat('#ff6a24', .25, .1, { emissive: 0xff4500, emissiveIntensity: 1.1 });
  B(g, 1.38, .33, .25, iron, 0, .05, 0, { rough: .65, metal: .55 });
  B(g, .86, .34, .33, copper, .96, .04, 0, { ex: .6, rough: .4, metal: .72 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      B(g, .12, .08, .035, '#ff6a24', .66 + i * .19, .08, side * .175, { mat: emberMat, ex: .6 });
    }
    B(g, .62, .055, .03, '#ff6a24', -.06, .12, side * .135, { mat: emberMat });
  }
  for (const bx of [1.58, 1.96, 2.34]) {
    CY(g, .072, .072, .07, '#ff6a24', bx, .10, 0, { seg: 10, mat: emberMat, ex: .9 });
  }
  return model;
};

BUILDERS.brood_carbine = (w) => {
  const model = buildHK416({ ...w, color: '#2e755c' });
  const g = model.g;
  const jade = '#2e755c', petal = '#e68aa2', gold = '#f2c864', pearl = '#fff6e4';
  const goldMat = mat(gold, .3, .85);
  B(g, 1.34, .36, .26, jade, 0, .05, 0, { rough: .46, metal: .32 });
  B(g, 1.10, .34, .34, petal, 1.06, .05, 0, { ex: .7, rough: .58, metal: .15 });
  for (let i = 0; i < 4; i++) {
    B(g, .09, .37, .36, gold, .66 + i * .26, .05, 0, { ex: .7, mat: goldMat });
  }
  B(g, 1.24, .055, .17, gold, .06, .365, 0, { ey: .7, mat: goldMat });
  for (const side of [-1, 1]) {
    CY(g, .085, .085, .03, pearl, .08, -.42, side * .11, { axis: 'z', seg: 10, rough: .25, metal: .2 });
  }
  return model;
};

BUILDERS.ace_vulcan = (w) => {
  const model = buildMinigun({ ...w, color: '#b82924' });
  const g = model.g;
  const crimson = '#b82924', charcoal = '#26282e', gold = '#f5b638', white = '#fff4dc';
  const glowMat = mat('#ff8c24', .25, .15, { emissive: 0xff5a12, emissiveIntensity: .9 });
  B(g, 1.50, .64, .56, crimson, -.25, .08, 0, { rough: .42, metal: .48 });
  B(g, .56, .16, .58, charcoal, -.25, .34, 0, { rough: .55, metal: .4 });
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      CO(g, .055, .13, white, -.10 + i * .16, -.08, side * .295, { rz: Math.PI, seg: 6 });
    }
    B(g, .86, .07, .03, gold, -.34, .18, side * .29, { rough: .3, metal: .82 });
    B(g, .32, .11, .035, '#ff8c24', -.78, .04, side * .29, { mat: glowMat });
  }
  if (model.spin) {
    CY(model.spin, .285, .285, .14, gold, .85, 0, 0, { seg: 14, rough: .3, metal: .85 });
    CY(model.spin, .28, .28, .12, crimson, 1.48, 0, 0, { seg: 14, rough: .42, metal: .5 });
  }
  return model;
};

BUILDERS.radar_sniper = (w) => {
  const model = buildBarrett({ ...w, color: '#dce8ee' });
  const g = model.g;
  const snow = '#dce8ee', slate = '#384b59', cyanMat = mat('#38e6f5', .18, .2, { emissive: 0x00c8e8, emissiveIntensity: 1.05 });
  B(g, 1.58, .42, .24, snow, -.85, -.02, 0, { ex: -.7, rough: .5, metal: .25 });
  B(g, .98, .32, .27, slate, .28, .08, 0, { ey: .2, rough: .48, metal: .52 });
  for (const side of [-1, 1]) {
    B(g, .72, .055, .03, '#38e6f5', .26, .16, side * .15, { mat: cyanMat });
    B(g, .34, .12, .03, snow, -.92, .06, side * .135, { rz: -.18 });
  }
  CY(g, .11, .11, .06, '#38e6f5', .66, .48, 0, { seg: 12, mat: cyanMat });
  for (const bx of [1.18, 1.72, 2.26]) {
    CY(g, .105, .105, .07, '#38e6f5', bx, .12, 0, { seg: 10, mat: cyanMat, ex: .85 });
  }
  return model;
};

BUILDERS.king_scepter = (w) => {
  const model = buildM4({ ...w, color: '#52287a' }, true);
  const g = model.g;
  const royal = '#52287a', gold = '#f2c14e', velvet = '#a62639', gemMat = mat('#ff5470', .2, .1, { emissive: 0x9c1434, emissiveIntensity: .85 });
  const goldMat = mat(gold, .26, .88);
  B(g, 1.34, .36, .26, royal, 0, .05, 0, { rough: .42, metal: .45 });
  B(g, .62, .38, .22, velvet, -1.32, .02, 0, { ex: -1, rough: .88, metal: .04 });
  B(g, 1.38, .32, .32, royal, 1.15, .05, 0, { ex: .7, rough: .4, metal: .45 });
  for (let i = 0; i < 4; i++) {
    B(g, .09, .35, .35, gold, .66 + i * .30, .05, 0, { ex: .7, mat: goldMat });
  }
  const crown = new THREE.Group();
  crown.position.set(-.18, .39, 0);
  g.add(crown);
  B(crown, .34, .09, .18, gold, 0, 0, 0, { mat: goldMat });
  for (const dx of [-.12, 0, .12]) {
    CO(crown, .055, .14, gold, dx, .11, 0, { rz: 0, seg: 6, mat: goldMat });
  }
  CY(crown, .04, .04, .20, '#ff5470', 0, .01, 0, { axis: 'z', seg: 8, mat: gemMat });
  CY(g, .11, .11, .28, gold, 2.38, .08, 0, { seg: 10, ex: 1.2, mat: goldMat });
  return model;
};

export const GUN_MOD_PARTS: Partial<Record<TuneType, string>> = {
  damage: '金色弹药标记',
  pierce: '钢色弹药标记',
  blast: '橙色弹头标记',
  cluster: '成组弹头标记',
  trigger: '金色扳机',
  rapid: '轻量枪机盖',
  bolt: '快拉把手',
  overload: '红色枪机盖',
  auto: '自动枪机盖',
  scope: '镜筒与双环座',
  drum: '宽体弹鼓',
  belt: '外露弹链',
  choke: '阶梯枪口套',
  stable: '防滑前握把',
  heavy: '加厚开槽护套',
  mag: '扩容供弹组件',
  match: '延长枪管与金色端环',
  quick: '快拔拉环',
};

const TUNE_STEEL = '#718d93';
const TUNE_FRAME = '#374950';
const TUNE_BRASS = '#ca9d54';

function removeParts(group: THREE.Group, names: string[]) {
  for (const part of [...group.children]) {
    if (!names.includes(part.name)) continue;
    part.traverse((child) => { if (child instanceof THREE.Mesh) child.geometry.dispose(); });
    group.remove(part);
  }
}

function partColor(part: THREE.Object3D | undefined, fallback: string) {
  let color: string | undefined;
  part?.traverse((node) => {
    if (!color && node instanceof THREE.Mesh && node.material instanceof THREE.MeshStandardMaterial) {
      color = '#' + node.material.color.getHexString();
    }
  });
  return color ?? fallback;
}

function addQuickRing(id: string, g: THREE.Group, part: THREE.Group) {
  const boxFeed = g.getObjectByName('factory-magazine');
  const drum = g.getObjectByName('tuning:drum') ?? g.getObjectByName('factory-drum');
  const side = g.getObjectByName('belt-tray') ?? g.getObjectByName('factory-side-feed');
  const cylinder = g.getObjectByName('factory-cylinder');
  const tube = g.getObjectByName('factory-tube');
  const port = g.getObjectByName('factory-load-port');
  const cap = g.getObjectByName('factory-magazine-cap');
  const feed = drum ?? side ?? boxFeed ?? cylinder ?? tube ?? port ?? cap;
  if (!feed) return;

  const bounds = new THREE.Box3().setFromObject(feed);
  const size = bounds.getSize(new THREE.Vector3());
  const anchor = bounds.getCenter(new THREE.Vector3());
  const profile = id === 'minigun' || drum ? 'round' : side || cylinder || port ? 'side' : 'base';
  anchor.y = bounds.min.y;
  if (boxFeed === feed) {
    const tip = new THREE.Box3().setFromObject(boxFeed.children.at(-1) ?? boxFeed);
    anchor.x = tip.getCenter(new THREE.Vector3()).x;
  }
  // 圆形装饰的包围盒角点在网格外；让拉环从下沿中心摆动。
  if (cylinder === feed) {
    anchor.y += .025;
  } else if (profile === 'side') {
    anchor.z = feed.position.z < 0 ? bounds.min.z : bounds.max.z;
  }
  if (tube === feed) {
    anchor.x = bounds.max.x - .18;
    // 沙嚎也有同名改装组，但没有延长的可见网格。
    if (g.getObjectByName('tuning:mag')?.children.length) anchor.x += .43;
  }
  if (id === 'rpg' && port === feed) { anchor.x = 1.08; anchor.z = bounds.max.z; }

  const tone = partColor(feed, GUN_COLORS[id] ?? TUNE_FRAME);
  const radius = THREE.MathUtils.clamp(Math.max(size.z * .31, size.x * .15), .068, .14);
  const handle = new THREE.Group();
  handle.name = 'quick-draw-ring';
  handle.position.copy(anchor);
  part.add(handle);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * .23, 5, profile === 'round' ? 12 : 8),
    mat(shade(tone, 1.85), .45, .42));
  ring.position.y = -radius * .88;
  ring.scale.set(profile === 'round' ? 1 : .88, profile === 'side' ? .76 : 1.1, 1);
  if (profile === 'side') ring.rotation.y = Math.PI / 3;
  handle.add(ring);
}

function addTunings(id: string, gun: GunModel, mods: readonly TuneType[]) {
  const { group: g, muzzle } = gun;
  const x = muzzle?.position.x ?? 1.5;
  const y = muzzle?.position.y ?? 0.1;
  const magazine = g.getObjectByName('factory-magazine');
  const anchorX = magazine?.position.x ?? 0.16;
  const anchorY = magazine?.position.y ?? -0.17;

  for (const mod of Object.keys(GUN_MOD_PARTS) as TuneType[]) {
    if (!mods.includes(mod)) continue;
    const part = new THREE.Group();
    part.name = `tuning:${mod}`;
    g.add(part);
    switch (mod) {
      case 'damage':
      case 'pierce':
      case 'blast':
      case 'cluster': {
        const marker = { damage: TUNE_BRASS, pierce: TUNE_STEEL, blast: '#d96f35', cluster: '#b99d67' }[mod];
        const pos = x - (mod === 'damage' ? .28 : mod === 'pierce' ? .45 : .72);
        CY(part, .13, .13, mod === 'cluster' ? .15 : .07, marker, pos, y, 0, { seg: 12 });
        if (mod === 'cluster') CY(part, .14, .14, .04, TUNE_FRAME, pos, y, 0, { seg: 12 });
        break;
      }
      case 'trigger':
        B(part, .06, .16, .08, TUNE_BRASS, .18, -.20, 0, { rz: -.3 });
        break;
      case 'rapid':
        B(part, .48, .06, .23, TUNE_STEEL, .05, y + .15, 0, {});
        break;
      case 'bolt':
        B(part, .10, .08, .31, TUNE_STEEL, -.13, y + .11, .14, {});
        B(part, .13, .10, .09, TUNE_BRASS, -.13, y + .11, .29, {});
        break;
      case 'overload':
      case 'auto':
        B(part, .42, .13, .28, mod === 'overload' ? '#a04c38' : TUNE_STEEL,
          -.22, id === 'shotgun' || id === 'dusthowl' ? .25 : y + .16, 0, {});
        break;
      case 'scope': {
        const former = g.getObjectByName('factory-optic');
        const height = Math.max(.64, (former?.position.y ?? .4) + .18);
        const center = former?.position.x ?? .04;
        const baseY = id === 'sphinxshot' ? .16 : .18;
        removeParts(g, ['factory-optic']);
        scopeTube(part, center, height, 1.24, .15, TUNE_FRAME);
        for (const offset of [-.28, .28]) {
          CY(part, .17, .17, .07, TUNE_STEEL, center + offset, height, 0, { seg: 12 });
          B(part, .14, height - .11 - baseY, .22, TUNE_FRAME, center + offset, (baseY + height - .11) * .5, 0, {});
        }
        break;
      }
      case 'drum': {
        removeParts(g, ['factory-magazine', 'factory-tube', 'factory-drum']);
        if(id==='chicago') {
          thompsonDrum(part,'thompson-drum-upgrade',true);
          break;
        }
        const radius = .43;
        const depth = .42;
        const center = anchorY - .29;
        B(part, .27, .29, .27, TUNE_FRAME, anchorX, anchorY - .07, 0, {});
        CY(part, radius, radius, depth, TUNE_FRAME, anchorX, center, 0, { axis: 'z', seg: 16 });
        for (const side of [-1, 1]) {
          CY(part, radius * .87, radius * .87, .05, TUNE_STEEL, anchorX, center, side * depth / 2, { axis: 'z', seg: 16 });
          CY(part, .16, .16, .06, TUNE_BRASS, anchorX, center, side * (depth / 2 + .03), { axis: 'z', seg: 10 });
        }
        break;
      }
      case 'belt': {
        // Swap the old artwork rather than drawing another hanging container beside it.
        const oldBox = g.getObjectByName('factory-side-feed');
        const center = oldBox?.position.x ?? .18;
        const side = oldBox && oldBox.position.z < -.25 ? -1 : 1;
        removeParts(g, ['factory-magazine','factory-side-feed','factory-drum']);
        B(part,.57,.41,.37,TUNE_FRAME,center,-.25,.44*side,{}).name='belt-tray';
        B(part,.59,.09,.39,TUNE_STEEL,center,-.04,.44*side,{});
        B(part,.30,.16,.42,TUNE_FRAME,center,-.02,.24*side,{});
        for(let i=0;i<5;i++) {
          const t=i/4;
          B(part,.18,.05,.068,i%2 ? TUNE_BRASS : TUNE_STEEL,center,.074-.044*t,(.14+.32*t)*side,{});
        }
        break;
      }
      case 'choke':
        CY(part, .13, .13, .28, TUNE_FRAME, x - .03, y, 0, { seg: 12 });
        CY(part, .11, .11, .13, TUNE_STEEL, x + .14, y, 0, { seg: 12 });
        CY(part, .115, .115, .04, TUNE_BRASS, x + .205, y, 0, { seg: 12 });
        break;
      case 'stable': {
        const front = x * (id === 'minigun' ? .24 : .52);
        // Low cloth grip patch reads as trim, not a second magazine.
        const height = id === 'minigun' ? -.25 : -.13;
        B(part,.38,.098,.37,TUNE_FRAME,front,height,0,{});
        for (const dx of [-.12,0,.12]) B(part,.042,.04,.39,TUNE_STEEL,front+dx,height-.04,0,{});
        break;
      }
      case 'heavy': {
        const front = id === 'rpg' ? .92 : x - .35;
        const radius = id === 'rpg' ? .24 : .22;
        CY(part, radius - .035, radius - .035, .80, TUNE_FRAME, front, y, 0, { seg: 12 });
        for (const dx of [-.38, .38]) CY(part, radius + .035, radius + .035, .08, TUNE_STEEL, front + dx, y, 0, { seg: 12 });
        for (let i = 0; i < 8; i++) {
          const angle = i * Math.PI / 4;
          B(part, .70, .064, .06, TUNE_STEEL, front, y + Math.cos(angle) * radius,
            Math.sin(angle) * radius, { rx: angle });
        }
        break;
      }
      case 'mag': {
        const sideFeed = g.getObjectByName('factory-side-feed');
        const cylinders = g.children.filter((node) => node.name === 'factory-cylinder' || node.name === 'factory-drum');
        const cap = g.getObjectByName('factory-magazine-cap');
        if (magazine) {
          magazine.scale.y = 1.32;
        } else if (sideFeed) {
          sideFeed.scale.set(1.16, id === 'minigun' ? 1.16 : 1.28, 1.18);
        } else if (cylinders.length) {
          for (const node of cylinders) {
            // Scaling a packed group around its center used to move the
            // special drum's top tab into the receiver. Keep the toy mount fixed.
            if(id==='chicago' && node.name==='factory-drum') {
              node.scale.set(1.09,1.09,1.07);
              node.position.y-=.414*.09;
            } else node.scale.multiplyScalar(1.16);
          }
        } else if (id === 'shotgun') {
          const tone = partColor(g.getObjectByName('factory-tube'), DARKMETAL);
          CY(part, .056, .056, .49, tone, x - .26, y - .17, 0, { seg: 10 });
          CY(part, .066, .066, .05, shade(tone, .8), x - .02, y - .17, 0, { seg: 10 });
        } else if (id === 'rpg' || id === 'm79' || id === 'scraplauncher') {
          const tone = partColor(g.getObjectByName('factory-load-port'), DARKMETAL);
          CY(part, .10, .10, .54, tone, -.12, .09, .28, { seg: 10 });
          for (const dx of [-.16, .16]) CY(part, .117, .117, .06, shade(tone, .7), -.12 + dx, .09, .28, { seg: 10 });
        } else if (cap) {
          cap.scale.y = 3.2;
          cap.position.x -= .026;
          cap.position.y -= .072;
        }
        break;
      }
      case 'quick':
        addQuickRing(id, g, part);
        break;
      case 'match':
        CY(part, .086, .086, .65, TUNE_STEEL, x + .21, y, 0, { seg: 12 });
        CY(part, .105, .105, .058, TUNE_BRASS, x + .46, y, 0, { seg: 12 });
        CY(part, .084, .084, .085, TUNE_FRAME, x + .535, y, 0, { seg: 12 });
        break;
    }
  }
  if (muzzle && mods.includes('match')) muzzle.position.x += .58;
  else if (muzzle && mods.includes('choke')) muzzle.position.x += .23;
}

/** 统一入口：按武器 id 构建一把可独立放入场景的枪。 */
export function buildGunModel(id: string, mods: readonly TuneType[] = [], colorOverride?: string): GunModel {
  if (mods.length) mods = gearMods({id:'w_'+id,tuned:true,mods:[...mods]});
  if (isToy(id)) return toyModel(id, mods);
  const def = { color: colorOverride || GUN_COLORS[id] || WEAPONS[id]?.color || GUN_COLORS.rifle };
  const build = BUILDERS[id] || BUILDERS.rifle;
  const built = build(def);
  // 展厅原函数返回 { g, muzzle, spin }；统一为对外接口 { group, ... }。
  const gun: GunModel = { group: built.g ?? built.group, muzzle: built.muzzle, spin: built.spin };
  // 侧面的红点贴饰属于基础模型，不能跟着改装后变化的特效坐标漂移。
  if (gun.muzzle && LASER_WEAPONS.has(id)) {
    const x = gun.muzzle.position.x - .54, y = gun.muzzle.position.y - .09;
    const laser = new THREE.Group(); laser.name = 'laser-module';
    B(laser,.17,.10,.18,'#2c3838',x,y+.055,.105,{});
    B(laser,.34,.15,.19,'#394545',x,y,.25,{});
    B(laser,.067,.081,.10,'#be554f',x+.18,y,.25,{});
    gun.group.add(laser);
  }
  if (mods.length) addTunings(id, gun, mods);
  return gun;
}

/** 该 id 是否有专属模型。 */
export function hasGunModel(id: string): boolean {
  return isToy(id) || Object.prototype.hasOwnProperty.call(BUILDERS, id);
}
