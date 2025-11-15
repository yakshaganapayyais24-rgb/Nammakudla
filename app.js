// Single-file app logic separated into app.js
const STORAGE_KEY = 'kudla_m1_v2';

// starter images (Unsplash CDN URLs for demo)
const starterImages = {
  malpe: 'https://images.unsplash.com/photo-1526772662000-3f88f10405ff?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=1d0f9c7b9fcb9e6b8d5f0a8a2b1c3d4e',
  beach2: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=4c9b8a0c5d9e7b6f9a8d3f2b1c0e2a3b',
  streetFood: 'https://images.unsplash.com/photo-1543353071-087092ec3938?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=9c0e2a1b3f4d5c6b7a8e9f0c1d2b3a4c',
  temple: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200&auto=format&fit=crop&ixlib=rb-4.0.3&s=2b7f5e9a8c6d3f1b0a4e9c2d3b1a8f7e'
};

// seed data
const seed = {
  posts: [
    {id:'p1',title:'Sunset at Malpe Beach',author:'Anita',date:'2025-10-20',tags:['beach','sunset','food'],hero:starterImages.malpe,content:`<p>Malpe Beach is a perfect spot to watch the sunset. We walked along the shore and enjoyed local seafood.</p><p><strong>Tips:</strong> Carry sunscreen and arrive early for parking.</p>`,comments:[{name:'Rahul',text:'Lovely writeup!'}]},
    {id:'p2',title:'Hidden Cafes in Kudla',author:'Riya',date:'2025-09-02',tags:['food','cafes','local'],hero:starterImages.streetFood,content:`<p>Kudla has several cosy cafes tucked inside lanes. This guide lists three favourites with good coffee and coastal snacks.</p>`,comments:[]},
    {id:'p3',title:'Temple Walk: History & Culture',author:'Sai',date:'2025-08-18',tags:['culture','temple','history'],hero:starterImages.temple,content:`<p>A gentle walk through Kudla's historic temples reveals stories of the region's past.</p>`,comments:[]}
  ],
  destinations: [
    {id:'d1',name:'Malpe Beach',img:starterImages.malpe,summary:'Fishing harbour, sunset point and beach shacks.'},
    {id:'d2',name:'Pilikula',img:starterImages.temple,summary:'Nature park with zoo and lake.'}
  ],
  guides: [
    {id:'g1',name:'Deepa',bio:'Local guide specialising in food tours and temple walks',photo:'',social:{instagram:'@deepa_guides'},posts:['p2']}
  ]
};

