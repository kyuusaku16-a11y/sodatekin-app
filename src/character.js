function iconSVG(paths, className = '') {
  return `<svg class="icon ${className}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export function datedScaleIcon(date) {
  const day = Number(date.slice(8));
  return iconSVG(`<path d="M6.2 2.5h11.6a2.7 2.7 0 0 1 2.7 2.4l1.1 13.7a2.7 2.7 0 0 1-2.7 2.9H5.1a2.7 2.7 0 0 1-2.7-2.9L3.5 4.9a2.7 2.7 0 0 1 2.7-2.4Z"/><path d="M7.5 7.7a6.1 6.1 0 0 1 9 0M12 8.4l1.8-2.2"/><text x="12" y="18.8" text-anchor="middle" font-size="10.5" font-weight="750" fill="currentColor" stroke="none">${day}</text>`);
}

export function recordMark(saved) {
  return `<span class="record-mark${saved ? ' is-saved' : ''}" aria-hidden="true">${saved ? icon('check') : ''}</span>`;
}

export function icon(name, className = '') {
  const paths = {
    badgeLine: '<path d="M4 17 19 7"/><circle cx="4.5" cy="17" r="2.4" fill="currentColor"/><circle cx="19" cy="7" r="2.4" fill="currentColor"/>',
    badgeExercise: '<path d="M3 13v5m3-7v9m12-9v9m3-7v5M6 15.5h12"/><path d="m6.5 3 .6 1.2 1.4.2-1 1 .2 1.4-1.2-.6-1.2.6.2-1.4-1-1 1.4-.2ZM12 2l.7 1.4 1.6.2-1.2 1.2.3 1.5-1.4-.7-1.4.7.3-1.5-1.2-1.2 1.6-.2Zm5.5 1 .6 1.2 1.4.2-1 1 .2 1.4-1.2-.6-1.2.6.2-1.4-1-1 1.4-.2Z" fill="currentColor" stroke="none"/>',
    scale: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 9a6 6 0 0 1 10 0l-3 4h-4Z M12 10l2-3"/>',
    landscape: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="9" r="1.4"/><path d="m3 17 5-5 3 3 4-6 6 8"/>',
    packageLabel: '<path d="M4 4V3h16v18H4ZM4 7h16M8 11h8m-8 4h3m3 0h2"/>',
    leaf: '<path d="M6 18C1 4 14 6 20 3c0 8 1 17-12 15m-5 3 12-11"/>',
    cooking: '<path d="M4 10v7a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7M2 12h2m16 0h2M3 9h18L19 6H5ZM10 6V3h4v3"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v1"/>',
    camera: '<path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="3.5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    timer: '<circle cx="12" cy="14" r="8"/><path d="M12 6V2m-3 0h6m3 5 2-2M12 10v5l3 2"/>',
    weightPlate: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M7 12a5 5 0 0 1 3-4.6M17 12a5 5 0 0 1-3 4.6"/>',
    cableMachine: '<path d="M3 21h18M5 21V4h13v3m-13 0h13v5m-3 2 3-2 3 2M8 11h4v8H8zM8 15h4"/><circle cx="18" cy="5" r="2"/>',
    band: '<path d="M4 15 14 5a4 4 0 0 1 6 6L10 21a4 4 0 0 1-6-6Z"/><path d="m7 15 8-8a1.5 1.5 0 0 1 2 2l-8 8a1.5 1.5 0 0 1-2-2Z"/>',
    dumbbell: '<path d="M5 8v8m3-10v12m8-12v12m3-10v8M8 12h8"/>',
    sprout: '<path d="M12 21v-9M12 14C4 15 3 8 3 6c6-1 10 2 9 8ZM12 11C11 4 17 2 21 3c1 6-3 10-9 8Z"/>',
    meal: '<path d="M3 12h18c0 6-3 9-9 9s-9-3-9-9ZM5 8l2-5m5 5V2m5 6 2-5M2 12h20"/>',
    history: '<path d="M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v6l4 2"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    home: '<path d="m3 10 9-7 9 7M5.5 9v11h5v-6h3v6h5V9"/>',
    guide: '<path d="M20.5 13.5a3 3 0 0 1-3 3H10l-5 4v-4a3 3 0 0 1-2-3v-7a3 3 0 0 1 3-3h11.5a3 3 0 0 1 3 3Z"/><path d="M7.5 8h8M7.5 12h5"/>',
    trend: '<path d="M3 17l6-6 4 3 8-9m-6 0h6v6"/>',
    settings: '<path d="m9 3-1 3-3 1-2 4 2 2v4l4 3 3-1 3 1 4-3v-4l2-2-2-4-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    turn: '<path d="M4 8h13l-4-4m4 4-4 4M20 16H7l4 4m-4-4 4-4"/>',
    moon: '<path d="M20 14A8.5 8.5 0 0 1 10 4a9 9 0 1 0 10 10Z"/>',
    star: '<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 11h18m-13 5h2m4 0h2"/>',
    share: '<path d="M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5"/>',
    edit: '<path d="m14 4 6 6M4 16 16 4a2 2 0 0 1 4 4L8 20H4Z"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    shaker: '<path d="m6 8 2 13h8l2-13ZM5 5h14v3H5Zm5 0V2h5v3M9 12h6m-5 4h4"/>',
    egg: '<path d="M19 14c0 5-3 7-7 7s-7-2-7-7S9 2 12 2s7 7 7 12Z"/>',
    rice: '<path d="m4 14 5-9q3-5 6 0l5 9q4 7-3 7H7q-7 0-3-7Z"/><path d="M9 14h6v7H9Z"/>',
    pushup: '<circle cx="18" cy="7" r="2"/><path d="m3 15 5-4 7 1 4-2m-5 2 2 5h4M2 19h20"/>',
    squat: '<circle cx="14" cy="4" r="2"/><path d="m12 8-3 6 6 2-1 5m-5-7-5 2 2 5m5-11 6 2 4-3"/>',
    plank: '<circle cx="18" cy="9" r="2"/><path d="m3 17 4-5 8 1 3 4h3M2 20h20"/>',
    chest: '<path d="m8 3-4 4 1 13h14l1-13-4-4M8 3q4 7 8 0M5 11q4 5 7 1 3 4 7-1"/>',
    back: '<path d="m8 3-4 4 3 13h10l3-13-4-4M12 5v13M6 8l4 4m8-4-4 4"/>',
    shoulders: '<path d="M8 4v3c-6-1-6 5-5 9m13-12v3c6-1 6 5 5 9M7 9v11m10-11v11M7 13h10"/>',
    arms: '<path d="m8 5 3 1-1 5q8-3 10 4c1 7-15 6-16 2L3 7l3-3 2 1Zm2 6-3 3"/>',
    abs: '<path d="M6 3 4 9l2 12h12l2-12-2-6M12 5v14M8 8h8M8 12h8M8 16h8"/>',
    glutes: '<path d="M6 3 4 12q-1 9 8 7 9 2 8-7L18 3M12 10v9M6 7h12"/>',
    thighs: '<path d="M5 3h14l1 9-3 9h-5l-1-10-2 10H4l-1-9Z"/>',
    calves: '<path d="M6 3h6l-1 6q4 4 0 9l1 3H3v-3l4-1q-4-5-1-8ZM17 3h4l-2 7 2 8v3h-5"/>',
  };
  return iconSVG(paths[name] || paths.dumbbell, className);
}
