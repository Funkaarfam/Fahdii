/**
 * FahadOS v2.0.26 Core Logic
 */

// 1. Background Particle System
const canvas = document.getElementById('canvas-bg');
const ctx = canvas.getContext('2d');
let w, h, particles = [];

function initBG() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    particles = [];
    for(let i=0; i<20; i++) {
        particles.push({
            x: Math.random()*w, y: Math.random()*h,
            vx: (Math.random()-0.5)*0.3, vy: (Math.random()-0.5)*0.3,
            r: Math.random()*200 + 100
        });
    }
}

function drawBG() {
    ctx.clearRect(0,0,w,h);
    ctx.globalCompositeOperation = 'screen';
    particles.forEach(p => {
        let g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, 'rgba(59, 130, 246, 0.03)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
        p.x += p.vx; p.y += p.vy;
        if(p.x<0 || p.x>w) p.vx*=-1;
        if(p.y<0 || p.y>h) p.vy*=-1;
    });
    requestAnimationFrame(drawBG);
}

// 2. Terminal Engine
const tInput = document.getElementById('terminal-input');
const tOutput = document.getElementById('terminal-output');

tInput.addEventListener('keydown', (e) => {
    if(e.key === 'Enter') {
        const cmd = tInput.value.toLowerCase().trim();
        const cleanCmd = cmd.replace(/</g, "&lt;").replace(/>/g, "&gt;");
        let res = "";

        if(cmd === 'help') {
            res = "Available commands: about, stack, repo, clear, ping";
        } else if(cmd === 'about') {
            res = "Software Engineer specialized in Python automation.";
        } else if(cmd === 'repo') {
            res = "Opening GitHub..."; 
            setTimeout(() => window.open('https://github.com/co3er', '_blank'), 500);
        } else if(cmd === 'clear') {
            tOutput.innerHTML = ''; tInput.value = ''; return;
        } else if(cmd === 'ping') {
            res = "pong! " + Math.floor(Math.random() * 30 + 15) + "ms";
        } else if(cmd === '') {
            return;
        } else {
            res = `command not found: ${cleanCmd}`;
        }

        tOutput.innerHTML += `<div><span class="prompt">❯</span> ${cleanCmd}</div><div style="color:var(--text-dim); margin-bottom:10px">${res}</div>`;
        tInput.value = '';
        const scrollArea = document.getElementById('terminal-scroll');
        scrollArea.scrollTop = scrollArea.scrollHeight;
    }
});

// 3. Stat Animation (Fix for your question)
function animateStats() {
    const stats = [
        { id: 'count-hours', target: 1250 },   // Change these numbers!
        { id: 'count-projects', target: 24 }, 
        { id: 'count-coffee', target: 680 }
    ];

    stats.forEach(stat => {
        const el = document.getElementById(stat.id);
        if(!el) return;
        let start = 0;
        const duration = 2000; 
        const increment = stat.target / (duration / 16);

        const updateCount = () => {
            start += increment;
            if (start < stat.target) {
                el.innerText = Math.floor(start);
                requestAnimationFrame(updateCount);
            } else {
                el.innerText = stat.target;
            }
        };
        updateCount();
    });
}

// 4. GitHub & Discord Integration
async function fetchFeaturedRepo() {
    try {
        const r = await fetch(`https://api.github.com/repos/co3er/co3er`); 
        const data = await r.json();
        if (data.name) {
            document.getElementById('repo-name').innerText = data.name;
            document.getElementById('repo-desc').innerText = data.description || "Core repository.";
            document.getElementById('repo-stars').innerText = data.stargazers_count;
            document.getElementById('repo-forks').innerText = data.forks_count;
        }
    } catch(err) { console.error("GitHub API Error"); }
}

async function syncPresence() {
    const USER_ID = "1097187597048086548"; 
    try {
        const r = await fetch(`https://api.lanyard.rest/v1/users/${USER_ID}`);
        const { data } = await r.json();
        
        document.getElementById('d-avatar').src = `https://cdn.discordapp.com/avatars/${USER_ID}/${data.discord_user.avatar}.png`;
        const statusColors = { online: '#10b981', dnd: '#ef4444', idle: '#f59e0b', offline: '#4b5563' };
        document.getElementById('d-status').style.background = statusColors[data.discord_status] || statusColors.offline;

        if (data.listening_to_spotify) {
            document.getElementById('s-track').innerText = data.spotify.song;
            document.getElementById('s-artist').innerText = data.spotify.artist;
            document.getElementById('d-activity').innerText = "Vibing to Spotify";
        } else {
            document.getElementById('d-activity').innerText = data.discord_status === 'offline' ? "System Offline" : "System Active";
        }
    } catch(e) { console.warn("Lanyard Offline"); }
}

// 5. Lifecycle
function jumpToSlide(idx) {
    const items = document.querySelectorAll('.carousel-item');
    const dots = document.querySelectorAll('.nav-dot');
    items.forEach((item, i) => item.classList.toggle('active', i === idx));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
}

const launchTime = Date.now();
function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.toLocaleTimeString([], { hour12: false });
    const diff = Math.floor((Date.now() - launchTime) / 1000);
    const m = Math.floor(diff / 60);
    const s = diff % 60;
    document.getElementById('uptime-val').innerText = `${m}m ${s}s`;
}

window.addEventListener('mousemove', e => {
    document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
});

// Init
window.addEventListener('resize', initBG);
initBG(); drawBG(); 
setInterval(updateClock, 1000); 
setInterval(syncPresence, 10000);
syncPresence();
fetchFeaturedRepo();
animateStats(); // Run the stat counter

// CPU Load Mock
setInterval(() => {
    const cpu = Math.floor(Math.random() * 8) + 2;
    document.getElementById('cpu-val').innerText = `${cpu}%`;
    document.getElementById('cpu-fill').style.width = `${cpu}%`;
}, 3000);