(function () {
    'use strict';

    const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
    const grid = document.querySelector('#project-grid');
    const dialog = document.querySelector('#project-dialog');
    const lightbox = document.querySelector('#lightbox');
    const galleryImage = document.querySelector('#gallery-image');
    const lightboxImage = document.querySelector('#lightbox-image');
    const state = { language: 'zh', filter: 'all', project: null, imageIndex: 0, motionPaused: false };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let previousFocus = null;
    let revealObserver = null;

    const labels = {
        zh: {
            directoryTitle: '作品集目录', backHome: '我的简历', heroEyebrow: '动画 · IP设计 · 互动媒体', portfolioLabel: '个人作品集', heroIntro: '把文化、角色与叙事做成可观看的视觉语言。', viewWorks: '查看作品', aboutMe: '查看动态简历', pauseMotion: '暂停动画', resumeMotion: '播放动画', eyebrow: '互动作品集 / SELECTED WORKS', pageTitle: '关于我',
            introCopy: '五组作品，记录从调研、角色设定到页面与实体表达的过程。选择一个项目，查看完整页图与项目概述。',
            sectionEyebrow: 'PROJECT INDEX', workHeading: '项目索引', filterAll: '全部', filterIp: 'IP 设计', filterAnimation: '动画', filterUi: 'UI', filterVisual: '视觉作品',
            viewProject: '查看项目', originalPage: '原始页图语言', chinese: '中文', english: 'English', date: '日期', location: '地点', video: '在B站观看', externalVideo: '外部视频来源', footerText: '互动作品集', viewPages: '查看版面图 ↓'
        },
        en: {
            directoryTitle: 'Selected Works', backHome: 'My résumé', heroEyebrow: 'Animation · IP design · Interactive media', portfolioLabel: 'PORTFOLIO', heroIntro: 'Turning culture, characters and stories into visual experiences.', viewWorks: 'View works', aboutMe: 'Interactive résumé', pauseMotion: 'Pause animation', resumeMotion: 'Play animation', eyebrow: 'INTERACTIVE PORTFOLIO / 互动作品集', pageTitle: 'About me',
            introCopy: 'Five projects tracing a path from research and character development to interface and physical expression. Open a project to view the original page images.',
            sectionEyebrow: '项目索引', workHeading: 'Project index', filterAll: 'All', filterIp: 'IP design', filterAnimation: 'Animation', filterUi: 'UI', filterVisual: 'Visual works',
            viewProject: 'View project', originalPage: 'Original page language', chinese: 'Chinese', english: 'English', date: 'Date', location: 'Location', video: 'Watch on Bilibili', externalVideo: 'External video source', footerText: 'Interactive portfolio', viewPages: 'VIEW PAGES ↓'
        }
    };

    function text(key) { return labels[state.language][key] || key; }
    function currentTitle(project) { return state.language === 'en' ? project.titleEn : project.titleZh; }
    function currentSummary(project) { return state.language === 'en' ? project.summaryEn : project.summaryZh; }
    function imageList(project) {
        return state.language === 'en' ? project.imagesEn : project.imagesZh;
    }
    function imageLanguage(path) { return path.split('/').pop().startsWith('en-') ? text('english') : text('chinese'); }
    function categoryLabel(category) { return text({ ip: 'filterIp', animation: 'filterAnimation', ui: 'filterUi', visual: 'filterVisual' }[category]); }

    function applyLanguage() {
        document.documentElement.lang = state.language === 'en' ? 'en' : 'zh-CN';
        document.querySelectorAll('[data-i18n]').forEach((element) => { element.textContent = text(element.dataset.i18n); });
        document.querySelector('[data-action="language"]').textContent = state.language === 'en' ? '中文' : 'English';
        document.querySelector('[data-action="language"]').setAttribute('aria-pressed', String(state.language === 'en'));
        const motionButton = document.querySelector('[data-action="toggle-motion"]');
        motionButton.textContent = state.motionPaused ? text('resumeMotion') : text('pauseMotion');
        renderProjects();
        if (state.project && dialog.open) openProject(state.project, false);
    }

    function renderProjects() {
        if (revealObserver) revealObserver.disconnect();
        const visible = projects.filter((project) => state.filter === 'all' || project.category === state.filter);
        grid.innerHTML = visible.map((project, index) => `
            <article class="project-card reveal ${project.indexCover ? `original-cover original-cover--${project.coverLayout}` : ''}" style="--cover: url('${project.indexCover || project.cover}'); animation-delay: ${index * 70}ms">
                <div class="project-glow" aria-hidden="true"></div>
                <button class="project-cover" type="button" data-project-id="${project.id}" aria-label="${text('viewProject')}: ${currentTitle(project)}">
                    <img src="${project.indexCover || project.cover}" alt="" loading="lazy" decoding="async">
                    <span class="project-arrow" aria-hidden="true">↗</span>
                    <span class="project-overlay">
                        <span class="project-number">0${projects.indexOf(project) + 1} / SELECTED WORK</span>
                        <span class="project-title">${currentTitle(project)}</span>
                        <span class="project-tags"><span>${categoryLabel(project.category)}</span>${project.date ? `<span>${project.date}</span>` : ''}<span>${text('viewProject')} ↗</span></span>
                    </span>
                </button>
            </article>
        `).join('');
        grid.querySelectorAll('[data-project-id]').forEach((button) => button.addEventListener('click', () => openProject(button.dataset.projectId, true)));
        if (reducedMotion || !('IntersectionObserver' in window)) {
            grid.querySelectorAll('.reveal').forEach((card) => card.classList.add('is-visible'));
            return;
        }
        const observer = revealObserver = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add('is-visible');
                currentObserver.unobserve(entry.target);
            });
        }, { threshold: 0.12 });
        grid.querySelectorAll('.reveal').forEach((card) => observer.observe(card));
    }

    function openProject(projectId, rememberFocus) {
        const project = projects.find((item) => item.id === projectId);
        if (!project) return;
        const videoPanel = document.querySelector('#project-video-panel');
        const videoFrame = document.querySelector('#project-video-frame');
        videoPanel.hidden = project.id !== 'dongdong';
        if (project.id === 'dongdong') videoFrame.src = 'https://player.bilibili.com/player.html?bvid=BV1D9EnzrEaA&page=1&autoplay=0';
        else videoFrame.removeAttribute('src');
        state.project = project.id;
        state.imageIndex = 0;
        autoPaused = false;
        autoButton.textContent = '暂停 / Pause';
        autoButton.setAttribute('aria-pressed','false');
        if (rememberFocus) previousFocus = document.activeElement;
        updateDialog();
        if (!dialog.open) dialog.showModal();
        const stageScroll = document.querySelector('#stage-scroll');
        if (stageScroll) stageScroll.scrollTop = 0;
        document.querySelector('.dialog-close').focus();
    }

    function updateDialog() {
        const project = projects.find((item) => item.id === state.project);
        const images = imageList(project);
        const imagePath = images[state.imageIndex];
        document.querySelector('#intro-zh').textContent = project.summaryZh;
        document.querySelector('#intro-en').textContent = project.summaryEn;
        document.querySelector('#dialog-category').textContent = categoryLabel(project.category);
        document.querySelector('#dialog-title').textContent = currentTitle(project);
        document.querySelector('#dialog-summary').textContent = currentSummary(project);
        document.querySelector('#dialog-meta').innerHTML = [
            project.date ? `<span>${project.date}</span>` : '',
            project.locationZh ? `<span>${text('location')}: ${state.language === 'en' ? project.locationEn : project.locationZh}</span>` : '',
            `<span>${categoryLabel(project.category)}</span>`
        ].filter(Boolean).join('');
        document.querySelector('#dialog-note').textContent = project.note || '';
        const video = document.querySelector('#dialog-video');
        video.hidden = !project.videoUrl;
        if (project.videoUrl) { video.href = project.videoUrl; video.textContent = `↗ ${text('video')} · ${text('externalVideo')}`; }
        const changed = galleryImage.getAttribute('src') !== imagePath;
        const frame = galleryImage.parentElement;
        frame.querySelectorAll('.slide-outgoing').forEach(el => el.remove());
        galleryImage.getAnimations().forEach(animation => animation.cancel());
        const oldImage = changed && dialog.open && galleryImage.complete && galleryImage.naturalWidth ? galleryImage.cloneNode() : null;
        galleryImage.src = imagePath;
        if (oldImage && !reducedMotion) {
            oldImage.removeAttribute('id'); oldImage.className = 'slide-outgoing';
            oldImage.alt = ''; oldImage.setAttribute('aria-hidden','true');
            frame.append(oldImage);
            const options = { duration: 750, easing: 'cubic-bezier(.4,0,.2,1)' };
            const outgoing = oldImage.animate([{transform:'translateX(0)'},{transform:'translateX(-100%)'}], options);
            outgoing.onfinish = () => oldImage.remove();
            galleryImage.animate([{transform:'translateX(100%)'},{transform:'translateX(0)'}], options);
        }
        galleryImage.alt = `${currentTitle(project)} - ${state.imageIndex + 1}`;
        document.querySelector('#gallery-caption').textContent = `${state.imageIndex + 1} / ${images.length} · ${text('originalPage')}: ${imageLanguage(imagePath)}`;
        document.querySelector('.gallery-prev').disabled = images.length < 2;
        document.querySelector('.gallery-next').disabled = images.length < 2;
        const heroImg = document.querySelector('#stage-hero-img');
        heroImg.src = project.cover;
        heroImg.alt = currentTitle(project);
        const thumbs = document.querySelector('#stage-thumbs');
        thumbs.innerHTML = images.map((src, index) => `
            <button class="stage-thumb${index === state.imageIndex ? ' is-active' : ''}" type="button" data-action="thumb" data-index="${index}" aria-label="${index + 1}"${index === state.imageIndex ? ' aria-current="true"' : ''}>
                <img src="${src}" alt="" loading="lazy" decoding="async">
            </button>
        `).join('');
        const activeThumb = thumbs.querySelector('.is-active');
        if (activeThumb && false) activeThumb.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    }

    let autoPaused = false;
    const viewer = document.querySelector('.stage-viewer');
    const autoButton = document.querySelector('#gallery-auto');
    autoButton.addEventListener('click', () => {
        autoPaused = !autoPaused;
        autoButton.textContent = autoPaused ? '播放 / Play' : '暂停 / Pause';
        autoButton.setAttribute('aria-pressed', String(autoPaused));
    });
    viewer.addEventListener('pointerdown', event => {
        if (event.target.closest('#gallery-auto')) return;
        autoPaused = true; autoButton.textContent = '播放 / Play'; autoButton.setAttribute('aria-pressed','true');
    });
    setInterval(() => {
        const rect = viewer.getBoundingClientRect();
        if (dialog.open && !lightbox.open && !document.hidden && !autoPaused && !reducedMotion && !state.motionPaused && rect.top < innerHeight*.5 && rect.bottom > innerHeight*.5) moveImage(1);
    }, 8000);
    function moveImage(step) {
        const project = projects.find((item) => item.id === state.project);
        const images = imageList(project);
        state.imageIndex = (state.imageIndex + step + images.length) % images.length;
        updateDialog();
    }

    dialog.addEventListener('close', () => document.querySelector('#project-video-frame').removeAttribute('src'));
    function closeProject() {
        if (dialog.open) dialog.close();
        state.project = null;
        if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
    }

    function toggleMotion() {
        state.motionPaused = !state.motionPaused;
        document.documentElement.classList.toggle('motion-paused', state.motionPaused);
        const button = document.querySelector('[data-action="toggle-motion"]');
        button.setAttribute('aria-pressed', String(state.motionPaused));
        button.textContent = state.motionPaused ? text('resumeMotion') : text('pauseMotion');
    }

    document.addEventListener('click', (event) => {
        const action = event.target.closest('[data-action]')?.dataset.action;
        if (action === 'language') { state.language = state.language === 'zh' ? 'en' : 'zh'; applyLanguage(); }
        if (action === 'toggle-motion') toggleMotion();
        if (action === 'close') closeProject();
        if (action === 'previous') moveImage(-1);
        if (action === 'next') moveImage(1);
        if (action === 'thumb') { state.imageIndex = Number(event.target.closest('[data-index]').dataset.index); updateDialog(); }
        if (action === 'to-pages') { const viewer = document.querySelector('.stage-viewer'); if (viewer) viewer.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' }); }
        if (action === 'zoom' && state.project) { lightboxImage.src = galleryImage.src; lightboxImage.alt = galleryImage.alt; lightbox.showModal(); document.querySelector('.lightbox-close').focus(); }
        if (action === 'close-lightbox' && lightbox.open) lightbox.close();
    });

    document.querySelectorAll('.filter-button').forEach((button) => button.addEventListener('click', () => {
        state.filter = button.dataset.filter;
        document.querySelectorAll('.filter-button').forEach((item) => item.classList.toggle('is-active', item === button));
        renderProjects();
    }));

    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeProject(); });
    lightbox.addEventListener('click', (event) => { if (event.target === lightbox) lightbox.close(); });
    dialog.addEventListener('close', () => { if (state.project) closeProject(); });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && lightbox.open) { lightbox.close(); return; }
        if (!dialog.open || !state.project) return;
        if (event.key === 'ArrowLeft') moveImage(-1);
        if (event.key === 'ArrowRight') moveImage(1);
    });

    if (reducedMotion) document.documentElement.classList.add('reduced-motion');
    applyLanguage();
}());