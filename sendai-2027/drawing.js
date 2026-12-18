const mark = '<svg class="mark" viewBox="0 0 65 44" fill="none" aria-hidden="true"><circle cx="44" cy="13" r="10" fill="var(--sun,#ee5948)"/><path d="M2 36 23 7 43 36M34 23 41 16 62 36M14 21l7 1 3-5 4 2 2-2M2 36h60M12 41h41" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const motifs=[
'M-29 16h58M-26 13V-7H-9v20m18 0V-7h17v20M-9 12v-25h18v25M-13-13 0-22l13 9M-4 3v10h8V3zM-20-3v8m6-8v8m28-8v8m6-8v8M-3-7a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
'M-29-19 26-6M-5-15v8M-18-7h23q4 0 4 5v12q0 4-4 4h-23q-4 0-4-4V-2q0-5 4-5M-21 5H8M-7-6V5M12 12l8-12 8 12zM20 12v6M-25 18h53',
'M-28 5q25-19 56 0M-26 11q23-19 52 0M-18 1v12M-9-3v12M0-4v12M9-3v12M18 1v12M-26 17q7-5 13 0t13 0t13 0t13 0M-16-14q4-3 9 0 4-4 9-2M8-13a6 6 0 1 0 12 0 6 6 0 1 0-12 0',
'M-11-10C-24-6-14 17 0 19 14 17 24-6 11-10ZM-10-10l-5-8 11 5 5-9 4 9 11-4-6 7M-9-4v1m8-1v1m9-1v1M-5 4v1m10-1v1m-5 6v1',
'M-29 14q8-7 15 0t14 0t14 0t14 0M-24 5C-16-18 9-22 23-12c4 5-3 5-6 5Q6-8-8 4l-5 4-2-8-9 5M-3-13l7-8 5 7M12-12h.2M-2-4l4 5 4-6',
'M-29-5h13l6-10H9l8 10h12M-13-10C-14 4-10 3-22 10M-6-10c0 8 1 15-6 20M1-10v20M9-10c0 11 0 14 8 20M-28 16q6-6 13 0t14 0t14 0t14 0',
'M-28 16h56M-21 16l4-12h34l4 12M-19 4l-6-4 10-3 5-6h20l6 6 9 3-6 4M-14-9h28l-8-6H-6zM0-16v-6M-12 6v9M0 6v9M12 6v9'];
motifs.push('M-29 15h58M-25 15V-4h10v19m4 0V-19H2v34m4 0V-8h12v23M-7-13h5m-5 6h5m-5 7h5m-5 7h5M11-2h3m-3 7h3M-20 1v7M15-15a5 5 0 1 0 10 0 5 5 0 0 0-10 0');
function seal(k,date){
 const name=['仙台駅','蔵王樹氷','松島湾','苺農園','仙台港','秋保大滝','青葉城','仙台散策'][k];
 return `<svg class="seal" viewBox="-56 -56 112 112" aria-hidden="true"><g stroke="currentColor" fill="none" stroke-linejoin="round" stroke-linecap="round"><circle r="51" stroke-width="3"/><circle r="46" stroke-width="1.2"/><path d="${motifs[k]}" stroke-width="2.35"/><path d="M-28 23h56M-36-4l2 4 4 .5-3 3 1 5-4-2-4 2 1-5-3-3 4-.5zM36-4l2 4 4 .5-3 3 1 5-4-2-4 2 1-5-3-3 4-.5z" stroke-width="1.5"/></g><g text-anchor="middle" fill="currentColor" font-weight="700"><text x="0" y="-26" font-size="13" font-family="Mincho,serif" letter-spacing="1">${name}</text><text y="35" font-size="11" font-family="DM,sans-serif">27.02.0${date+1}</text></g></svg>`;
}