// Positions are in the image's pixel coordinates. Each sphere lands in a
// shallow curved seat matching the photographed Agento sculpture.
const gravity = 1640;
const seatRadius = 78;
const seatWidth = 35;

function seatHeight(ball) {
  return ball.y - ball.offset ** 2 / (2 * seatRadius);
}

export function resetDeskBall(ball, index, reduced) {
  const offsets = [-23, 24, -14];
  ball.offset = reduced ? 0 : offsets[index];
  ball.position = reduced ? ball.y : ball.y - (index === 2 ? 150 : 225);
  ball.vx = reduced ? 0 : -offsets[index] * .53;
  ball.vy = 0;
  ball.delay = reduced ? 0 : index * .12;
  ball.grounded = reduced;
  ball.sleeping = reduced;
  ball.rotation = 0;
}

export function stepDeskBall(ball, dt) {
  if (ball.sleeping) return false;
  if (ball.delay > 0) {
    ball.delay = Math.max(0, ball.delay - dt);
    return true;
  }

  const previousOffset = ball.offset;
  if (ball.grounded) {
    // Gravity projected onto the seat, plus rolling resistance.
    ball.vx += (-gravity * ball.offset / seatRadius - 7 * ball.vx) * dt;
    ball.offset += ball.vx * dt;
    ball.position = seatHeight(ball);
    ball.vy = -ball.offset / seatRadius * ball.vx;
    if (Math.abs(ball.offset) < .5 && Math.abs(ball.vx) < 2) {
      ball.offset = 0;
      ball.position = ball.y;
      ball.vx = ball.vy = 0;
      ball.sleeping = true;
    }
  } else {
    ball.vy += gravity * dt;
    ball.offset += ball.vx * dt;
    ball.position += ball.vy * dt;
    if (Math.abs(ball.offset) > seatWidth) {
      ball.offset = Math.sign(ball.offset) * seatWidth;
      ball.vx *= -.35;
    }
    const surface = seatHeight(ball);
    if (ball.position >= surface) {
      ball.position = surface;
      const slope = -ball.offset / seatRadius;
      const normalLength = Math.hypot(slope, 1);
      const nx = slope / normalLength;
      const ny = -1 / normalLength;
      const normalSpeed = ball.vx * nx + ball.vy * ny;
      const tangentSpeed = (ball.vx * -ny + ball.vy * nx) * .72;
      const rebound = Math.max(0, -normalSpeed) * .39;
      ball.vx = -ny * tangentSpeed + nx * rebound;
      ball.vy = nx * tangentSpeed + ny * rebound;
      if (rebound < 40) ball.grounded = true;
    }
  }
  ball.rotation -= (ball.offset - previousOffset) / ball.radius;
  return !ball.sleeping;
}
