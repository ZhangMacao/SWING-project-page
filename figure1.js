(() => {
  const figure = document.querySelector("#figure-1");
  if (!figure) return;
  const select = selector => figure.querySelector(selector);
  const svgNS = "http://www.w3.org/2000/svg";
  function svg(tag, attributes) {
    const element = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
    return element;
  }

  // The blue and green limbs use the same projected hip-hop poses as the paper.
  const parents = [-1,0,0,0,1,2,3,4,5,6,7,8,9,9,9,12,13,14,16,17,18,19,20,21];
  const right = new Set([2,5,8,11,14,17,19,21,23]);
  const poseGroups = [];
  figure.querySelectorAll("[data-pose]").forEach(drawing => {
    const kind = drawing.dataset.pose;
    const poses = window.swingFigurePoses?.[kind];
    if (!poses) return;
    drawing.replaceChildren();
    poses.forEach((joints, index) => {
      const group = svg("g", {transform: `translate(${25+index*50} 8) scale(.87)`});
      joints.forEach(([x,y], i) => {
        if (i === 0) return;
        const [px,py] = joints[parents[i]];
        const color = kind === "dataset" ? (right.has(i) ? "#235e8e" : "#287e77") : "#b5dbf4";
        group.append(svg("line", {x1:px,y1:py,x2:x,y2:y,stroke:color,"stroke-width":2.4,"stroke-linecap":"round"}));
      });
      for (const [x,y] of joints) group.append(svg("circle", {cx:x,cy:y,r:1.65,fill:kind==="dataset"?"#234552":"#e3f1ff"}));
      drawing.append(group);
      poseGroups.push({group,index});
    });
  });

  // Diagrammatic samples of screening and same-song replacement, not counts.
  const screen = select('[data-pattern="screen"]');
  const pool = select('[data-pattern="pool"]');
  screen.replaceChildren();
  pool.replaceChildren();
  pool.append(svg("rect",{x:11,y:11,width:110,height:45,rx:2,fill:"#eaf1f4",stroke:"#a3bac9"}),
              svg("rect",{x:7,y:15,width:110,height:45,rx:2,fill:"#f4f7f7",stroke:"#a3bac9"}),
              svg("rect",{x:3,y:19,width:110,height:45,rx:2,fill:"#fff",stroke:"#9db3c1"}));
  const excluded = [2,6,4];
  const replaceCells = [];
  for (let row=0; row<3; row++) {
    for (let col=0; col<9; col++) {
      const x=4+col*14, y=17+row*14, reject=col===excluded[row];
      screen.append(svg("rect",{x,y,width:11,height:10,rx:1.3,fill:reject?"#eed1a8":"#c9d6dc"}));
      if (reject) screen.append(svg("path",{d:`M${x+2} ${y+2}l7 6`,stroke:"#8d581a","stroke-width":1.4}));
      const cell=svg("rect",{x:9+col*11.4,y:25+row*11,width:9,height:8,rx:1,fill:(row+col)%3 ? "#a8c6d6" : "#467ca6"});
      pool.append(cell);
      if (reject) replaceCells.push(cell);
    }
  }
  const scan = svg("path",{d:"M0 11V61",stroke:"#236596","stroke-width":1.5});
  screen.append(scan);

  // Curves use a shared absolute frame axis. Each new publication inherits the
  // eight available imminent frames verbatim; revision affects only its suffix.
  const horizon=60, guard=8, stride=4, rounds=24;
  function proposal(frame,round) {
    return 36 + 14*Math.sin(frame*.115+.45*Math.sin(round*.62))
              + 9*Math.sin(frame*.215+round*.81) + 6*Math.cos(frame*.071-round*.52);
  }
  const plans=[];
  for (let r=0;r<=rounds;r++) {
    const previous=plans[r-1];
    plans.push(Array.from({length:horizon+1},(_,i)=>{
      const target=proposal(r*stride+i,r);
      if (!previous || i+stride>horizon) return target;
      const accepted=previous[i+stride];
      if(i<=guard) return accepted;
      const blend=Math.min(1,(i-guard)/10);
      return accepted+(target-accepted)*blend;
    }));
  }
  function trace(points,start=0) {
    return points.map((y,i)=>`${i?"L":"M"}${((i+start)*380/horizon).toFixed(2)} ${y.toFixed(2)}`).join(" ");
  }
  // This is a schematic amplitude envelope, drawn only on the heard side.
  function wave(round) {
    const upper=[];
    for(let i=0;i<=180;i++){
      const t=i+round*stride;
      const envelope=.25+.75*Math.pow(.5+.5*Math.sin(t*.19+1.3*Math.sin(t*.054)),2);
      const h=1+15*envelope*(.35+.65*Math.abs(Math.sin(t*4.76)+.3*Math.sin(t*1.17)));
      upper.push([i*380/180,h]);
    }
    const edge=(samples,sign)=>samples.map(([x,h])=>`${x.toFixed(1)},${(19+sign*h).toFixed(1)}`).join(" ");
    return "M"+edge(upper,-1)+" L"+edge(upper.reverse(),1)+"Z";
  }
  const oldCurve=select(".sf-old-trace"),newCurve=select(".sf-new-trace"),frozenCurve=select(".sf-frozen-trace");
  const wavePath=select(".sf-waveform"), dancer=select(".sf-dancer"), slider=select("#sf-round"), counter=select("output");
  const play=select(".sf-play"), playIcon=play.querySelector("path"), transport=select(".sf-transport");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let playing=!reduced.matches, visible=false, phase=0, lastTime=null, request=0;
  let drawnRound=-1, drawnPose=-1;
  // Slow the four-frame update interval so a reader can inspect each revision.
  const msPerRound=16000/rounds;
  function draw() {
    const round=Math.floor(phase);
    if(round!==drawnRound) {
      const current=plans[round+1], previous=plans[round].slice(stride);
      oldCurve.setAttribute("d",trace(previous));
      newCurve.setAttribute("d",trace(current.slice(guard),guard));
      frozenCurve.setAttribute("d",trace(current.slice(0,guard+1)));
      wavePath.setAttribute("d",wave(round+1));
      slider.value=String(round+1);
      slider.style.setProperty("--progress",`${round/(rounds-1)*100}%`);
      slider.setAttribute("aria-valuetext",`Replanning round ${round+1} of ${rounds}`);
      counter.value=String(round+1).padStart(2,"0");
      for(const {group,index} of poseGroups) group.setAttribute("opacity",index===Math.floor(round/2)%3 ? 1 : .64);
      replaceCells.forEach((cell,i)=>cell.setAttribute("fill",round%9>=excluded[i] ? "#236596" : "#a8c6d6"));
      drawnRound=round;
    }
    scan.setAttribute("transform",`translate(${4+phase%9*14} 0)`);
    // The recorded G1 example plays at its sampled rate of 12.5 Hz.
    const frame=Math.floor(phase*msPerRound/80)%40;
    if(frame!==drawnPose) {
      dancer.style.backgroundPosition=`${(frame%8)*100/7}% ${Math.floor(frame/8)*25}%`;
      drawnPose=frame;
    }
  }
  function tick(now) {
    if(lastTime!==null) phase=(phase+Math.min(100,now-lastTime)/msPerRound)%rounds;
    lastTime=now;
    draw();
    request=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(request);
    lastTime=null;
    playIcon.setAttribute("d",playing ? "M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" : "M5 3.5 16 10 5 16.5z");
    play.setAttribute("aria-label",playing?"Pause animation":"Play animation");
    play.title=play.getAttribute("aria-label");
    if(playing && visible && !document.hidden) request=requestAnimationFrame(tick);
  }
  function seek(round) {
    playing=false;
    phase=round;
    draw();sync();
  }
  play.addEventListener("click",()=>{playing=!playing;sync();});
  select(".sf-next").addEventListener("click",()=>seek((Math.floor(phase)+1)%rounds));
  slider.addEventListener("input",()=>seek(Number(slider.value)-1));
  reduced.addEventListener("change",()=>{if(reduced.matches){playing=false;sync();}});
  document.addEventListener("visibilitychange",sync);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();}).observe(figure);
  transport.hidden=false;
  draw();sync();
})();
