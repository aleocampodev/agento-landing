import { ease, currentCenter, pageFlow, getSurface } from './waveContact';

const mix = (a, b, t) => a + (b - a) * t;
const between = (a, b, t) => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  size: mix(a.size, b.size, t),
});

// Coordinates match the 480 × 360 studio clay photographs.
const stairs = [[330, 74], [295, 109], [260, 144], [222, 180], [185, 215], [147, 251], [69, 291]];
// Match the speed at which the sphere crosses the two lips. Gravity then
// accelerates it over the remaining distance to the photographed surface.
function fallHeight(distance, u, speed) {
  const initial = Math.min(distance, speed);
  return (1-u) * (distance + (distance-initial)*u);
}

// Damped ceramic double-bounce (real clay weight settle on impact)
function ceramicSettle(u) {
  if (u <= 0 || u >= 1) return { lift: 0, squash: 0 };
  if (u < 0.62) {
    const a = u / 0.62;
    return {
      lift: 4 * a * (1 - a) * 0.34,
      squash: Math.exp(-(((a - 0.04) / 0.14) ** 2)) * 0.09,
    };
  }
  const b = (u - 0.62) / 0.38;
  return {
    lift: 4 * b * (1 - b) * 0.10,
    squash: Math.exp(-(((b - 0.06) / 0.18) ** 2)) * 0.04,
  };
}

