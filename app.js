const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2,'0');
const duration = t => Math.floor(t/60) + ':' + pad(Math.floor(t%60));
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
let group = 'real', current = 'real-2';
const movie = $('#movie'), stage = $('#stage'), rail = $('#rail');
const items = () => Object.keys(clips).filter(name => name.startsWith(group+'-'));
const seek = $('#seek');
function describe(el, text) {
  el.setAttribute('aria-label',text);
  el.title = text;
}
function updatePlay() {
  const playing = !movie.paused && !movie.ended;
  $('#centralPlay').hidden = playing;
  $('#toggle').innerHTML = icon(playing ? 'pause' : 'play');
  describe($('#toggle'),playing ? 'Pause' : 'Play');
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
  $('#scene').textContent = group === 'real' ? 'Real World' : 'Simulation';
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
    describe(b,'Play clip '+id.split('-')[1]);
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
      a.textContent='Open video file ↗';
      a.target='_blank';
      a.className='fallback';
      stage.querySelector('.fallback')?.remove();
      stage.append(a);
    }
  }
}
function selectClip(name, play) {
  movie.pause();
  current = name;
  stage.querySelector('.fallback')?.remove();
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
  updatePlay();
  if(!document.fullscreenElement && !stage.classList.contains('maximized')) {
    const bounds = stage.getBoundingClientRect();
    if(bounds.bottom>innerHeight || bounds.top<0) stage.scrollIntoView({block:'nearest'});
  }
};
movie.onpause = movie.onended = updatePlay;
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

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') stage.classList.remove('maximized');
  if (e.target === seek || (!document.fullscreenElement && !stage.contains(e.target))) return;
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'ArrowRight') step(1);
});
drawRail();
