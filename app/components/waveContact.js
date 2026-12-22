const surfaces = new WeakMap();
export function getSurface(host) {
  if (!surfaces.has(host)) surfaces.set(host, { p: 0 });
  return surfaces.get(host);
}

const mix = (a, b, t) => a + (b - a) * t;
export function ease(p, start, end) {
  const t = Math.max(0, Math.min(1, (p - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// The opening nodes use the same moving surface as the scroll animation.
export function arriveOnWave(mark, bases, apex, trajectory, seconds) {
  const rect = mark.getBoundingClientRect();
  const point = node => ({
    x: rect.left + node.offsetLeft,
    y: rect.top + node.offsetTop,
    radius: node.offsetHeight / 2,
  });
  const support = (x, radius) => {
    const t = Math.max(0, Math.min(1, (x / innerWidth + .12) / 1.24));
    const frame = trajectory.frame(t);
    return frame.y - frame.breadth * .18 - radius;
  };
  function place(node, anchor, x, y, impact = 0) {
    node.style.setProperty('--arrival-x', `${x - anchor.x}px`);
    node.style.setProperty('--arrival-y', `${y - anchor.y}px`);
    node.style.setProperty('--arrival-scale-x', String(1 + impact * .055));
    node.style.setProperty('--arrival-scale-y', String(1 - impact * .055));
    node.style.setProperty('--arrival-visible', '1');
  }

  bases.forEach((node, index) => {
    const anchor = point(node);
    const u = Math.max(0, Math.min(1, (seconds - index * .10) / 1.95));
    const edge = index === 0 ? -node.offsetWidth * .27 : innerWidth + node.offsetWidth * .27;
    const x = mix(edge, anchor.x, 1 - (1 - u) ** 1.65);
    // Two diminishing rebounds, then a short rise into the original brand anchor.
    const first = u < .43;
    const hop = first ? u / .43 : Math.min(1, (u - .43) / .37);
    const lift = 4 * hop * (1 - hop) * node.offsetHeight * (first ? .82 : .42);
    const settle = ease(u, .79, 1);
    const y = mix(support(x, anchor.radius) - lift, anchor.y, settle);
    const impact = Math.exp(-(((u - .43) / .034) ** 2)) + Math.exp(-(((u - .80) / .035) ** 2));
    place(node, anchor, x, y, impact * (1 - settle));
  });

  const anchor = point(apex);
  const drop = Math.max(0, Math.min(1, (seconds - .17) / .92));
  const rise = ease(seconds, 1.09, 2.19);
  const mast = document.querySelector('.mast-wrap')?.getBoundingClientRect().bottom ?? 0;
  const ground = support(anchor.x, anchor.radius);
  const start = mast - anchor.radius * .7;
  const landing = mix(start, ground, drop * drop);
  const overshoot = Math.sin(Math.PI * ease(seconds, 1.83, 2.19)) * anchor.radius * .09;
  const y = mix(landing, anchor.y, rise) - overshoot;
  const impact = Math.exp(-(((seconds - 1.09) / .075) ** 2));
  place(apex, anchor, anchor.x, y, impact);
}

// One continuous crest. The leading end curls into the photograph only once
// there is room below the copy. All positions are in viewport CSS pixels.
export function transfer(p, time, hero, apex, dock, copy, media, pointer, distance, right, heading, description, panelTop) {
  const w = innerWidth, h = innerHeight;
  const dockX = dock.left + dock.width / 2;
  const dockY = dock.top + dock.height / 2;
  const expand = ease(p, .297, .402);
  // Enter only when the top edge of the photograph has cleared the fixed controls.
  const enter = Math.min(.79, Math.max(.64, p + (panelTop - h*.74)/distance));
  const turn = ease(p, enter-.12, enter);
  const release = .855;
  const land = .969;
  // Follow the available corridor alongside each block, widening between blocks.
  const narrow = w <= 900;
  const gutter = w - right;
  const size = narrow ? Math.min(32, Math.max(20, gutter * .70), w * .075)
    : Math.min(46, gutter * .70, w*.062);
  const diameter = mix(mix(apex.width, size, ease(p, .08, .389)), dock.width, ease(p, enter+.025, land));
  const radius = diameter / 2;
  const phase = time * .66 + p * 7;
  // Three crests, two progressively lower flights. The bead rests briefly
  // in each indentation before the cloth springs back under it.
  const first = .122, period = .09, last = first + 2*period;
  const beat = Math.max(0,Math.min(2,(p-first)/period));
  const hop = Math.min(1,Math.floor(beat));
  const u = Math.max(0,Math.min(1,(beat-hop-.085)/.84));
  const impact = Math.exp(-(((p-first-period*Math.round(beat))/.0065)**2));
  const settle = Math.exp(-(((p - land) / .008) ** 2));
  const squash = .08 * impact + .065 * settle;
  const roll = Math.max(0,Math.min(1,(p-enter)/(release-enter)));
  const spacing = .105;
  const tBall = mix(.5+spacing*(hop+u),.63,ease(p,.375,.405))
    + .09 * ease(p,.405,enter) + .28 * roll;
  const hills = ease(p,.02,first)*(1-ease(p,last,.375));
  const clearance = Math.max(36, hero.height*.17 + 12);
  const startY = Math.min(hero.bottom + 4, copy.top - mix(32,clearance,ease(p,0,first)));
  const across = ease(p, .375, enter);
  const guideY = mix(mix(startY,h*.46,ease(p,.34,.46)), h*.72, across);
  // The ball is fully behind the card before it reaches the upper edge.
  // Only the narrowing tail continues across the hidden interval.
  const lip = panelTop - diameter*1.65;
  const arch = media.top + media.height*108/360;
  const openingX = media.left + media.width*266/480;
  const tip = mix(lip,arch,ease(p,release,.914));
  const shoulder = mix(guideY, tip, ease(p, enter-.18, enter));
  const headRoom = w-heading.right;
  const besideTitle = ease(shoulder,heading.top-160,heading.top-40)
    * (1-ease(shoulder,heading.bottom+24,heading.bottom+120));
  const room = mix(gutter, narrow ? w-description.right : w*.42,
    ease(shoulder,copy.bottom+32,copy.bottom+148));
  const corridor = mix(room,Math.min(room,headRoom),besideTitle);
  const inset = Math.min(w*.29, Math.max(size*.6,corridor*.61));
  const edge = mix(w-inset, narrow ? w-inset : media.right-media.width*.18, ease(p,enter-.18,enter));

  const width = mix(Math.min(hero.height * .32, w * .25), Math.min(w * .38, h * .40), expand);
  const opacity = 1 - ease(p, .928, .968);
  const wave = t => .76 * Math.sin(10*t - phase) + .24 * Math.sin(19*t + phase*.74);

  const response = pointer.force * (1-ease(p,0,first));
  function spine(t) {
    const dx = t - tBall;
    const u = 1.24*t - .12;
    const swell = wave(t);
    const lateral = u-pointer.x;
    const focus = Math.exp(-48*lateral*lateral)*response;
    const wake = pointer.wake * Math.sin(21*lateral) * Math.exp(-25*lateral*lateral);
    const pull = (-.083 + .12*(pointer.y-.5))*focus + .10*wake*response;
    const dent = .036 * impact * Math.exp(-1500*dx*dx);
    const ridge = -.039*Math.cos((t-.5)*2*Math.PI/spacing);
    const profile = mix((.087+.026*(1-ease(p,0,first)))*swell, ridge + .03*swell, hills*ease(t,.38,.49)*(1-ease(t,.79,.92)));
    const crest = startY + hero.height * (profile + pull + dent);
    const x = mix(w*u, edge, expand);
    // Keep movement at the contact point within the actual page margin.
    // Leave a continuous filament in the narrow side gutter beside the copy.
    const sideRoom = mix(Math.min(w*.145, h*.21), gutter*.88,
      ease(p,.29,.38) * (1-ease(w,520,980)));
    const ripple = -ease(Math.abs(dx),0,.32) * sideRoom *
      (.64+.36*Math.sin(t*9-phase));
    const drift = Math.min(w*.04, (gutter-size)*.16)*swell;
    const tail = 1 - ease(t, .6, .72);
    let vx = x + (ripple + drift) * expand * tail;
    let vy = shoulder + (t - Math.min(tBall, .72)) * h * 1.53;
    if (t > .72) {
      const a = (t-.72)/.28;
      const bend = a*a*(3-2*a);
      const arc = 3*a*(1-a)*((1-a)*Math.min(h*.066, 58) - a*Math.min(h*.038, 36));
      const inletX = narrow ? Math.max(openingX,w-diameter*1.55) : openingX;
      vx = mix(vx, mix(edge,inletX,bend),turn);
      // Extend the tip down to the image before curling inward.
      const approach = shoulder;
      vy = mix(vy, mix(approach, tip, bend) + arc, turn * ease(a,0,.28));
      // Unroll the end of the same ribbon vertically inside the photograph.
      const thread = ease(p,release,.9)*ease(t,.76,.88);
      vx = mix(vx,openingX,thread);
      vy = mix(vy,media.top+media.height*(t-.88)*3,thread);
    }
    return { x:vx, y:mix(crest, vy, expand) };
  }

  let mobileCorrection = null;
  function frame(t) {
    const point = spine(t);
    if (mobileCorrection) {
      const influence = Math.exp(-20 * (t - tBall) ** 2);
      point.x += mobileCorrection.x * influence;
      point.y += mobileCorrection.y * influence;
    }
    // Rotate the whole cross-section with the scroll, independently of the
    // small ripples. Adjacent strands stay parallel through tight bends.
    const tilt = (expand - 1 + turn * ease(t,.71,.82)) * Math.PI/2;
    const taper = (1 - turn * .44 * ease(t, .51, 1))
      * (1 - .33 * turn * Math.exp(-(((t-.72)/.072)**2)));
    const breadth = width * taper * (.9 + .18 * Math.cos(12*t - phase));
    const stream = ease(p,release,.915)*ease(t,.78,.97);
    return { ...point, nx:mix(Math.cos(tilt),1,stream), ny:Math.sin(tilt)*(1-stream),
      breadth:mix(breadth,diameter*1.8,stream) };
  }

  const surface = spine(tBall);
  const fall = Math.min(1, p/first);
  const drop = ease(p,.904,land);
  const bounce = Math.max(0, (p-land)/(1-land));
  const lift = 4*bounce*(1-bounce)*diameter*.15;
  // Interpolate the two supports in flight so valleys cannot bend the arc.
  const left = .5 + spacing*hop;
  const baseline = mix(spine(left).y,spine(left+spacing).y,u);
  const air = (u>0 && u<1 ? surface.y - baseline : 0) + 4*u*(1-u)*hero.height*.16*(.70**hop);
  const rideY = surface.y - radius*(1-expand) - air;
  const releaseLift = Math.sin(Math.PI * ease(p, 0, .026)) * apex.height * .07;
  const approachY = mix(apex.top+apex.height/2, rideY, fall*fall) - releaseLift;
  const cover = ease(p,release,.904);
  const approach = mix(Math.min(approachY,lip),lip,ease(p,.81,release));
  let y = mix(mix(approach,arch,cover),dockY,drop*drop)-lift;
  const axis = mix(openingX,dockX,ease(drop,.69,1));
  const entryX = narrow ? Math.max(openingX,w-diameter*1.55) : openingX;
  let x = p < release ? mix(apex.left+apex.width/2,surface.x,ease(p,0,first))
    : mix(entryX,axis,ease(cover,.18,1));
  // Fade while still entirely above the panel. Emerge only inside the arch,
  // never at the photo crop, even on a stationary or reversed scroll.
  const outside = ease(panelTop-y,radius*1.22,radius*3.15);
  const inside = ease(p,.904,.928);
  let reveal = Math.max(outside,inside);
  let surfaceY = surface.y;
  let visibleDiameter = diameter * mix(1,.78+.22*inside,cover);
  if (narrow) {
    // In the stacked layout the photo is below the copy. Descend in the
    // outer gutter, then curve in as the photo appears, keeping the sphere
    // visible through the entire handoff.
    const blend = ease(p, .35, .53);
    const sideX = Math.min(w - radius - 5, Math.max(media.right + radius + 5, right + radius + 5));
    const sideY = Math.min(h * .77, Math.max(h * .40, media.top - radius * 1.2));
    const entryStart = Math.max(.73, Math.min(.87, p + (media.top - h * .75) / distance));
    const inward = ease(p, entryStart, .93);
    const descent = ease(p, .91, .985);
    const targetX = mix(mix(sideX, openingX, inward), dockX, ease(descent, .45, 1));
    const targetY = mix(mix(sideY, arch, inward), dockY, descent * descent) - lift;
    x = mix(x, targetX, blend);
    y = mix(y, targetY, blend);
    reveal = mix(reveal, 1, blend);
    visibleDiameter = mix(visibleDiameter, diameter, blend);
    surfaceY = mix(surfaceY, y + radius, blend);
    mobileCorrection = { x: (x - surface.x) * blend, y: (surfaceY - surface.y) * blend };
  }
  return {
    x, y, diameter:visibleDiameter, frame, tBall, opacity, squash, impact, expand, reveal,
    flightOpacity: ease(p, .018, .068),
    cursor: pointer.x, cursorY:pointer.y, fieldForce:pointer.force*expand, response, wake: pointer.wake,
    contact:ease(p, .945, land)*(1-lift/diameter*3),
    airborne:(air+lift)/h, surfaceY,
  };
}

export function drawFolds(canvas) {
  const ctx = canvas.getContext('2d');
  function hide() { canvas.style.visibility = 'hidden'; }
  function paint(orb) {
    const rect = canvas.getBoundingClientRect();
    if (!orb.opacity || rect.top >= innerHeight || rect.bottom <= 0) return hide();
    const w = rect.width;
    const h = rect.height;
    const ratio = Math.min(devicePixelRatio, 1.5);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
    }
    canvas.style.visibility = 'visible';
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const ink = ctx.createLinearGradient(0, 0, w, 0);
    ink.addColorStop(0, '#091f52');
    ink.addColorStop(0.45, '#0e4fd4');
    ink.addColorStop(0.78, '#5d36f0');
    ink.addColorStop(1, '#00c4d4');
    ctx.strokeStyle = ink;
    const samples = Array.from({ length: 121 }, (_, i) => orb.frame(i / 120));
    for (let row = -7; row <= 7; row++) {
      const v = row / 7;
      ctx.globalAlpha = orb.opacity * (1 - v * v) * 0.20;
      ctx.beginPath();
      samples.forEach(({ x, y, nx, ny, breadth }, i) => {
        const d = v * breadth * (0.42 + 0.14 * Math.sin(i * 0.09 + v));
        if (i === 0) ctx.moveTo(x + nx * d, y + ny * d - rect.top);
        else ctx.lineTo(x + nx * d, y + ny * d - rect.top);
      });
      ctx.stroke();
    }
  }
  return { paint, hide };
}

// Shared phase of the background field and the ball riding its right flank.
export const pageFlow = {time:0,top:0};
export function currentCenter(w,phase) {
  return w*.845 + Math.min(w*.68,1050)*.145*Math.sin(phase+.27*Math.sin(2*phase));
}
