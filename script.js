const state = {
    viewed: JSON.parse(localStorage.getItem('mangatachi_viewed')) || {},
    carouselInterval: null
};

document.addEventListener('DOMContentLoaded', () => navigateTo('home'));

function navigateTo(page, params = {}) {
    const app = document.getElementById('app');
    const searchWrapper = document.getElementById('searchWrapper');
    
    searchWrapper.style.display = (page === 'home') ? 'block' : 'none';
    clearInterval(state.carouselInterval);

    if (page === 'home') {
        renderHome(app);
        startAutoCarousel();
    } else if (page === 'reader') {
        renderReader(app, params.mangaId, params.chapterNum);
    }
    window.scrollTo(0, 0);
}

function renderHome(container) {
    const shuffled = [...mangas].sort(() => 0.5 - Math.random()).slice(0, 5);
    const recent = mangas.slice(0, 10);

    container.innerHTML = `
        <section class="carousel-container">
            <h2 class="section-title">Destaque</h2>
            <div class="carousel-track" id="carouselTrack">
                ${shuffled.map(m => `
                    <div class="carousel-card" onclick="openModal(${m.id})">
                        <img src="${m.coverUrl}">
                        <h3>${m.title}</h3>
                    </div>
                `).join('')}
            </div>
        </section>

        <section>
            <h2 style="padding: 0 5%; margin: 25px 0 10px 0; font-size: 1.3rem;">Novas Postagens</h2>
            <div class="manga-grid">
                ${recent.map(m => `
                    <div class="manga-card" onclick="openModal(${m.id})">
                        <img src="${m.coverUrl}">
                        <h3>${m.title}</h3>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function startAutoCarousel() {
    const track = document.getElementById('carouselTrack');
    if(!track) return;
    
    state.carouselInterval = setInterval(() => {
        if (track.scrollLeft + track.offsetWidth >= track.scrollWidth - 10) {
            track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            track.scrollBy({ left: 145, behavior: 'smooth' });
        }
    }, 3000);
}

function openModal(id) {
    const manga = mangas.find(m => m.id === id);
    const modal = document.getElementById('mangaModal');
    const body = document.getElementById('modalBody');

    // Fundo focado na imagem, mas sem o efeito de "vidro" (backdrop-filter) no container principal
    body.style.background = `linear-gradient(to bottom, rgba(5, 7, 10, 0.8), #05070a), url(${manga.coverUrl})`;
    body.style.backgroundSize = 'cover';
    body.style.backgroundPosition = 'center';

    body.innerHTML = `
        <div class="modal-grid">
            <div class="modal-left">
                <img src="${manga.coverUrl}" class="main-cover">
            </div>
            <div class="modal-right">
                <h2 class="manga-title">${manga.title}</h2>
                
                <div class="manga-metadata">
                    <div class="meta-item">
                        <span class="meta-label">AUTOR</span>
                        <span class="meta-value">${manga.author}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">STATUS</span>
                        <span class="meta-value" style="color: #00ff88">${manga.status}</span>
                    </div>
                    <div class="meta-item">
                        <span class="meta-label">TRADUÇÃO</span>
                        <span class="meta-value">${manga.translation || 'Equipe Oficial'}</span>
                    </div>
                </div>

                <div class="genre-container">
                    ${manga.genres ? manga.genres.map(g => `<span class="genre-pill">${g}</span>`).join('') : '<span class="genre-pill">Ação</span><span class="genre-pill">Aventura</span>'}
                </div>

                <div class="description-box">
                    <h3>Sinopse</h3>
                    <p>${manga.description}</p>
                </div>
                
                <div class="chapters-section">
                    <h3>Capítulos Disponíveis</h3>
                    <div class="chapter-list">
                        ${manga.chapters.map(c => {
                            const isViewed = state.viewed[manga.id]?.includes(c.chapterNumber);
                            return `<button class="chapter-btn ${isViewed ? 'viewed' : ''}" 
                                    onclick="startReading(${manga.id}, ${c.chapterNumber})">
                                    Cap. ${c.chapterNumber}
                            </button>`;
                        }).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function startReading(mangaId, chapterNum) {
    if (!state.viewed[mangaId]) state.viewed[mangaId] = [];
    if (!state.viewed[mangaId].includes(chapterNum)) {
        state.viewed[mangaId].push(chapterNum);
        localStorage.setItem('mangatachi_viewed', JSON.stringify(state.viewed));
    }
    closeModal();
    navigateTo('reader', {mangaId, chapterNum});
}

function renderReader(container, mangaId, chapterNum) {
    const manga = mangas.find(m => m.id === mangaId);
    const chapter = manga.chapters.find(c => c.chapterNumber === chapterNum);
    const next = manga.chapters.find(c => c.chapterNumber === chapterNum + 1);

    container.innerHTML = `
        <div class="reader-container">
            <div class="reader-header">
                <h3 style="margin: 0;">${manga.title}</h3>
                <p style="color: var(--accent); margin: 5px 0 0 0; font-size: 0.8rem">Capítulo ${chapterNum}</p>
            </div>
            ${chapter.pages.map(p => `<img src="${p}" loading="lazy">`).join('')}
            
            <div class="reader-footer">
                ${next ? 
                    `<button class="btn-nav btn-next" onclick="startReading(${mangaId}, ${chapterNum + 1})">PRÓXIMO CAPÍTULO</button>` : 
                    `<button class="btn-nav btn-home" onclick="navigateTo('home')">VOLTAR À HOME</button>`
                }
            </div>
        </div>
    `;
}

function handleSearch(val) {
    const res = document.getElementById('searchResults');
    if(!val) { res.style.display = 'none'; return; }
    
    const filtered = mangas.filter(m => m.title.toLowerCase().includes(val.toLowerCase())).slice(0, 5);
    res.style.display = filtered.length ? 'block' : 'none';
    
    res.innerHTML = filtered.map(m => `
        <div class="search-item" onclick="openModal(${m.id}); document.getElementById('searchResults').style.display='none'">
            <img src="${m.coverUrl}">
            <div>
                <div style="font-weight: bold; font-size: 0.85rem;">${m.title}</div>
                <div style="font-size: 0.7rem; color: #888">${m.author}</div>
            </div>
        </div>
    `).join('');
}

function closeModal() { 
    document.getElementById('mangaModal').style.display = 'none'; 
    document.body.style.overflow = 'auto';
}

window.onclick = (e) => { if(e.target.id == 'mangaModal') closeModal(); }
