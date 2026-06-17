document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const year = params.get('year');
    const id = params.get('id');
    const projects = Array.isArray(window.CASES_PROJECTS) ? window.CASES_PROJECTS : [];
    const project = projects.find(item => item.year === year && item.id === id);

    const titleEl = document.querySelector('#work-detail-title');
    const kickerEl = document.querySelector('#work-detail-kicker');
    const yearEl = document.querySelector('#work-detail-year');
    const countEl = document.querySelector('#work-detail-count');
    const galleryEl = document.querySelector('#work-gallery');
    const creditsEl = document.querySelector('#work-credits');

    if (!titleEl || !galleryEl) return;

    if (!project) {
        titleEl.textContent = 'Work Not Found';
        if (kickerEl) kickerEl.textContent = 'ARCHIVE';
        if (yearEl) yearEl.textContent = 'Return to All Work';
        if (countEl) countEl.textContent = '';
        if (creditsEl) creditsEl.replaceChildren();
        return;
    }

    document.title = `${project.title} / Ken_Cloud_21`;
    titleEl.textContent = project.title;
    if (kickerEl) kickerEl.textContent = 'PROJECT ARCHIVE';
    if (yearEl) yearEl.textContent = project.year;
    if (countEl) countEl.textContent = `${project.imageCount} IMAGES`;

    const images = Array.isArray(project.images) ? project.images : [];

    const createImageFrame = (src, index, isDuplicate = false) => {
        const figure = document.createElement('figure');
        figure.className = 'work-gallery-item';
        if (isDuplicate) figure.setAttribute('aria-hidden', 'true');

        const image = document.createElement('img');
        image.src = src;
        image.alt = `${project.title} image ${index + 1}`;
        image.loading = index < 2 && !isDuplicate ? 'eager' : 'lazy';
        image.decoding = 'async';

        figure.append(image);
        return figure;
    };

    const trackEl = document.createElement('div');
    trackEl.className = 'work-gallery-track';

    const primarySet = document.createElement('div');
    primarySet.className = 'work-gallery-set';

    const duplicateSet = document.createElement('div');
    duplicateSet.className = 'work-gallery-set';
    duplicateSet.setAttribute('aria-hidden', 'true');

    images.forEach((src, index) => {
        primarySet.append(createImageFrame(src, index));
    });

    images.forEach((src, index) => {
        duplicateSet.append(createImageFrame(src, index, true));
    });

    trackEl.append(primarySet, duplicateSet);
    galleryEl.replaceChildren(trackEl);

    if (creditsEl) {
        const creditRows = [
            ['PROJECT', project.title],
            ['YEAR', project.year],
            ['IMAGES', String(project.imageCount || images.length)],
            ['ARCHIVE', project.id ? project.id.toUpperCase() : project.path]
        ];

        creditsEl.replaceChildren(...creditRows.map(([label, value]) => {
            const row = document.createElement('div');
            row.className = 'work-credit-row';

            const labelEl = document.createElement('span');
            labelEl.className = 'work-credit-label';
            labelEl.textContent = label;

            const valueEl = document.createElement('span');
            valueEl.className = 'work-credit-value';
            valueEl.textContent = value;

            row.append(labelEl, valueEl);
            return row;
        }));
    }
});
