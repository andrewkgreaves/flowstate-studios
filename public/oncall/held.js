// What Cal holds: gloved hands that wrap around each grip, and the tools themselves.
// Every hand is built around a grip: a cylinder along the hand's own Y axis (index finger side is +Y).
export function makeHeld(T, std, RB) {
  const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0);
  const M = {
    glove: std({ color: '#2f2d2a', roughness: .82, metalness: 0 }),
    knuck: std({ color: '#3b3833', roughness: .7, metalness: 0 }),
    cuff: std({ color: '#6e5a40', roughness: .85 }),
    sleeve: std({ color: '#34485a', roughness: .92 }),
    red: std({ color: '#a3231a', roughness: .45, metalness: .2 }),
    iron: std({ color: '#6b7174', roughness: .42, metalness: .75 }),
    dark: std({ color: '#3a3f42', roughness: .5, metalness: .7 }),
    blk: std({ color: '#1b1d1f', roughness: .45, metalness: .35 }),
    poly: std({ color: '#222426', roughness: .78, metalness: 0 }),
    hole: std({ color: '#050505', roughness: 1 })
  };
  const mesh = (geo, mat, p) => { const m = new T.Mesh(geo, mat); m.castShadow = false; m.receiveShadow = false; m.frustumCulled = false; if (p) p.add(m); return m };
  // a rounded segment between two points
  const seg = (p, a, b, r, mat, r2) => {
    const d = b.clone().sub(a), L = d.length();
    const g = r2 ? new T.CylinderGeometry(r2, r, L, 14, 1) : new T.CapsuleGeometry(r, Math.max(.0001, L), 5, 12);
    const m = mesh(g, mat, p); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m
  };
  const ball = (p, c, r, mat, s = [1, 1, 1]) => { const m = mesh(new T.SphereGeometry(r, 16, 12), mat, p); m.position.copy(c); m.scale.set(...s); return m };
  const at = (R, th, y) => V(Math.cos(th) * R, y, Math.sin(th) * R);
  const D = Math.PI / 180;

  // a fist around a grip of radius r. o.trigger: the index finger goes forward to a trigger instead of wrapping.
  // o.press: the index finger reaches over the top to a nozzle. Returns a group, grip along +Y through the origin.
  function grip(r, o = {}) {
    const g = new T.Group(), F = .0098, PALM = 205 * D;
    const fingers = [
      { y: .029, L: [.044, .028, .022], f: 1 },     // index
      { y: .008, L: [.047, .030, .023], f: 1.04 },  // middle
      { y: -.013, L: [.044, .028, .022], f: .98 },  // ring
      { y: -.032, L: [.036, .022, .019], f: .88 }   // pinky
    ];
    // palm and back of the hand: one padded slab from the knuckles to the heel, lying against the grip
    {
      const K = at(r + F * .9, 250 * D, 0), Hh = at(r + .004, 158 * D, 0), mid = K.clone().add(Hh).multiplyScalar(.5), dir = K.clone().sub(Hh), len = dir.length() + .03;
      dir.normalize(); const nrm = V(dir.z, 0, -dir.x); if (nrm.dot(mid) < 0) nrm.negate();
      const th = .034, slab = mesh(new RB(len, .088, th, 4, .012), M.glove, g), mth = Math.atan2(mid.z, mid.x);
      slab.position.copy(at(r + th / 2 - .004, mth, 0)); slab.position.y = -.002; slab.rotation.y = -Math.atan2(dir.z, dir.x);
      // knuckle ridge on the back
      const kn = mesh(new T.CapsuleGeometry(.009, .07, 4, 10), M.knuck, g); kn.position.copy(at(r + .02, 244 * D, 0));
    }
    fingers.forEach((q, i) => {
      const rf = F * q.f, R = r + rf * .98;
      if (i === 0 && o.trigger) {
        // straight along the frame, last joint curled onto the trigger
        return
      }
      if (i === 0 && o.press) {
        const a = at(R, 248 * D, q.y), b = at(R, 252 * D, o.press - .03), c = at(R * .55, 255 * D, o.press + .002), d = V(0, o.press + .004, 0);
        seg(g, a, b, rf, M.glove); seg(g, b, c, rf * .95, M.glove); seg(g, c, d, rf * .9, M.glove); ball(g, a, rf * 1.15, M.knuck); return
      }
      let th = 248 * D, p = at(R, th, q.y); ball(g, p, rf * 1.15, M.knuck);
      q.L.forEach((L, k) => {
        const dth = 2 * Math.asin(Math.min(.98, L / (2 * R)));
        th += dth; const n = at(R, th, q.y - k * .002); seg(g, p, n, rf * (1 - k * .06), M.glove); p = n
      });
    });
    // thumb: from the heel of the palm, over the top of the index and middle fingers
    {
      const R = r + .019, k = Math.min(1, .036 / R), A = 168 * D, a = at(r + .03, A, .03), b = at(R, A - 40 * D * k, .036), c = at(R + .002, A - 76 * D * k, .03), d = at(R + .002, A - 102 * D * k, .022);
      seg(g, at(r + .03, 190 * D, .006), a, .0135, M.glove); seg(g, a, b, .0118, M.glove); seg(g, b, c, .011, M.glove); seg(g, c, d, .0102, M.glove)
    }
    // wrist, glove cuff and sleeve, running back from the heel of the palm
    const t = V(-Math.sin(PALM), 0, Math.cos(PALM)).negate(), out = V(Math.cos(PALM), 0, Math.sin(PALM));
    const w0 = at(r + .018, PALM, -.012).add(t.clone().multiplyScalar(.03)), w1 = w0.clone().add(t.clone().multiplyScalar(.05)).add(out.clone().multiplyScalar(.012)).add(V(0, -.01, 0));
    seg(g, w0, w1, .028, M.glove, .031); ball(g, w1, .0285, M.glove);
    g.userData.wrist = w1; return g
  }
  // put a hand on a tool: axis is where the index finger points along the grip, roll turns it about the grip
  // arm: the glove cuff and the jacket sleeve run from the wrist toward the camera along armDir (tool coordinates)
  function mount(h, axis, roll, pos, mirror, armDir = V(.3, -.45, 1)) {
    const w = new T.Group(), q = new T.Quaternion().setFromUnitVectors(UP, axis.clone().normalize());
    w.quaternion.copy(q.multiply(new T.Quaternion().setFromAxisAngle(UP, roll))); w.position.copy(pos); w.add(h);
    let top = w; if (mirror) { top = new T.Group(); top.scale.x = -1; top.add(w) }
    top.updateMatrixWorld(true); const wr = h.localToWorld(h.userData.wrist.clone()), d = armDir.clone(); if (mirror) d.x *= -1; d.normalize();
    const arm = new T.Group(), c1 = wr.clone().addScaledVector(d, .045);
    seg(arm, wr, c1, .034, M.cuff, .031); seg(arm, c1.clone().addScaledVector(d, -.012), c1.clone().addScaledVector(d, .36), .046, M.sleeve, .036);
    const all = new T.Group(); all.add(top, arm); return all
  }

  /* ---------- flashlight ---------- */
  function torch(side) {
    const g = new T.Group();
    const body = mesh(new T.CylinderGeometry(.0185, .0185, .15, 24), M.blk, g); body.rotation.x = Math.PI / 2; body.position.z = .02;
    for (let i = 0; i < 9; i++) { const k = mesh(new T.TorusGeometry(.0187, .0012, 4, 24), M.dark, g); k.position.z = -.03 + i * .011 }
    const neck = mesh(new T.CylinderGeometry(.0185, .027, .022, 24), M.blk, g); neck.rotation.x = Math.PI / 2; neck.position.z = -.066;
    const head = mesh(new T.CylinderGeometry(.027, .027, .034, 24), M.blk, g); head.rotation.x = Math.PI / 2; head.position.z = -.094;
    for (let i = 0; i < 12; i++) { const f = mesh(new T.BoxGeometry(.003, .004, .03), M.dark, g); const a = i / 12 * Math.PI * 2; f.position.set(Math.cos(a) * .0272, Math.sin(a) * .0272, -.092); f.rotation.z = a }
    const bezel = mesh(new T.TorusGeometry(.0262, .0032, 8, 28), M.iron, g); bezel.position.z = -.111;
    const lens = mesh(new T.CircleGeometry(.024, 24), new T.MeshBasicMaterial({ color: '#fff6d8' }), g); lens.position.z = -.1115; lens.rotation.y = Math.PI;
    const tail = mesh(new T.CylinderGeometry(.02, .02, .018, 20), M.dark, g); tail.rotation.x = Math.PI / 2; tail.position.z = .103;
    const sw = mesh(new T.CylinderGeometry(.011, .011, .006, 16), M.poly, g); sw.rotation.x = Math.PI / 2; sw.position.z = .114;
    g.add(mount(grip(.0185), V(0, 0, -1), -2.3, V(0, 0, .045), side === 'l', V(.25, -.55, 1)));
    return g
  }

  /* ---------- pipe wrench: head forward (-Z), jaws open up (+Y), hand near the end of the handle ---------- */
  function wrench() {
    const g = new T.Group();
    // I-beam handle, side silhouette in the YZ plane, extruded across X
    const hs = new T.Shape(); hs.moveTo(.215, -.014); hs.lineTo(.215, .012); hs.quadraticCurveTo(.215, .02, .205, .02); hs.lineTo(-.2, .03); hs.lineTo(-.24, .034); hs.lineTo(-.24, -.024); hs.lineTo(-.2, -.022); hs.lineTo(.205, -.022); hs.quadraticCurveTo(.215, -.022, .215, -.014);
    const hole = new T.Path(); hole.absarc(.192, -.001, .0065, 0, Math.PI * 2, true); hs.holes.push(hole);
    const hg = new T.ExtrudeGeometry(hs, { depth: .018, bevelEnabled: true, bevelThickness: .003, bevelSize: .003, bevelSegments: 2, curveSegments: 10 });
    hg.translate(0, 0, -.009); hg.rotateY(-Math.PI / 2);
    const h = mesh(hg, M.red, g);
    // web of the I-beam: darker recess on both faces
    for (const s of [-1, 1]) { const w = mesh(new T.BoxGeometry(.003, .028, .36), M.dark, g); w.position.set(s * .0105, .004, .02); w.scale.y = 1 }
    // frame / housing at the head end
    const fr = mesh(new T.BoxGeometry(.032, .072, .07), M.iron, g); fr.position.set(0, .03, -.262);
    // heel jaw (fixed), toothed on top
    const hj = mesh(new T.BoxGeometry(.03, .026, .05), M.iron, g); hj.position.set(0, .07, -.3);
    for (let i = 0; i < 6; i++) { const t = mesh(new T.ConeGeometry(.0045, .007, 4), M.dark, g); t.position.set(0, .086, -.278 - i * .0085); t.rotation.set(0, Math.PI / 4, 0); t.scale.set(1, 1, 3) }
    // hook jaw: shank up through the frame, head bends forward over the heel jaw
    const sh = mesh(new T.BoxGeometry(.022, .072, .022), M.iron, g); sh.position.set(0, .085, -.25);
    const hk = mesh(new T.BoxGeometry(.032, .03, .09), M.iron, g); hk.position.set(0, .128, -.286); hk.rotation.x = -.05;
    for (let i = 0; i < 6; i++) { const t = mesh(new T.ConeGeometry(.0045, .007, 4), M.dark, g); t.position.set(0, .111, -.28 - i * .0085); t.rotation.set(Math.PI, Math.PI / 4, 0); t.scale.set(1, 1, 3) }
    // knurled adjusting nut on the shank
    const nut = mesh(new T.CylinderGeometry(.021, .021, .026, 22), M.dark, g); nut.position.set(0, .07, -.25);
    for (let i = 0; i < 14; i++) { const k = mesh(new T.BoxGeometry(.0024, .026, .004), M.iron, g); const a = i / 14 * Math.PI * 2; k.position.set(Math.cos(a) * .021, .07, -.25 + Math.sin(a) * .021); k.rotation.y = -a }
    // spring housing under the frame
    const sp = mesh(new T.CylinderGeometry(.011, .011, .05, 14), M.iron, g); sp.rotation.x = Math.PI / 2; sp.position.set(0, .0, -.215);
    g.add(mount(grip(.016), V(0, 0, -1), -1.9, V(0, .004, .1), false, V(.2, -.5, 1)));
    return g
  }

  /* ---------- pistol: muzzle at (0,.022,-.2) ---------- */
  function pistol() {
    const g = new T.Group(), ex = (s, d, mat) => { const geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: .0015, bevelSize: .0015, bevelSegments: 2, curveSegments: 8 }); geo.translate(0, 0, -d / 2); geo.rotateY(-Math.PI / 2); return mesh(geo, mat, g) };
    // slide: shape in (z,y) with z along the gun, extruded across X
    const sl = new T.Shape(); sl.moveTo(.03, .008); sl.lineTo(.03, .036); sl.lineTo(-.188, .036); sl.lineTo(-.2, .03); sl.lineTo(-.2, .012); sl.lineTo(-.19, .008); sl.lineTo(.03, .008);
    ex(sl, .024, M.blk);
    // frame with trigger guard and an angled grip
    const fr = new T.Shape(); fr.moveTo(.03, .009); fr.lineTo(-.17, .009); fr.lineTo(-.17, -.004); fr.lineTo(-.06, -.006);
    fr.quadraticCurveTo(-.062, -.04, -.03, -.042); fr.lineTo(-.016, -.042); fr.lineTo(-.006, -.008);
    fr.lineTo(.006, -.118); fr.lineTo(.044, -.118); fr.lineTo(.04, -.006); fr.quadraticCurveTo(.044, .004, .03, .009);
    const tg = new T.Path(); tg.moveTo(-.052, -.01); tg.quadraticCurveTo(-.054, -.034, -.032, -.035); tg.lineTo(-.02, -.035); tg.lineTo(-.014, -.01); tg.lineTo(-.052, -.01); fr.holes.push(tg);
    ex(fr, .0225, M.poly);
    // trigger
    const tr = mesh(new T.BoxGeometry(.005, .018, .005), M.blk, g); tr.position.set(0, -.019, -.026); tr.rotation.x = .3;
    // slide serrations, ejection port, sights, muzzle
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const c = mesh(new T.BoxGeometry(.001, .022, .0022), M.hole, g); c.position.set(s * .0137, .023, .022 - i * .0045) }
    const port = mesh(new T.BoxGeometry(.001, .01, .03), M.hole, g); port.position.set(.0137, .03, -.045);
    const fs = mesh(new T.BoxGeometry(.004, .005, .004), M.blk, g); fs.position.set(0, .04, -.188);
    const rs = mesh(new T.BoxGeometry(.016, .006, .005), M.blk, g); rs.position.set(0, .04, .022);
    const mz = mesh(new T.CylinderGeometry(.0055, .0055, .004, 12), M.hole, g); mz.rotation.x = Math.PI / 2; mz.position.set(0, .022, -.2015);
    // grip texture panels and the magazine base
    for (const s of [-1, 1]) { const p = mesh(new T.BoxGeometry(.001, .07, .03), M.blk, g); p.position.set(s * .0127, -.065, .022); p.rotation.x = -.18 }
    const mb = mesh(new T.BoxGeometry(.025, .008, .042), M.blk, g); mb.position.set(0, -.121, .027);
    // hand: grip axis runs up the grip, a little forward
    const ax = V(0, 1, -.33).normalize();
    g.add(mount(grip(.0135, { trigger: true }), ax, -1.95, V(.0, -.058, .022), false, V(.15, -.55, 1)));
    // trigger finger, along the right side of the frame and in onto the trigger
    { const p = [V(.024, -.03, .016), V(.021, -.018, -.012), V(.013, -.017, -.03), V(.002, -.024, -.031)], rr = [.0098, .0094, .0088];
      for (let i = 0; i < 3; i++) seg(g, p[i], p[i + 1], rr[i], M.glove); ball(g, p[0], .011, M.knuck) }
    return g
  }

  /* ---------- coil cleaner can, index finger on the nozzle ---------- */
  function can() {
    const g = new T.Group();
    const c = mesh(new T.CylinderGeometry(.032, .032, .2, 28), std({ color: '#dcd8cc', roughness: .35, metalness: .3 }), g);
    const b = mesh(new T.CylinderGeometry(.0326, .0326, .07, 28), std({ color: '#b3241c', roughness: .35, metalness: .3 }), g); b.position.y = -.035;
    const s = mesh(new T.CylinderGeometry(.014, .026, .022, 20), M.iron, g); s.position.y = .111;
    const n = mesh(new T.BoxGeometry(.018, .02, .036), std({ color: '#d6d2c4', roughness: .6 }), g); n.position.set(0, .131, -.01);
    g.add(mount(grip(.032, { press: .122 }), V(0, 1, 0), -.75, V(0, .02, 0), false, V(.5, -.4, 1)));
    return g
  }

  return { torch, wrench, pistol, can, grip, mount }
}
