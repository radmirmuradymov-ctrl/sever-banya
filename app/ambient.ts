// Неравномерные края пара. Создаём текстуры один раз и переиспользуем в каждом кадре.
export function mistTexture(){
  const tile=document.createElement('canvas')
  const n=tile.width=tile.height=128
  const ctx=tile.getContext('2d')!
  const pixels=ctx.createImageData(n,n)
  const field=Float32Array.from({length:4096},()=>Math.random())
  const smooth=(x:number)=>x*x*(3-2*x)
  function noise(x:number,y:number){
    const a=Math.floor(x),b=Math.floor(y)
    const tx=smooth(x-a),ty=smooth(y-b)
    const at=(row:number)=>field[row*64+a]*(1-tx)+field[row*64+a+1]*tx
    return at(b)*(1-ty)+at(b+1)*ty
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const u=x/n,v=y/n
    const falloff=Math.max(0,1-4*((u-.5)**2+(v-.5)**2))
    const dx=u+.16*noise(4*u,5*v),dy=v+.19*noise(5*u,3*v)
    const swirl=.45*noise(6*dx,4*dy)+.31*noise(11*dx,9*dy)+.17*noise(22*dx,19*dy)+.07*noise(45*dx,42*dy)
    const offset=(y*n+x)*4
    pixels.data[offset]=249
    pixels.data[offset+1]=248
    pixels.data[offset+2]=245
    pixels.data[offset+3]=255*falloff**1.8*Math.max(0,swirl-.24)*1.65
  }
  ctx.putImageData(pixels,0,0)
  return tile
}

type Wisp={x:number,y:number,vx:number,born:number,life:number,phase:number,texture:HTMLCanvasElement}

export function steamTrail(canvas:HTMLCanvasElement,tiles:HTMLCanvasElement[],light:boolean){
  const particles:Wisp[]=[]
  let last:{x:number,y:number,t:number}|undefined
  function move(e:PointerEvent){
    if(e.pointerType==='touch'&&e.type==='pointermove')return
    const t=performance.now()
    if(last&&t-last.t<14)return
    const rect=canvas.getBoundingClientRect()
    const x=(e.clientX-rect.left)/rect.width, y=(e.clientY-rect.top)/rect.height
    if(x<0||x>1||y<0||y>1)return
    const touch=e.pointerType==='touch'
    const from=last&&t-last.t<125&&!touch?last:{x,y,t}
    const dx=(x-from.x)*rect.width,dy=(y-from.y)*rect.height
    const distance=Math.hypot(dx,dy)
    if(from===last&&distance<7)return
    const amount=touch?5:Math.min(5,Math.max(1,Math.ceil(distance/17)))
    for(let i=1;i<=amount;i++){
      const phase=Math.random()*Math.PI*2
      particles.push({
        x:from.x+(x-from.x)*i/amount, y:from.y+(y-from.y)*i/amount,
        vx:Math.max(-24,Math.min(24,dx*.5)), born:t,life:1200+Math.random()*650,phase,
        texture:tiles[Math.floor(Math.random()*tiles.length)]
      })
    }
    const limit=light?26:68
    if(particles.length>limit)particles.splice(0,particles.length-limit)
    last={x,y,t}
  }
  function draw(ctx:CanvasRenderingContext2D,ms:number){
    if(!particles.length)return
    const w=canvas.width,h=canvas.height
    const scale=Math.min(1.25,Math.max(.8,canvas.clientWidth/1440))*w/canvas.clientWidth
    ctx.save()
    for(let i=particles.length-1;i>=0;i--){
      const part=particles[i],age=Math.max(0,(ms-part.born)/part.life)
      if(age>=1){particles.splice(i,1);continue}
      const a=part.phase
      const drift=part.vx*age+Math.sin(a+age*5)*(5+age*23)+Math.sin(age*9+a*.28)*18*age
      const lift=(72+Math.cos(a)*35)*age+42*age*age
      const size=(48+117*age+12*Math.cos(a))*scale
      ctx.save()
      ctx.translate(w*part.x+drift*scale,h*part.y-lift*scale)
      ctx.rotate(Math.sin(a)*(.2+age*1.9))
      ctx.globalAlpha=.27*Math.min(1,age*11)*(1-age)**1.45
      ctx.drawImage(part.texture,-size*.52,-size*.41,size*1.04,size*.82)
      ctx.restore()
    }
    ctx.restore()
  }
  return {draw,move,clear(){particles.length=0;last=undefined}}
}