function load() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) { localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); return structuredClone(seed); }
  try { return JSON.parse(raw); } catch(e){ localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); return structuredClone(seed); }
}
function save(state){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

let state = load();

/* ---------- Templates (strings) ---------- */
const T = {
  home: `
    <section class="banner">
      <div class="hero card">
        <h1>Welcome to Namma Kudla</h1>
        <p>Discover Kudla's cultural heritage, beaches, cuisine, and the warm hospitality of Mangalore. Read travel stories, find local guides, and plan your next trip.</p>
        <div class="featured-list" id="featuredList"></div>
      </div>
      <aside class="side card">
        <h3 style="margin-top:0">Popular Destinations</h3>
        <ul id="popularDest" style="padding-left:18px"></ul>
        <hr style="margin:12px 0" />
        <h4>Newsletter</h4>
        <p class="muted">Subscribe for updates and curated stories.</p>
        <div style="display:flex;gap:8px"><input id="newsletterEmail" placeholder="Email" /><button class="btn" id="subscribeNow">Subscribe</button></div>
      </aside>
    </section>

    <section class="main-grid">
      <div>
        <h2>Recent Posts</h2>
        <div class="posts-list card" id="recentPosts"></div>
      </div>
      <aside class="card">
        <div class="search">
          <input id="globalSearch" placeholder="Search posts or destinations" />
          <button class="btn" id="searchBtn">Search</button>
        </div>
        <h4>Categories</h4>
        <div class="chips" id="categoryChips"></div>
        <h4 style="margin-top:12px">Top Guides</h4>
        <div id="topGuides"></div>
      </aside>
    </section>`,

  list: `
    <section>
      <h2 id="listTitle">Blog</h2>
      <div style="display:flex;gap:12px;align-items:center;margin-bottom:12px">
        <input id="filterInput" placeholder="Filter by tag or keyword" />
        <select id="sortSelect"><option value="new">Newest</option><option value="old">Oldest</option></select>
      </div>
      <div class="posts-list" id="listPosts"></div>
    </section>`,

  post: `
    <article class="card post-article">
      <h1 id="postTitle"></h1>
      <div class="meta" id="postMeta"></div>
      <img class="hero" id="postHero" />
      <div id="postContent"></div>
      <div style="margin-top:12px"><strong>Tags:</strong><div class="tags" id="postTags"></div></div>
      <hr />
      <h3>Comments</h3>
      <div id="comments"></div>
      <div class="comment-box">
        <input id="commentName" placeholder="Your name" />
        <input id="commentText" placeholder="Say something nice..." />
        <button class="btn" id="addComment">Post</button>
      </div>
    </article>`,

  dest: `
    <section>
      <h2>Destinations</h2>
      <div id="destGrid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px"></div>
    </section>`,

  guides: `
    <section>
      <h2>Guides</h2>
      <div id="guideList" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px"></div>
    </section>`,

  guideProfile: `
    <section class="card">
      <div style="display:flex;gap:18px;align-items:flex-start">
        <div class="avatar" id="guideAvatar">G</div>
        <div>
          <h2 id="guideName"></h2>
          <div class="meta" id="guideMeta"></div>
          <p id="guideBio"></p>
          <h4>Posts by this guide</h4>
          <div id="guidePosts"></div>
        </div>
      </div>
    </section>`,

  about: `
    <section class="card">
      <h2>About Namma Kudla</h2>
      <p>Namma Kudla is a community-driven travel blog celebrating Mangalore (Kudla)'s culture, cuisine, and coastal charm. This milestone implemention demonstrates responsive layout, DOM-based state, routing, blog and guide pages, comments stored locally and simple search/filter.</p>
    </section>`
};

/* ---------- Routing & render functions ---------- */
function router(){
  const hash = location.hash.replace('#','') || '/';
  const main = document.getElementById('app');
  if (hash === '/' || hash === '/home') return renderHome(main);
  if (hash.startsWith('/blog')) return renderList(main);
  if (hash.startsWith('/post/')) return renderPost(main, hash.split('/')[2]);
  if (hash.startsWith('/destinations')) return renderDest(main);
  if (hash.startsWith('/guides')) return renderGuides(main);
  if (hash.startsWith('/guide/')) return renderGuideProfile(main, hash.split('/')[2]);
  if (hash.startsWith('/about')) return renderAbout(main);
  renderHome(main);
}

function renderHome(el){
  el.innerHTML = T.home;
  // featured
  const featuredList = el.querySelector('#featuredList');
  state.posts.slice(0,3).forEach(p=>{
    const d = document.createElement('div'); d.className='card';
    d.innerHTML = `<div style="display:flex;gap:12px"><img src="${p.hero}" style="width:120px;height:80px;object-fit:cover;border-radius:8px"/><div><strong>${p.title}</strong><div class='meta'>by ${p.author} — ${p.date}</div></div></div>`;
    d.onclick = ()=> location.hash = '#/post/'+p.id;
    featuredList.appendChild(d);
  });
  // popular dest
  const popular = el.querySelector('#popularDest');
  state.destinations.forEach(d=>{ const li = document.createElement('li'); li.innerHTML = `<a href="#/destinations">${d.name}</a>`; popular.appendChild(li); });
  // recent posts
  const recent = el.querySelector('#recentPosts'); state.posts.forEach(p=> recent.appendChild(postListItem(p)));
  // categories
  const chips = el.querySelector('#categoryChips');
  const tags = [...new Set(state.posts.flatMap(p=>p.tags))];
  tags.forEach(t=>{
    const c=document.createElement('button'); c.className='chip'; c.textContent=t;
    c.onclick=()=>{ location.hash='#/blog'; setTimeout(()=>{ const f=document.getElementById('filterInput'); if(f){ f.value=t; f.dispatchEvent(new Event('input')); } },60); };
    chips.appendChild(c);
  });
  // top guides
  const tg = el.querySelector('#topGuides');
  state.guides.forEach(g=>{
    const gdiv=document.createElement('div'); gdiv.className='guide';
    gdiv.innerHTML=`<div class='avatar'>${g.name[0]}</div><div><strong>${g.name}</strong><div class='meta'>${g.bio}</div></div>`;
    gdiv.onclick=()=> location.hash = '#/guide/'+g.id;
    tg.appendChild(gdiv);
  });
  // bind search
  el.querySelector('#searchBtn').onclick = ()=>{ const q = el.querySelector('#globalSearch').value.trim().toLowerCase(); if(!q) return location.hash='#/blog'; location.hash='#/blog'; setTimeout(()=>{ const f=document.getElementById('filterInput'); if(f){ f.value=q; f.dispatchEvent(new Event('input')); } },60); };
}

function postListItem(p){
  const d=document.createElement('div'); d.className='post-item';
  d.innerHTML = `<img src="${p.hero}" alt="${p.title}" /><div><h3 style='margin:0'>${p.title}</h3><div class='meta'>by ${p.author} • ${p.date}</div><p class='muted' style='margin:6px 0;max-width:44ch'>${stripHtml(p.content).slice(0,120)}...</p></div>`;
  d.onclick = ()=> location.hash = '#/post/'+p.id;
  return d;
}

function renderList(el){
  el.innerHTML = T.list;
  const list = el.querySelector('#listPosts');
  function refresh(){
    list.innerHTML='';
    const q = (el.querySelector('#filterInput').value||'').trim().toLowerCase();
    const sorted = [...state.posts].sort((a,b)=> new Date(b.date)-new Date(a.date));
    const filtered = sorted.filter(p=> !q || (p.title+p.tags.join(' ')+stripHtml(p.content)).toLowerCase().includes(q));
    filtered.forEach(p=> list.appendChild(postListItem(p)));
  }
  el.querySelector('#filterInput').addEventListener('input', refresh);
  el.querySelector('#sortSelect').addEventListener('change', refresh);
  refresh();
}

function renderPost(el,id){
  const post = state.posts.find(p=>p.id===id);
  if(!post){ el.innerHTML='<div class="card"><h3>Post not found</h3></div>'; return; }
  el.innerHTML = T.post;
  el.getElementById('postTitle').textContent = post.title;
  el.getElementById('postMeta').textContent = `by ${post.author} • ${post.date}`;
  el.getElementById('postHero').src = post.hero;
  el.getElementById('postContent').innerHTML = post.content;
  const tags = el.getElementById('postTags'); post.tags.forEach(t=>{ const b=document.createElement('span'); b.className='chip'; b.textContent=t; tags.appendChild(b); });
  const comments = el.getElementById('comments');
  function refreshComments(){ comments.innerHTML=''; post.comments.forEach(c=>{ const cc=document.createElement('div'); cc.className='comment'; cc.innerHTML=`<strong>${escapeHtml(c.name)}</strong><div class='muted'>${escapeHtml(c.text)}</div>`; comments.appendChild(cc); }); }
  refreshComments();
  el.getElementById('addComment').onclick = ()=>{ const name=el.getElementById('commentName').value.trim()||'Anonymous'; const text=el.getElementById('commentText').value.trim(); if(!text) return alert('Comment cannot be empty'); post.comments.push({name,text}); save(state); refreshComments(); el.getElementById('commentText').value=''; };
}

function renderDest(el){
  el.innerHTML = T.dest;
  const grid = el.querySelector('#destGrid');
  state.destinations.forEach(d=>{
    const c=document.createElement('div'); c.className='card';
    c.innerHTML = `<img src="${d.img}" style='height:140px;object-fit:cover;border-radius:8px;margin-bottom:8px'/><strong>${d.name}</strong><p class='muted' style='margin:6px 0'>${d.summary}</p><button class='btn' onclick="location.hash='#/blog'">See posts</button>`;
    grid.appendChild(c);
  });
}

function renderGuides(el){
  el.innerHTML = T.guides;
  const list = el.querySelector('#guideList');
  state.guides.forEach(g=>{
    const c=document.createElement('div'); c.className='card';
    c.innerHTML = `<div style='display:flex;gap:12px;align-items:center'><div class='avatar'>${g.name[0]}</div><div><strong>${g.name}</strong><div class='muted'>${g.bio}</div><div style='margin-top:8px'><button class='btn ghost' onclick="location.hash='#/guide/${g.id}'">View profile</button></div></div></div>`;
    list.appendChild(c);
  });
}

function renderGuideProfile(el,id){
  const g = state.guides.find(x=>x.id===id);
  if(!g){ el.innerHTML='<div class="card"><h3>Guide not found</h3></div>'; return; }
  el.innerHTML = T.guideProfile;
  el.getElementById('guideAvatar').textContent = g.name[0];
  el.getElementById('guideName').textContent = g.name;
  el.getElementById('guideMeta').textContent = g.social ? Object.entries(g.social).map(k=>k.join(': ')).join(' • ') : '';
  el.getElementById('guideBio').textContent = g.bio;
  const gp = el.getElementById('guidePosts'); g.posts.forEach(pid=>{
    const p = state.posts.find(x=>x.id===pid);
    if(p){ const d=document.createElement('div'); d.className='post-item'; d.innerHTML=`<img src='${p.hero}' style='width:110px;height:70px;object-fit:cover;border-radius:6px' /><div><strong>${p.title}</strong><div class='muted'>${p.date}</div></div>`; d.onclick = ()=> location.hash = '#/post/'+p.id; gp.appendChild(d); }
  });
}

function renderAbout(el){ el.innerHTML = T.about; }

/* ---------- Utilities ---------- */
function stripHtml(html){ return html.replace(/<[^>]*>/g,''); }
function escapeHtml(s){ return (s+'').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }

/* ---------- Modal + new post (file reader) ---------- */
const modal = document.getElementById('modal');
document.getElementById('newPostBtn').onclick = ()=>{ modal.style.display='flex'; };
document.getElementById('cancelPost').onclick = ()=>{ modal.style.display='none'; };

const imgInput = document.getElementById('postImageInput');
imgInput && imgInput.addEventListener('change', function(){
  const f=this.files[0];
  if(!f) return;
  const reader=new FileReader();
  reader.onload = e=>{ this.dataset.preview = e.target.result; };
  reader.readAsDataURL(f);
});

document.getElementById('savePost').onclick = ()=>{
  const title = document.getElementById('postTitleInput').value.trim();
  const author = document.getElementById('postAuthorInput').value.trim()||'Guest';
  const content = document.getElementById('postContentInput').value.trim()||'<p>—</p>';
  const tags = (document.getElementById('postTagsInput').value||'').split(',').map(t=>t.trim()).filter(Boolean);
  let hero = starterImages.beach2;
  const imgEl = document.getElementById('postImageInput');
  if(imgEl && imgEl.dataset && imgEl.dataset.preview) hero = imgEl.dataset.preview;
  if(!title){ alert('Title required'); return; }
  const id = 'p'+Date.now(); const date = new Date().toISOString().slice(0,10);
  const newp = {id,title,author,date,tags,hero,content,comments:[]};
  state.posts.unshift(newp); save(state); modal.style.display='none';
  document.getElementById('postTitleInput').value=''; document.getElementById('postAuthorInput').value=''; document.getElementById('postContentInput').value=''; document.getElementById('postTagsInput').value=''; if(imgEl){ imgEl.value=''; delete imgEl.dataset.preview; }
  location.hash = '#/post/'+id;
};

/* ---------- Small interactions ---------- */
document.getElementById('subscribeBtn').onclick = ()=>{ alert('Subscribe feature demo — go to Home and enter email'); location.hash='#/home'; };
document.addEventListener('click', e=>{ if(e.target && e.target.id==='subscribeNow'){ const email = document.getElementById('newsletterEmail').value.trim(); if(!email) return alert('Please enter email'); alert('Thanks — '+email+' subscribed (demo)'); document.getElementById('newsletterEmail').value=''; } });

/* ---------- Init ---------- */
window.addEventListener('hashchange', router);
router();
