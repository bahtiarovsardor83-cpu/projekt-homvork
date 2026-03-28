// ===== Плейлист =====
let songs = [
  {id:1,title:"He Won't Go",artist:"Adele",cover:"https://picsum.photos/id/1011/600/600",audio:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3",duration:"4:15"},
  {id:2,title:"Let Me Down Slowly",artist:"Alec Benjamin",cover:"https://picsum.photos/id/201/600/600",audio:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",duration:"4:10"},
  {id:3,title:"Shape of You",artist:"Ed Sheeran",cover:"https://picsum.photos/id/1009/600/600",audio:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",duration:"5:20"}
];

let currentIndex=0;
let audio = new Audio();
let isPlaying=false;

// ===== Playlist Render =====
function renderPlaylist(){
  const container = document.getElementById('playlist-container');
  container.innerHTML="";
  songs.forEach((song,i)=>{
    const div=document.createElement('div');
    div.className=`playlist-item ${i===currentIndex?'active-song':''}`;
    div.innerHTML=`<div class="flex items-center gap-3"><img src="${song.cover}" class="w-12 h-12 rounded-xl object-cover"><div><p class="truncate">${song.title}</p><p class="text-gray-400 text-sm truncate">${song.artist}</p></div></div><span class="text-gray-400 text-sm">${song.duration}</span>`;
    div.addEventListener('click',()=>{loadTrack(i); togglePlay();});
    container.appendChild(div);
  });
}

// ===== Load Track =====
function loadTrack(index){
  currentIndex=index;
  audio.src=songs[index].audio;
  document.getElementById('cover-image').src=songs[index].cover;
  document.getElementById('current-title').textContent=songs[index].title;
  document.getElementById('current-artist').textContent=songs[index].artist;
  renderPlaylist();
  if(isPlaying) audio.play();
}

// ===== Controls =====
function togglePlay(){
  if(isPlaying){audio.pause(); isPlaying=false; document.getElementById('play-icon').className="fa-solid fa-play";}
  else{audio.play(); isPlaying=true; document.getElementById('play-icon').className="fa-solid fa-pause";}
}
function nextTrack(){currentIndex=(currentIndex+1)%songs.length; loadTrack(currentIndex);}
function prevTrack(){currentIndex=(currentIndex-1+songs.length)%songs.length; loadTrack(currentIndex);}

// ===== Progress =====
audio.ontimeupdate=function(){
  const progress = (audio.currentTime/audio.duration)*100;
  document.getElementById('progress-bar').value=isNaN(progress)?0:progress;
  document.getElementById('current-time').textContent=formatTime(audio.currentTime);
  document.getElementById('total-time').textContent=formatTime(audio.duration);
}
document.getElementById('progress-bar').addEventListener('input',function(){audio.currentTime=(this.value/100)*audio.duration});
function formatTime(sec){if(isNaN(sec)) return "0:00"; const m=Math.floor(sec/60); const s=Math.floor(sec%60); return `${m}:${s<10?'0':''}${s}`}

// ===== Waveform =====
function createWaveform(){
  const container=document.getElementById('waveform'); container.innerHTML="";
  for(let i=0;i<20;i++){
    const bar=document.createElement('div'); bar.className="wave-bar"; container.appendChild(bar);
  }
}
createWaveform();

// ===== Deezer Search =====
function openDeezerSearch(){document.getElementById('search-modal').classList.remove('hidden'); document.getElementById('deezer-search-input').focus();}
function closeDeezerSearch(){document.getElementById('search-modal').classList.add('hidden'); document.getElementById('search-results').innerHTML="";}

async function performDeezerSearch(){
  const query=document.getElementById('deezer-search-input').value.trim(); if(!query) return;
  const results=document.getElementById('search-results'); results.innerHTML="<div class='text-center py-4 text-gray-400'>Поиск...</div>";
  try{
    const res=await fetch(`https://striveschool-api.herokuapp.com/api/deezer/search?q=${encodeURIComponent(query)}`);
    const data=await res.json();
    if(!data.data||data.data.length===0){results.innerHTML="<div class='text-center py-4 text-gray-400'>Ничего не найдено 😔</div>"; return;}
    let html="";
    data.data.forEach(track=>{
      const minutes=Math.floor(track.duration/60); const seconds=track.duration%60;
      const durationStr=`${minutes}:${seconds<10?'0':''}${seconds}`;
      html+=`<div class="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-700 transition-colors"><img src="${track.album.cover_medium}" class="w-12 h-12 rounded-xl object-cover"><div class="flex-1"><p class="truncate">${track.title}</p><p class="text-gray-400 text-sm">${track.artist.name}</p></div><span class="text-gray-400 text-xs">${durationStr}</span><button onclick="addDeezerTrackToPlaylist('${track.title}','${track.artist.name}','${track.album.cover_medium}','${track.preview}','${durationStr}'); event.stopPropagation()" class="bg-teal-500 hover:bg-teal-600 text-white px-4 py-1 rounded-xl text-xs ml-2">Добавить</button></div>`;
    });
    results.innerHTML=html;
  }catch(e){results.innerHTML="<div class='text-center py-4 text-red-500'>Ошибка подключения к API</div>";}
}

function addDeezerTrackToPlaylist(title,artist,cover,preview,duration){
  songs.push({id:Date.now(),title,artist,cover,audio:preview,duration});
  renderPlaylist();
  closeDeezerSearch();
  alert(`✅ "${title}" добавлен в плейлист!`);
}

// ===== Локальные файлы =====
function handleFiles(event){
  const files = Array.from(event.target.files);
  files.forEach(file=>{
    const url = URL.createObjectURL(file);
    const audioTemp = new Audio(url);
    audioTemp.addEventListener('loadedmetadata', ()=>{
      const minutes=Math.floor(audioTemp.duration/60); const seconds=Math.floor(audioTemp.duration%60);
      const duration = `${minutes}:${seconds<10?'0':''}${seconds}`;
      songs.push({
        id:Date.now()+Math.random(),
        title:file.name.replace(/\.[^/.]+$/,""),
        artist:"Локальный файл",
        cover:"https://picsum.photos/seed/local/200/200",
        audio:url,
        duration:duration
      });
      renderPlaylist();
    });
  });
  event.target.value="";
}

// ===== Init =====
window.onload=function(){renderPlaylist(); loadTrack(0);}