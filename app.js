const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const local = (en, zh) => chinese ? zh : en;
const pad = n => String(n).padStart(2,'0');
const duration = t => Math.floor(t/60) + ':' + pad(Math.floor(t%60));
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
let chinese = location.search.includes('lang=zh');
let mode = 'student';
let group = 'real', current = 'real-2';
const movie = $('#movie'), stage = $('#stage'), rail = $('#rail');
const items = () => Object.keys(clips).filter(name => name.startsWith(group+'-'));
const seek = $('#seek');
const languageNodes = all('[data-zh]');
languageNodes.forEach(el => el.dataset.en = el.textContent);
function describe(el, text) {
  el.setAttribute('aria-label',text);
  el.title = text;
}
function updatePlay() {
  const playing = !movie.paused && !movie.ended;
  $('#centralPlay').hidden = playing;
  $('#toggle').innerHTML = icon(playing ? 'pause' : 'play');
  describe($('#toggle'),playing ? local('Pause','暂停') : local('Play','播放'));
}
function updateProgress() {
  const length = clips[current];
  const t = movie.currentTime;
  seek.value = Math.round(t/length*1000);
  seek.style.setProperty('--pos',seek.value/10+'%');
  $('#time').textContent = duration(t)+' / '+duration(length);
  seek.setAttribute('aria-valuetext',$('#time').textContent);
}
function updateClip() {
  const platform = (group === 'b1' ? 'B1' : 'B2')+' + Z1';
  $('#platform').textContent = platform;
  $('#scene').textContent = group === 'real' ? local('Real World','实机演示') : local('Simulation','仿真演示');
  $('#count').textContent = pad(items().indexOf(current)+1)+' / '+pad(items().length);
  movie.setAttribute('aria-label', $('#scene').textContent+' · '+platform+' · '+current.split('-')[1]);
  all('.thumb').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===current)));
  updateProgress();
  updatePlay();
}
function drawRail() {
  all('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===group)));
  rail.replaceChildren();
  items().forEach(id=>{
    const b = document.createElement('button');
    b.className = 'thumb';
    b.dataset.id = id;
    describe(b,local('Play clip ','播放片段 ')+id.split('-')[1]);
    b.innerHTML = '<img loading="lazy" alt="" src="media/'+id+'.jpg"><span>'+duration(clips[id])+'</span>';
    b.onclick = () => selectClip(id,true);
    rail.append(b);
  });
  updateClip();
}
async function playMovie() {
  try { await movie.play(); }
  catch (e) {
    if(e.name==='AbortError') return;
    updatePlay();
    if(movie.error) {
      const a = document.createElement('a');
      a.href=movie.src;
      a.textContent=local('Open video file ↗','打开视频文件 ↗');
      a.target='_blank';
      a.className='fallback';
      stage.querySelector('.fallback')?.remove();
      stage.append(a);
    }
  }
}
function selectClip(name, play) {
  movie.pause();
  stage.classList.remove('started');
  current = name;
  stage.querySelector('.fallback')?.remove();
  stage.classList.toggle('sim',group!=='real');
  movie.poster = 'media/'+name+'.jpg';
  movie.src = 'media/'+name+'.mp4';
  movie.load();
  movie.playbackRate = movie.defaultPlaybackRate;
  updateClip();
  const selected = $('.thumb[aria-pressed=true]');
  const diff = selected.getBoundingClientRect().left - rail.getBoundingClientRect().left;
  if(diff < 0 || diff + selected.offsetWidth > rail.clientWidth) {
    rail.scrollLeft += diff + (selected.offsetWidth-rail.clientWidth)/2;
  }
  if (play) playMovie();
}
function step(delta) {
  const list = items();
  selectClip(list[(list.indexOf(current)+delta+list.length)%list.length],!movie.paused);
}
function toggle() { if (movie.paused) playMovie(); else movie.pause(); }
movie.controls = false;
stage.classList.add('enhanced');
movie.onclick = $('#centralPlay').onclick = $('#toggle').onclick = toggle;
movie.onplay = () => {
  stage.classList.add('started');
  updatePlay();
  if(!document.fullscreenElement && !stage.classList.contains('maximized')) {
    const bounds = stage.getBoundingClientRect();
    if(bounds.bottom>innerHeight || bounds.top<0) stage.scrollIntoView({block:'nearest'});
  }
};
movie.onpause = movie.onended = updatePlay;
movie.onseeking = () => stage.classList.add('started');
movie.ontimeupdate = updateProgress;
$('#prev').onclick = () => step(-1);
$('#next').onclick = () => step(1);
seek.oninput = () => {
  const at = seek.value/1000*clips[current];
  if(movie.readyState===0) {
    const name = current;
    movie.addEventListener('loadedmetadata',()=>{if(current===name) movie.currentTime=at},{once:true});
    movie.preload='auto';
    movie.load();
  } else movie.currentTime = at;
  seek.style.setProperty('--pos',seek.value/10+'%');
};
$('#speed').onclick = () => {
  const rates = [0.5,0.75,1,1.25,1.5,2];
  const rate = rates[(rates.indexOf(movie.playbackRate)+1)%rates.length];
  movie.defaultPlaybackRate = movie.playbackRate = rate;
  $('#speed').textContent = rate+'×';
};
$('#full').onclick = async () => {
  if(document.fullscreenElement) return document.exitFullscreen();
  if(stage.requestFullscreen) {
    try { return await stage.requestFullscreen(); } catch {}
  }
  if(movie.webkitEnterFullscreen && movie.readyState) return movie.webkitEnterFullscreen();
  stage.classList.toggle('maximized');
};
all('[data-group]').forEach(b=>b.onclick = () => {
  if(group===b.dataset.group) return;
  group = b.dataset.group;
  const playing = !movie.paused;
  current = items()[0];
  drawRail();
  rail.scrollLeft=0;
  selectClip(current,playing);
});

// Table 2, ordered by difficulty. Each pair is [privileged teacher, visual student].
const simulation = [
  ['VBC-D',57.5,28.6,57.4,29.0,48.7,19.1,42.7,16.0],
  ['DQ-Net',84.8,58.7,67.9,24.1,78.6,40.2,77.6,39.7],
  ['w/o DCPC',70.3,58.8,52.6,23.5,64.1,42.2,63.9,39.9],
  ['w/o GRMS',67.7,35.5,37.2,18.7,61.8,31.9,52.4,27.9],
  ['Ours',93.1,80.3,71.8,42.9,86.2,57.4,80.2,52.8]
];
function drawResults() {
  const hardware = mode==='hardware', student = mode==='student';
  const names = hardware ? [local('Translation','水平平移'), local('Arc','水平弧线'),local('Spatial','空间轨迹')] : ['L1','L2','L3','L4'];
  const series = n => simulation[n].filter((v,i)=>i>0 && i%2===(student?0:1));
  const baseline = hardware ? [3,3,2] : series(1);
  const ours = hardware ? [4,3,3] : series(4);
  const bar = (v,cls) => '<div class="'+cls+'" style="width:'+(hardware?v*20:v)+'%"><span>'+(hardware?v+'/5':v.toFixed(1)+'%')+'</span></div>';
  $('#bars').classList.toggle('hardware',hardware);
  $('#bars').innerHTML = names.map((n,i)=>'<div class="row">'+n+'<div class="pair">'+bar(baseline[i],'base')+bar(ours[i],'ours')+'</div></div>').join('');
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  if(hardware) {
    $('#gain').textContent='10 / 15';
    $('#comparison').textContent=local('The B2 grasped the object in 66.7% of trials. DQ-Net succeeded in 8 of 15 trials (53.3%).','B2 实机抓取成功率为 66.7%。基线成功 8 次，共试验 15 次，成功率为 53.3%。');
    $('#context').textContent=local('Table 6. Each method ran five trials per trajectory. Within 10 s of target motion, the robot had to lift the object at least 10 cm above its release height and hold it for 3 continuous seconds.','论文表 6。每种方法在每条轨迹上测试 5 次。目标开始移动后，机器人须在 10 秒内将物体抬至释放高度以上至少 10 厘米，并连续保持 3 秒。');
  } else {
    const from = student?'40.68%':'77.23%', to = student?'58.35%':'82.83%';
    $('#gain').textContent='+'+(student?'17.68':'5.60')+local(' pp',' 个百分点');
    $('#comparison').textContent=local('Mean grasp success rose from '+from+' to '+to+' across all four DQ-Bench levels. The gain is in percentage points, calculated before rounding.','四级任务的平均抓取成功率从 '+from+' 提高到 '+to+'。增幅在均值取整前计算。');
    $('#context').textContent=local('Table 2 · B1 + Z1. L1 and L2 use fixed paths at 0–0.15 and 0.15–0.30 m/s. L3 adds random planar motion, and L4 adds vertical motion. Each base has its own retrained teacher and distilled student.','论文表 2 · B1 + Z1。前两级采用固定路径，速度分别为每秒 0–0.15 米和 0.15–0.30 米。第三级引入随机平面运动，第四级加入竖直运动。每种底盘策略均配套重新训练的教师策略和蒸馏得到的学生策略。');
  }
  const headers = [local('Method','方法'),...['L1','L2','L3','L4'].flatMap(n=>[n+local(' · T',' 教师'),n+local(' · S',' 学生')])];
  const labels = ['VBC-D', 'DQ-Net',local('Ours w/o DCPC','移除 DCPC'),local('Ours w/o GRMS','移除 GRMS'),local('Ours','本文方法')];
  $('#ablation').innerHTML = '<caption>'+local('Table 2 · Grasp success (%). T = teacher, S = student. VBC-D uses published results.','论文表 2 · 各级抓取成功率（%）。VBC-D 为已发表的对比数据。')+'</caption><thead><tr>'+headers.map(x=>'<th scope="col">'+x+'</th>').join('')+'</tr></thead><tbody>'+simulation.map((r,i)=>'<tr><th scope="row">'+labels[i]+'</th>'+r.slice(1).map(x=>'<td>'+x.toFixed(1)+'</td>').join('')+'</tr>').join('')+'</tbody>';
}
all('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;drawResults()});
function translate() {
  document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  languageNodes.forEach(el=>el.textContent=chinese?el.dataset.zh:el.dataset.en);
  describe($('#prev'),local('Previous clip','上一段'));
  describe($('#next'),local('Next clip','下一段'));
  describe($('#centralPlay'),local('Play','播放'));
  describe($('#speed'),local('Playback speed','播放速度'));
  describe($('#full'),local('Toggle full screen','切换全屏'));
  describe($('#menuBtn'),local('Menu','菜单'));
  all('.dismiss').forEach(b=>describe(b,local('Close','关闭')));
  seek.setAttribute('aria-label',local('Seek','播放进度'));
  $('#demos').setAttribute('aria-label',local('Demonstrations','演示'));
  drawRail();
  drawResults();
}
$('#language').onclick = ()=>{chinese=!chinese;translate()};
const nav = $('#nav');
function menu(open) {
  nav.classList.toggle('open',open);
  $('#menuBtn').setAttribute('aria-expanded',String(open));
  $('#menuBtn').innerHTML=icon(open?'close':'menu');
}
$('#menuBtn').onclick=()=>menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{
  if(nav.classList.contains('open') && !e.composedPath().includes($('#menuBtn'))) menu(false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') {menu(false);stage.classList.remove('maximized')}
  if(!document.fullscreenElement && !stage.contains(e.target)) return;
  if(e.target===seek) return;
  if(e.key==='ArrowLeft')step(-1);
  if(e.key==='ArrowRight')step(1);
});
const links = all('nav a');
function markSection() {
  const atBottom = window.scrollY+innerHeight>=document.documentElement.scrollHeight-3;
  const active = atBottom ? links[links.length-1] : links.filter(a=>$(a.hash).getBoundingClientRect().top<=115).pop()||links[0];
  for (const a of links) {
    if(a===active) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',markSection,{passive:true});
window.addEventListener('resize',markSection);
all('[data-open]').forEach(b=>b.onclick=()=>{
  movie.pause();
  document.getElementById(b.dataset.open).showModal();
});
all('dialog').forEach(d=>{
  d.querySelector('.dismiss').onclick=()=>d.close();
  d.addEventListener('click',e=>{
    const r=d.getBoundingClientRect();
    if(e.target===d && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
  });
});
let copyTimer;
$('#copyBtn').onclick=async ()=>{
  let ok=false;
  try {await navigator.clipboard.writeText($('#citation').textContent);ok=true}
  catch {
    const range=document.createRange();range.selectNodeContents($('#citation'));
    const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
    try {ok=document.execCommand('copy')} catch {}
    if(ok)selection.removeAllRanges();
  }
  const label=$('#copyBtn span');
  label.textContent=ok?local('Copied','已复制'):local('Selected · copy manually','已选中，请手动复制');
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>label.textContent=chinese?label.dataset.zh:label.dataset.en,2300);
};
translate();
markSection();
