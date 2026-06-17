// Ken_Cloud_21 — Minimal
document.addEventListener('DOMContentLoaded', () => {
    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const t = document.querySelector(a.getAttribute('href'));
            if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth' }); }
        });
    });

    const cards = document.querySelectorAll('.persona-card');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            const willFlip = !card.classList.contains('is-flipped');

            cards.forEach(otherCard => {
                otherCard.classList.remove('is-flipped');
                otherCard.setAttribute('aria-pressed', 'false');
            });

            if (willFlip) {
                card.classList.add('is-flipped');
                card.setAttribute('aria-pressed', 'true');
            }
        });
    });

    const allProjects = Array.isArray(window.CASES_PROJECTS) ? window.CASES_PROJECTS : [];
    const workArchive = allProjects.reduce((archive, project, projectIndex) => {
        const year = project.year;
        if (!archive[year]) archive[year] = [];

        archive[year].push({
            index: String(archive[year].length + 1).padStart(3, '0'),
            year: project.year,
            id: project.id,
            title: project.title,
            meta: `${project.imageCount} IMAGES`,
            cover: project.cover,
            path: project.path,
            colorIndex: projectIndex
        });

        return archive;
    }, {});

    const yearButtons = document.querySelectorAll('.year-button');
    const creditsRoll = document.querySelector('#credits-roll');
    const workPreview = document.querySelector('#work-preview');
    const workPreviewImage = workPreview ? workPreview.querySelector('img') : null;

    const creditColors = [
        '226, 198, 134',
        '122, 174, 255',
        '225, 91, 105',
        '136, 216, 174',
        '206, 154, 255',
        '245, 166, 92',
        '118, 220, 232'
    ];

    const movePreview = event => {
        if (!workPreview) return;

        workPreview.style.left = `${event.clientX + 28}px`;
        workPreview.style.top = `${event.clientY - 70}px`;
    };

    const showPreview = (project, event) => {
        if (!workPreview || !workPreviewImage || !project.cover) return;

        workPreviewImage.src = project.cover;
        workPreviewImage.alt = project.title;
        workPreview.classList.add('is-visible');
        movePreview(event);
    };

    const hidePreview = () => {
        if (!workPreview) return;
        workPreview.classList.remove('is-visible');
    };

    const createCreditGroup = works => {
        const group = document.createElement('div');
        group.className = 'credits-group';

        works.forEach((project, itemIndex) => {
            const item = document.createElement('button');
            item.className = 'credit-item';
            item.type = 'button';
            item.style.setProperty('--credit-accent', creditColors[(project.colorIndex + itemIndex) % creditColors.length]);
            item.dataset.path = project.path || '';

            const indexEl = document.createElement('span');
            indexEl.className = 'credit-index';
            indexEl.textContent = project.index;

            const titleEl = document.createElement('span');
            titleEl.className = 'credit-title';
            titleEl.textContent = project.title;

            const metaEl = document.createElement('span');
            metaEl.className = 'credit-meta';
            metaEl.textContent = project.meta;

            item.append(indexEl, titleEl, metaEl);
            item.addEventListener('mouseenter', event => showPreview(project, event));
            item.addEventListener('mousemove', movePreview);
            item.addEventListener('mouseleave', hidePreview);
            item.addEventListener('click', () => {
                if (!project.year || !project.id) return;
                window.location.href = `work.html?year=${encodeURIComponent(project.year)}&id=${encodeURIComponent(project.id)}`;
            });
            group.append(item);
        });

        return group;
    };

    const renderCredits = year => {
        if (!creditsRoll) return;

        const works = workArchive[year] || [];
        creditsRoll.replaceChildren(createCreditGroup(works), createCreditGroup(works));
        creditsRoll.style.animationDuration = `${Math.max(24, works.length * 4.2)}s`;
        creditsRoll.style.animation = 'none';
        creditsRoll.offsetHeight;
        creditsRoll.style.animation = '';
        hidePreview();
    };

    yearButtons.forEach(button => {
        button.addEventListener('click', () => {
            yearButtons.forEach(yearButton => {
                yearButton.classList.remove('is-active');
                yearButton.setAttribute('aria-selected', 'false');
            });

            button.classList.add('is-active');
            button.setAttribute('aria-selected', 'true');
            renderCredits(button.dataset.year);
        });
    });

    renderCredits('2026');
});
