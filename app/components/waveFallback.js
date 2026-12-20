// Slice only the middle band so the three nodes stay anchored without WebGL.
export function canvasWave(canvas,image,{x,y,w,h}) {
  const ctx = canvas.getContext('2d');
  let edges;
  function resize(width,height,axis) {
    canvas.width = width*2;
    edges = axis.map(x=>Math.round((x+1)*width));
    canvas.height = h*2;
    ctx.scale(1,2);
  }
  function draw(offsets) {
    ctx.clearRect(0,0,canvas.width,h);
    const step = w/(offsets.length-1);
    const mid = Math.floor(h/2);
    for (let i=0;i<offsets.length-1;i++) {
      const left = step*i;
      const split = Math.round(mid-offsets[i]*h/2);
      ctx.drawImage(image,x+left,y,step,mid,edges[i],0,edges[i+1]-edges[i],split);
      ctx.drawImage(image,x+left,y+mid,step,h-mid,edges[i],split,edges[i+1]-edges[i],h-split);
    }
  }
  return {resize,draw};
}
