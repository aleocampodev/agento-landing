import { ease } from './waveContact';

const mix = (a, b, t) => a + (b - a) * t;

// Coordinates on the 1672 × 941 studio shot. The clear strip runs in front
// of the laptop. At y=506 the right-hand edge of the wood is at x=1590.
export const seat = { x: 820, y: 56, radius: 57 };
const wood = 506;
const edge = 1590;
const impact = .23;
const rebound = .34;
const roll = .414;
export const exitDesk = .68;

export function deskFrame(progress, close, wide) {
  const pan = ease(progress, rebound, exitDesk);
  const scale = mix(close.scale, wide.scale, pan);
  const top = mix(close.top, wide.top, pan);
  let left = mix(close.left, wide.left, pan);
  const t = Math.max(0, Math.min(progress, exitDesk));
  let x, lift, squash = 0;
  const floor = wood - seat.radius;
  if (t < impact) {
    const u = t / impact;
    x = mix(seat.x, 933, u);
    lift = (floor - seat.y) * (1 - u * u);
  } else if (t < roll) {
    // Two ballistic arcs with diminishing return, then sustained contact.
    const first = t < rebound;
    const u = first ? (t - impact) / (rebound - impact) : (t - rebound) / (roll - rebound);
    x = first ? mix(933, 996, u) : mix(996, 1040, u);
    lift = 4 * u * (1 - u) * (first ? 97 : 26);
    squash = (first ? .10 : .045) * Math.max(0, 1 - u * 6);
  } else {
    x = mix(1040, edge, ease(t, roll, exitDesk));
    lift = 0;
  }
  if (t > rebound) {
    // Track the ball as we pull back, keeping the edge ahead of it on screen.
    const origin = close.left + 996 * close.scale;
    const end = wide.left + edge * wide.scale;
    const screenX = mix(origin, end, (x - 996) / (edge - 996));
    left = screenX - x * scale;
  }
  const size = seat.radius * 2 * scale;
  return {
    left, top, scale, pan,
    x: left + x * scale,
    y: top + (floor - lift) * scale,
    size,
    height: lift * scale,
    squash,
    rotation: -(x - seat.x) / seat.radius,
    shadow: ease(t, .07, impact),
  };
}

// Use the same vertical centreline for the particle ribbon and the ball.
// The first bend starts level with the lip of the table.
export function waveX(y, edgeBall, width, height) {
  const margin = Math.max(24, width * .065);
  const bend = Math.min(width * .026, 44);
  return width - margin + bend * Math.sin((y - edgeBall.y) * Math.PI * 2 / height);
}

export function leaveDesk(t, edgeBall, width, height, target) {
  // The panel rises under the sphere. Project its seat to the end of the
  // transition instead of chasing a target moving upwards on every frame.
  const rideSize = Math.min(edgeBall.size, Math.max(target.size, width <= 780 ? 24 : 34));
  const reachWave = ease(t, 0, .21);
  // In the single-column layout, stay in the right gutter until the copy
  // has passed. The ball crosses into the card only above its photograph.
  const stacked = width <= 900;
  const align = stacked ? ease(t, .89, .963) : ease(t, .51, .85);
  const descend = Math.min(1, t / .85);
  const drop = Math.max(0, (t - .85) / .15);
  const distance = target.y - edgeBall.y;
  const depth = Math.min(target.depth * (stacked ? .34 : 1), distance * .61);
  const entry = distance - depth;
  // Start falling under gravity, slow on the wave and leave it from above.
  const y = edgeBall.y + entry * ease(descend, 0, 1) + depth * drop * drop;
  const lane = waveX(y, edgeBall, width, height);
  const side = stacked ? mix(lane, width - rideSize * .85, ease(t, .49, .62)) : lane;
  const size = mix(mix(edgeBall.size, rideSize, reachWave), target.size, align);
  return {
    x: mix(mix(edgeBall.x, side, reachWave), target.x, align),
    y, size,
    shadow: ease(drop, .65, 1),
    height: depth * (1 - drop * drop),
    rotation: mix(edgeBall.rotation, edgeBall.rotation - Math.PI * 2, t),
  };
}