export function serviceJourney(stack, orb, dock) {
  const cards = [...stack.querySelectorAll('.ag-clay-card')];
  const photos = cards.map(card => card.querySelector('.ag-clay-media'));
  const stage = document.querySelector('.ag-journey-svg');
  const story = stage.closest('[data-social-rail]')?.closest('#como-funciona');
  const head = stage.querySelector('[data-journey-head]');
  const orbit = story && document.querySelector('.ag-orbit-viewport');
  const why = orbit?.closest('.ag-why-section');
  const opening = orbit && getSurface(orbit);
  if (opening) opening.unfold = 0;
  const threadSize = () => Math.min(34, Math.max(22, diameter*.86));
  let stops, restDistance, finish, lastStep, release, done = false;

  let diameter;
  function point(rect, [x, y]) {
    return {
      x: rect.left + x * rect.width / 480,
      y: rect.top + y * rect.height / 360 - diameter / 2,
      size: diameter,
    };
  }

  function measure(start) {
    // Layout size, independent of the camera zoom and sticky-card transforms.
    diameter = parseFloat(getComputedStyle(dock).width) || photos[0].clientWidth / 12;
    const gap = parseFloat(getComputedStyle(stack).rowGap);
    restDistance = parseFloat(getComputedStyle(cards[0]).marginBottom) || 0;
    stops = [start];
    for (let i = 1; i < cards.length; i++) stops.push(stops[i - 1] + cards[i - 1].offsetHeight + gap + restDistance);
    // Use the unpinned section, even when reloading halfway through the story.
    finish = story ? story.getBoundingClientRect().top + scrollY - innerHeight*.055
      : stage.getBoundingClientRect().top + scrollY - innerHeight * 0.75;
    lastStep = stops[3] + Math.min(innerHeight * 1.02, (finish - stops[3]) * 0.57);
    release = lastStep + Math.min(innerHeight*.28,(finish-lastStep)*.42);
  }

  const route = stack.querySelector('.cube-route');
  const length = route ? route.getTotalLength() : 1;
  const ramp = route
    ? Array.from({ length: 241 }, (_, n) => route.getPointAtLength((length * n) / 240))
    : [{ x: 239, y: 64 }, { x: 241, y: 246 }];
  const socket = ramp.at(-1);


  // One continuous track across both sticky-card intervals, including the
  // scroll distance normally reserved for a pause between cards.
  const tube = [[385,179],[350,190],[310,203],[270,226],[230,246],
    [190,254],[155,252],[115,239],[75,220],[35,201],[0,192],[-26,190]];
  function onTube(rect,y) {
    const scrollAt = (i,p) => {
      const local = innerWidth > 900 ? p : .52+(p-.36)*.48/.64;
      return stops[i]+restDistance+local*(stops[i+1]-stops[i]-restDistance);
    };
    const t = ease(y,scrollAt(1,.605),scrollAt(2,.37))*(tube.length-1);
    const k = Math.min(tube.length-2,Math.floor(t));
    const u = t-k;
    const sample = axis => {
      const a = tube[Math.max(0,k-1)][axis], b = tube[k][axis];
      const c = tube[k+1][axis], d = tube[Math.min(tube.length-1,k+2)][axis];
      return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));
    };
    return point(rect,[sample(0),sample(1)]);
  }

  function cubeBall(rect, t, entry, velocity) {
    // Beat 1 (0..0.21): Drop squarely onto the top-center blue button (239, 64)
    // Beat 2 (0.21..0.34): Tactile ceramic settle + crisp pause on the center blue button
    // Beat 3 (0.34..1.00): Smooth roll-off into the continuous open ivory S-slide down to the hole
    const fall = Math.min(1, t / 0.21);
    const settleU = Math.min(1, Math.max(0, (t - 0.21) / 0.13));
    const { lift, squash } = ceramicSettle(settleU);
    const bounceHeight = lift * diameter * .32;
    const u = Math.max(0, (t - 0.34) / 0.66);
    const index = mix(u, ease(u, 0, 1), .68) * (ramp.length - 1);
    const k = Math.min(ramp.length - 2, Math.floor(index));
    const rx = mix(ramp[k].x, ramp[k + 1].x, index - k);
    const ry = mix(ramp[k].y, ramp[k + 1].y, index - k);
    const ground = point(rect, [rx, ry]);
    const pxHeight = fallHeight(ground.y - entry + diameter / 2, fall, velocity * .21) + bounceHeight;
    const ball = {
      x: ground.x,
      y: ground.y - pxHeight,
      size: diameter,
    };

    return { ball, height: pxHeight, squash, clip: 'none', opacity: 1, shadow: ease(fall, 0, .45) };
  }

  // Every scroll position maps to the same frame in either direction.
  function advance(y) {
    for (let i = 0; i < 3; i++) {
      // Reserve scroll distance for contact without speeding up the next roll.
      const departure = stops[i]+restDistance;
      if (y < stops[i+1]) return i + Math.max(0,(y-departure)/(stops[i+1]-departure));
    }
    return 3 + Math.min(1,(y-stops[3])/Math.max(1,lastStep-stops[3]));
  }

  let active = false, onThread = false;

  function clearReactions() {
    photos[3]?.style.removeProperty('--camera-scale');
    photos[0]?.style.removeProperty('--floor-shadow');
    photos[0]?.style.removeProperty('--lens-refract');
    photos[0]?.style.removeProperty('--lens-turn');
    photos[1]?.style.removeProperty('--dial-press');
    photos[1]?.style.removeProperty('--dial-turn');
    photos[2]?.style.removeProperty('--led-warmth');
    photos[2]?.classList.remove('signal-active');
    photos[3]?.style.removeProperty('--prism-kiss');
    photos[3]?.style.removeProperty('--caustic-shift');
  }

  function reset() {
    if (!active) return;
    active = done = onThread = false;

    clearReactions();
    orb.style.removeProperty('clip-path');
    head.style.visibility = '';
    if (opening) opening.unfold = undefined;
    orbit?.style.removeProperty('opacity');
  }

  // Scroll releases each drop. The clock finishes it even when scrolling stops.
  function dropClock(duration) {
    let value, previous;
    return (trigger, force) => {
      const now = performance.now();
      if (value == null || force != null) value = force ?? Number(trigger);
      else value = Math.max(0,Math.min(1,value+(trigger ? 1 : -1)*(now-previous)/duration));
      previous = now;
      return value;
    };
  }
  const railClock = dropClock(1140);
  const globeClock = dropClock(1090);
  function landing(u, distance, size) {
    const fall = Math.min(1,u/.62);
    const settle = ceramicSettle(Math.max(0,(u-.62)/.38));
    return { offset: distance*(1-fall*fall)+settle.lift*size*.65, squash:settle.squash };
  }

  function drawThread(scene) {
    if (!onThread) clearReactions();
    onThread = true;
    const anchor = head.getBoundingClientRect();
    const box = why.getBoundingClientRect();
    const t = Math.max(0, (innerHeight-box.top)/innerHeight);
    const globe = orbit.getBoundingClientRect();
    const targetX = globe.left + globe.width/2;
    const targetY = globe.top + globe.height/2;
    const size = threadSize();
    // Follow the thread past the text, then curve into the top of the globe.
    // Both axes stay attached to live layout coordinates on reverse scroll.
    // Use the section's scroll distance, independent of the pinned gallery.
    const entry = Math.min(.88, Math.max(.62, (targetY-box.top)/innerHeight+.13));
    const phase = t/entry;
    const clock = globeClock(phase>=1,phase<=.6 ? 0 : null);
    const progress = Math.max(clock*ease(phase,.6,1),ease(t,entry,1.02));
    const runway = why.querySelector('#por-que-agento').offsetTop;
    const unfold = Math.min(1,Math.max(0,(-box.top+innerHeight*.035)/Math.max(1,runway)));
    opening.unfold = unfold;
    if (unfold === 1 && done) return true;
    const depth = Math.min(orbit.clientHeight*.28,innerHeight*.16);
    const drop = landing(progress,depth,size);
    const edge = Math.max(size*.62,innerWidth*.028);
    const fromX = anchor.left+anchor.width/2;
    const fromY = anchor.top+anchor.height/2;
    const entryY = targetY-depth;
    const bendY = Math.min(entryY,innerHeight*.81);
    // Wait until the centre clears the live headline before turning inward.
    const clearance = bendY - (targetY-orbit.clientHeight/2);
    const turn = ease(clearance,size*.6,orbit.clientHeight/2-depth)*ease(phase,.46,.99);
    const x = mix(mix(fromX,edge,ease(phase,0,.33)),targetX,turn);
    const y = mix(mix(fromY,bendY,ease(phase,0,.57)),targetY-drop.offset,ease(phase,.7,1));
    // The opaque ceramic core conceals the cards until their edges emerge.
    const diameterNow = size*(1+.72*ease(unfold,0,.2))*(1-.87*ease(unfold,.23,.67));
    const opacity = 1-ease(unfold,.31,.58);
    done = unfold === 1;
    if (done || opacity===0) {
      orb.hidden = true;
      return true;
    }
    if (scene && !scene.context.isContextLost()) {
      orb.hidden = true;
      scene.paintServiceOrb({x,y,size:diameterNow,opacity,squash:drop.squash,shadow:0,cardIndex:3});
    } else {
      orb.hidden = false;
      orb.style.clipPath = 'none';
      orb.style.opacity = String(opacity);
      orb.style.setProperty('--contact','0');
      orb.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${diameterNow/100})`;
    }
    return false;
  }

  function draw(start, scene) {
    active = true;
    if (!stops) measure(start);
    const y = scrollY;

    const travel = Math.max(0,(y-release)/Math.max(1,finish-release));
    const arrival = story ? railClock(travel>=.79, travel<=.42 ? 0 : null)*ease(travel,.45,.79) : 1;
    const complete = y >= finish && arrival === 1;
    if (complete && why) {
      head.style.visibility = 'hidden';
      return drawThread(scene);
    }
    if (onThread) { globeClock(false,0); opening.unfold = 0; }
    onThread = false;
    if (complete && done) return true;
    done = complete;
    head.style.visibility = complete ? '' : 'hidden';
    if (complete) {
      orb.hidden = true;
      clearReactions();
      return true;
    }

    // Measure the stairs after the camera move so the contact points follow it.
    const zoom = ease(y,stops[3],lastStep)*(1-ease(y,release,finish));
    photos[3].style.setProperty('--camera-scale',(1+.036*zoom).toFixed(5));
    const rects = photos.map(el => el.getBoundingClientRect());
    const arch = point(rects[0], [249, 263]);
    const photo = rects[3];

    let ball;
    let height = 0;
    let squash = 0;
    let opacity = 1;

    let shadow = 1;
    let clip = 'none';
    let cardIndex = 0;
    let lensRefract = 0;
    let lensTurn = 0;
    let socketDepth = 0;
    let dialPress = 0;
    let dialTurn = 0;
    let ledWarmth = 0;
    let prismKiss = 0;
    let causticShift = 0;

    const playhead = advance(y);

    if (playhead < 3) {
      const source = Math.floor(playhead);
      const local = playhead - source;
      // On phones the next photograph enters later, below the card copy.
      const p = innerWidth > 900 ? local : local < .52
        ? local * .36 / .52 : .36 + (local-.52) * .64 / .48;
      const handoff = source === 2 ? .37 : source === 1 ? .33 : .30;
      const entry = rects[source+1].top;
      const velocity = diameter * 1.6;
      if (p < handoff) {
        cardIndex = source;
        const rect = rects[source];
        // Exit within the actual photograph. The next descent starts flush
        // with the upper crop of its own image, on the landing's vertical axis.
        if (source === 2) {
          ball = onTube(rect,y);
          clip = `inset(0 0 0 ${Math.max(0,rect.left)}px)`;
          shadow = ease(ball.x,rect.left,rect.left+diameter);
        } else {
          const rest = source === 0 ? arch : point(rect,[socket.x,socket.y]);
          const drop = ease(p,.045,handoff);
          const lip = rest.y + diameter*.59;
          ball = {...rest, y: rest.y + drop*diameter*1.1};
          clip = `inset(0 0 ${Math.max(0,innerHeight-lip)}px 0)`;
          if (source === 1 && scene && !scene.context.isContextLost()) {
            // Trace the near edge of the existing ceramic socket in photo space.
            // Its front wall progressively hides the ball as it sinks.
            socketDepth = drop;
            const cx = rest.x;
            const rim = rest.y + diameter/2;
            const rx = diameter*.54;
            const ry = diameter*.145;
            ball.y = rest.y + drop*diameter*1.18;
            clip = `path("M0 0 H${innerWidth} V${rim} H${cx+rx} A${rx} ${ry} 0 0 1 ${cx-rx} ${rim} H0 Z")`;
          }
          shadow = 1-ease(drop,0,.62);
          if (source === 0) {
            lensRefract = (1-drop)*.32;
            lensTurn = Math.sin(drop*Math.PI)*5;
          } else {
            dialTurn = 210;
          }
        }
      } else if (source === 0) {
        cardIndex = 1;
        const t = Math.min(1, (p - handoff) / (.98 - handoff));
        ({ ball, height, squash, clip, opacity, shadow } = cubeBall(rects[1], t, entry, velocity*(.98-handoff)));
        dialTurn = Math.max(0, (t - 0.34) / 0.66) * 210;
        dialPress = Math.sin(Math.PI * ease(t, .19, .38));
        if (ball.y-diameter/2 < entry) clip = `inset(${Math.max(0,entry)}px 0 0 0)`;
      } else {
        cardIndex = source + 1;
        const next = rects[cardIndex];
        const landing = source === 1 ? .54 : .66;
        const u = Math.min(1, (p - handoff) / (landing - handoff));
        const settle = ceramicSettle(Math.max(0, (p - landing) / .065));
        const b = source === 1 ? point(next, [385, 179]) : point(photo, stairs[0]);
        height = fallHeight(b.y-entry+diameter/2, u, velocity*(landing-handoff)) + settle.lift * b.size * .36;
        squash = settle.squash;
        ball = { ...b, y: b.y - height };
        if (ball.y-diameter/2 < entry) clip = `inset(${Math.max(0,entry)}px 0 0 0)`;
        if (source === 1) {
          ball = onTube(next,y);
          ball.y -= height;
          ledWarmth = ease(u,.72,1)*(1-ease(p,.64,.94));
        }
        shadow = ease(u,0,.4);
      }
    } else if (y < lastStep) {
      cardIndex = 3;
      const step = (playhead - 3) * (stairs.length - 1);
      const i = Math.min(stairs.length - 2, Math.floor(step));
      const u = Math.min(1, (step - i) / .92);
      const ground = between(point(photo, stairs[i]), point(photo, stairs[i + 1]), u);
      const arc = 4 * u * (1 - u);
      height = arc * ground.size * 0.84;
      ball = { ...ground, y: ground.y - height };
      squash = .065 * Math.sin(Math.PI * Math.min(1, (step-i)/.12));
      shadow = 1;
      prismKiss = Math.exp(-(((step - 3.6) / 2.2) ** 2));
      causticShift = (step - 3.5) * 8;
    } else {
      cardIndex = 3;
      const p = Math.max(0,y-release) / (finish-release);
      const end = head.getBoundingClientRect();
      const target = { x: end.left + end.width / 2, y: end.top + end.height / 2, size: Math.max(8, end.width) };
      const floor = point(photo, stairs.at(-1));
      if (story) {
        const size = threadSize();
        // Roll over the lip, round the lower edge of the card and settle
        // vertically. Never crop the sphere or switch its origin mid-flight.
        const lip = cards[3].getBoundingClientRect().bottom;
        const gutter = Math.max(size*.56,innerWidth*.028);
        const depth = Math.min(88,innerHeight*.10);
        const drop = landing(arrival,depth,size);
        const gap = Math.min(innerHeight*.82,lip+diameter*.8);
        const turn = ease(p,.15,.65);
        const align = ease(p,.68,.79);
        const down = ease(p,.34,.79);
        ball = {
          x:mix(mix(floor.x,gutter,turn),target.x,align),
          y:mix(mix(floor.y,gap,ease(p,0,.23)),target.y-drop.offset,down),
          size:mix(diameter,size,ease(p,.12,.72)),
        };
        squash = drop.squash;
      } else {
        // Join the moving particle field, then settle on the live SVG anchor.
        const narrow = innerWidth <= 900;
        const join = ease(p,0,.46);
        const descend = ease(p,.34,.88);
        const arrive = ease(p,narrow ? .81 : .68,.975);
        const size = mix(diameter,target.size,ease(p,.45,.98));
        const crest = Math.min(innerHeight*.59,floor.y+diameter*2.8);
        const clearance = narrow ? 12 : 32;
        const rideY = mix(crest,Math.min(innerHeight*.86,target.y-clearance),descend);
        const drop = ease(p,.88,1);
        const cy = mix(mix(floor.y,rideY,join),target.y,drop);
        const phase = (cy-pageFlow.top)*Math.PI*2/Math.min(1500,860+innerWidth*.48)-pageFlow.time*.34;
        const center = currentCenter(innerWidth,phase);
        const lane = narrow ? innerWidth-size*.68-3+(center-innerWidth*.945)*.14 : center;
        ball = {
          x:mix(mix(floor.x,lane,join),target.x,arrive),
          y:cy, size,
        };
      }
      shadow = 1-ease(p,0,.18);
      height = ease(p,0,.18)*diameter*.7;
    }

    photos[0]?.style.setProperty('--floor-shadow',String(lensRefract/.32));
    photos[0]?.style.setProperty('--lens-refract', lensRefract.toFixed(3));
    photos[0]?.style.setProperty('--lens-turn', `${lensTurn.toFixed(1)}deg`);
    photos[1]?.style.setProperty('--dial-press', dialPress.toFixed(3));
    photos[1]?.style.setProperty('--dial-turn', `${dialTurn.toFixed(1)}deg`);
    photos[2]?.style.setProperty('--led-warmth', ledWarmth.toFixed(3));
    // Only the signal responds on its own clock. The ball remains scroll-bound.
    const tubeX = (ball.x-rects[2].left)*480/rects[2].width;
    photos[2]?.classList.toggle('signal-active',cardIndex === 2 && tubeX < 316 && tubeX > 105);
    photos[3]?.style.setProperty('--prism-kiss', prismKiss.toFixed(3));
    photos[3]?.style.setProperty('--caustic-shift', `${causticShift.toFixed(1)}px`);

    if (scene && !scene.context.isContextLost()) {
      orb.hidden = true;
      scene.paintServiceOrb({
        x: ball.x,
        y: ball.y,
        size: ball.size,
        exit: why ? 0 : ease(y,release+(finish-release)*.78,finish),
        height,
        squash,
        opacity,
        shadow,
        cardIndex,
        socketDepth,
        ledWarmth,
        clip,
      });
    } else {
      orb.hidden = false;

      // Convert viewport insets to sphere-local percentages for CSS fallback.
      const edges = clip.match(/[.0-9]+/g);
      if (edges) {
        const offsets = [ball.y, innerWidth - ball.x, innerHeight - ball.y, ball.x];
        const inset = edges.map((edge,i) => Math.max(0, 50 + (Number(edge)-offsets[i])*100/ball.size));
        orb.style.clipPath = `inset(${inset.join('% ')}%)`;
      } else orb.style.clipPath = 'none';
      orb.style.opacity = String(opacity);
      orb.style.setProperty('--contact', String(shadow));
      orb.style.transform = `translate3d(${ball.x}px,${ball.y}px,0) translate(-50%,-50%) scale(${ball.size / 100})`;
    }
    return false;
  }

  return { measure, draw, reset, dispose: reset };
}
