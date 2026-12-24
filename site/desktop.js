'use strict';
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const data = window.PORTFOLIO;
  const desktop = $('#desktop');
  $('#boot-title').textContent = data.desktopTitle;
  $('#home-reset').textContent = data.desktopTitle;
  $('.location').firstChild.textContent = data.location.toUpperCase()+' ';
  $('#clock').setAttribute('aria-label', `Current time in ${data.location}`);
  const svg = (body, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const icons = {
    email: svg('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3 6 9 7 9-7"/>'),
    profile: svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="12" cy="9" r="3"/><path d="M6 19a6 6 0 0 1 12 0"/>'),
    sun: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',18),
    moon: svg('<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/>',18),
    math: svg('<path d="M19 4H5l8 8-8 8h14M19 4v3m0 10v3"/>',18),
    data: svg('<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',18),
    music: svg('<path d="M9 18V5l11-2v13M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2"/><ellipse cx="17" cy="16" rx="3" ry="2"/>',18),
    other: svg('<path d="m7 6-5 6 5 6m10-12 5 6-5 6M14 3l-4 18"/>',18),
    achievements: svg('<path d="M6 4h12v7a6 6 0 0 1-12 0V4Zm0 2H3v4a5 5 0 0 0 5 5m10-9h3v4a5 5 0 0 1-5 5m-4 2v3m-4 0h8"/>',18),
    cmd: svg('<rect x="2" y="4" width="20" height="16" rx="1"/><path d="m6 9 3 3-3 3m6 0h5"/>',18),
    settings: svg('<path d="M4 7h16M4 17h16"/><rect x="8" y="4" width="4" height="6" fill="var(--bg)"/><rect x="14" y="14" width="4" height="6" fill="var(--bg)"/>',18),
    file: svg('<path d="M6 2h8l5 5v15H6z"/><path d="M14 2v6h5M9 12h7m-7 4h5"/>',17),
    folder: svg('<path d="M2 6h8l2 3h10v11H2zM2 6V3h8l2 3h8v3"/>',18),
    minimize: svg('<path d="M6 17h12"/>',15),
    maximize: svg('<rect x="5" y="5" width="14" height="14"/>',14),
    close: svg('<path d="m6 6 12 12M18 6 6 18"/>',14)
  };
  icons.dev=icons.other;
  const folderArt = symbol => `<svg class="file-art" viewBox="0 0 72 64" aria-hidden="true"><path d="M6 14V8h23l7 7h29v39H6z" fill="var(--folder-dark)" stroke="var(--folder)"/><path d="M11 12h21l5 6h22v30H11z" fill="var(--document)"/><path d="M5 22h62l-5 34H9z" fill="var(--folder)"/><path d="M6 23h60M10 55h52" stroke="var(--text)" stroke-opacity=".45"/><text class="folder-symbol" x="36" y="44" text-anchor="middle">${symbol.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}</text></svg>`;
  const trophyArt = `<svg class="file-art" viewBox="0 0 72 64" aria-hidden="true"><path d="M20 9h32v18c0 11-7 19-16 19s-16-8-16-19V9Z" fill="var(--folder)" stroke="var(--folder-dark)"/><path d="M20 15H9v11c0 9 7 14 16 14m27-25h11v11c0 9-7 14-16 14" fill="none" stroke="var(--folder-dark)" stroke-width="3"/><path d="M24 14h24v13c0 9-5 15-12 15s-12-6-12-15V14Z" fill="var(--document)" stroke="var(--folder-dark)"/><path d="M36 46v8M24 58h24M29 54h14" stroke="var(--folder-dark)" stroke-width="3"/><path d="m36 19 2 5 5 .4-4 3.5 1.2 5-4.2-2.5-4.2 2.5 1.2-5-4-3.5 5-.4Z" fill="var(--folder-dark)"/></svg>`;
  const documentArt = pdf => `<svg class="file-art" viewBox="0 0 72 64" aria-hidden="true"><path d="M17 4h27l11 11v45H17z" fill="var(--document)" stroke="var(--folder-dark)"/><path d="M44 4v12h11" fill="var(--folder)" stroke="var(--folder-dark)"/><path d="M24 24h23m-23 6h23m-23 6h17m-17 6h22" stroke="var(--folder-dark)" stroke-opacity=".7"/>${pdf?'<rect x="27" y="43" width="31" height="14" fill="var(--folder-dark)"/><text x="42" y="53" text-anchor="middle" fill="var(--document)" font-size="9" font-family="monospace">PDF</text>':''}</svg>`;
  const terminalArt = `<svg class="file-art" viewBox="0 0 72 64" aria-hidden="true"><rect x="5" y="6" width="62" height="47" fill="var(--folder-dark)" stroke="var(--text)"/><rect x="10" y="11" width="52" height="37" fill="var(--bg)"/><path d="m17 23 8 7-8 7m15 0h16" fill="none" stroke="var(--accent)" stroke-width="3"/><path d="M25 57h22" stroke="var(--text)" stroke-width="3"/></svg>`;
  $('#theme-toggle').innerHTML = icons.sun;
  $('#settings-toggle').innerHTML = icons.settings;
  const files = [...data.folders.map(folder => ({...folder, kind:'folder'})), {id:'about',label:'about.txt',kind:'document'}, {id:'resume',label:data.resume.filename,kind:'document'}, {id:'other-links',label:'other-links.txt',kind:'document'}, {id:'cmd',label:'cmd',kind:'terminal'}];
  files.forEach(file => {
    const button = document.createElement('button');
    button.className = `desktop-icon ${file.kind}`;
    button.dataset.file = file.id;
    button.setAttribute('aria-label',`Open ${file.label}`);
    button.innerHTML = file.kind === 'folder' ? file.icon === 'trophy' ? trophyArt : folderArt(file.symbol) : file.kind === 'terminal' ? terminalArt : documentArt(file.id === 'resume');
    const label = document.createElement('span');
    label.className = 'file-label';
    label.textContent = file.label;
    button.append(label);
    $('#desktop-icons').append(button);
  });
  data.contacts.forEach(contact => {
    if(!contact.url)return;
    const link = document.createElement('a');
    link.className='dock-link';
    link.setAttribute('aria-label',contact.label);
    link.innerHTML=icons[contact.id]||icons.profile;
    link.href=contact.url;
    if(!contact.url.startsWith('mailto:')) {link.target='_blank';link.rel='noopener noreferrer';}
    $('#contact-dock').append(link);
  });
  const formatter = new Intl.DateTimeFormat('en-GB',{timeZone:data.timezone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  function updateClock() { $('#clock').textContent = formatter.format(new Date())+' '+data.timezoneLabel; }
  updateClock(); setInterval(updateClock,1000);
  const wallpaper=window.createWallpaper(desktop, $('#wallpaper'));
  window.DESKTOP_INTERNAL={ $,data,desktop,icons,files,wallpaper };
})();
