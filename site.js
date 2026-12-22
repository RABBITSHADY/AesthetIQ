'use strict';
const el = id => document.getElementById(id);
const rank = candidates.map((_, i) => i).sort((a,b) => candidates[b].score-candidates[a].score);
const high = Math.max(...candidates.flatMap(c => c.risk.flat()));
const value = i => (100*candidates[i].score).toFixed(2);
const label = i => '候选 '+String.fromCharCode(65+i);
let active=rank[0], coverHeat=false, heat=false, adopted=null, pair=[];
const scale = [[26,45,120],[21,178,216],[94,232,170],[255,223,64],[255,50,15]];
function paint(canvas, i) {
  const ctx=canvas.getContext('2d'), image=ctx.createImageData(7,7);
  candidates[i].risk.flat().forEach((v,n)=>{
    const x=v/high*4, j=Math.min(3,Math.floor(x)), t=x-j;
    const rgb=scale[j].map((b,k)=>b*(1-t)+scale[j+1][k]*t);
    image.data.set([...rgb,255],n*4);
  });
  ctx.putImageData(image,0,0);
}
function media(i, shown){
  const box=document.createElement('button');
  box.className='photo'; box.setAttribute('aria-label','放大'+label(i));
  const img=new Image(); img.src=candidates[i].image; img.alt=label(i)+' · AI 生成的精华瓶海报';
  box.append(img);
  if(shown) {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=7;
    canvas.setAttribute('aria-label','局部风险响应');
    paint(canvas,i); box.append(canvas);
  }
  box.onclick=()=>{
    const detail=box.cloneNode(true);
    if(shown) paint(detail.querySelector('canvas'),i);
    detail.setAttribute('aria-label','关闭放大');
    const dlg=document.querySelector('dialog');
    detail.onclick=()=>dlg.close();
    detail.onpointermove=e=>{
      const b=el('zoom').getBoundingClientRect();
      detail.style.transformOrigin=((e.clientX-b.left)/b.width*100)+'% '+((e.clientY-b.top)/b.height*100)+'%';
    };
    el('zoom').replaceChildren(detail); dlg.showModal();
  };
  return box;
}
function span(text, cls){
  const s=document.createElement('span'); s.textContent=text; s.className=cls; return s;
}
function hero(){
  const tag=span('美学评分','score');
  tag.append(span(value(active),'value'),span(' / 100','unit'));
  el('cover').replaceChildren(media(active,coverHeat),tag,span('AI 生成 · '+label(active),'caption'));
  el('thumbs').replaceChildren(...rank.map(i=>{
    const btn=document.createElement('button'), pic=new Image();
    btn.setAttribute('aria-label','切换至'+label(i));btn.setAttribute('aria-pressed',i===active);
    pic.src=candidates[i].image;pic.alt='';btn.append(pic);
    btn.onclick=()=>{active=i;hero();el('thumbs').children[rank.indexOf(i)].focus({preventScroll:true})};
    return btn;
  }));
  el('coverHeat').textContent=coverHeat?'查看原图':'风险热图';
  el('coverHeat').setAttribute('aria-pressed',coverHeat);
}
function display(){
  const list=pair.length===2?rank.filter(i=>pair.includes(i)):rank;
  el('grid').classList.toggle('two',list.length===2);
  el('reset').hidden=!pair.length;
  el('original').setAttribute('aria-pressed',!heat);
  el('heat').setAttribute('aria-pressed',heat);
  el('opacity').hidden=el('scale').hidden=!heat;
  el('grid').replaceChildren(...list.map(i=>{
    const card=document.createElement('article'), top=document.createElement('div'), line=document.createElement('div'), buttons=document.createElement('div');
    top.className='stage';line.className=buttons.className='row';
    top.append(media(i,heat),span(i===rank[0]?'模型首选':'排名 '+(rank.indexOf(i)+1),'caption'+(i===rank[0]?' recommended':'')));
    line.append(span(label(i),'name'),span(value(i),'number'));
    const check=document.createElement('button'), decide=document.createElement('button');
    check.textContent=pair.includes(i)?'已选对比':'加入对比';check.setAttribute('aria-pressed',pair.includes(i));
    check.onclick=()=>{pair=pair.includes(i)?pair.filter(j=>j!==i):[...pair,i];display()};
    decide.textContent=adopted===i?'已选为主图':'选作主图';decide.className=adopted===i?'main':'';
    decide.onclick=()=>{adopted=adopted===i?null:i;display()};
    buttons.append(check,decide);card.append(top,line,buttons);return card;
  }));
  const diff=((candidates[list[0]].score-candidates[list[1]].score)*100).toFixed(2);
  const lead=list.length===2?'两张相差 ':pair.length===1?'请再选一张。前两名相差 ':'前两名相差 ';
  el('decision').textContent=lead+diff+' 分。'+(adopted===null?'你可以保留模型首选，也可以改选。':'你选择了'+label(adopted)+'。选择仅在当前页面保留。');
}
el('high').textContent=high.toFixed(4);
el('coverHeat').onclick=()=>{coverHeat=!coverHeat;hero()};
el('heat').onclick=()=>{heat=true;display()};
el('original').onclick=()=>{heat=false;display()};
el('reset').onclick=()=>{pair=[];display()};
el('alpha').oninput=()=>{
  document.documentElement.style.setProperty('--opacity',1-el('alpha').value/100);
  el('percent').value=el('alpha').value+'%';
};
document.querySelectorAll('[data-diagram]').forEach(btn=>btn.onclick=()=>{
  document.querySelectorAll('[data-diagram]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  const a=document.querySelector('.drawing');
  a.href=a.firstChild.src='assets/architecture/'+btn.dataset.diagram+'.svg';
  a.firstChild.alt=btn.textContent+'图';
});
hero(); display();
