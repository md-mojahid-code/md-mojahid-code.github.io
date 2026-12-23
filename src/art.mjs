// Small line drawings for the project cards, in the manner of the engraved plates: one ink, hatching for shade
const hatch = (id, step = 5, a = 45) => `<pattern id="${id}" width="${step}" height="${step}" patternUnits="userSpaceOnUse" patternTransform="rotate(${a})"><path d="M0 0v${step}" stroke="var(--blue)" stroke-width=".9" opacity=".55"/></pattern>`;
const bars = (x, y, ws, h = 4) => ws.map((w, i) => `<rect x="${x[i]}" y="${y}" width="${w}" height="${h}" rx="2" fill="var(--blue)" opacity="${i === 0 ? 0.85 : 0.4}"/>`).join('');
const wrap = (id, inner, extra = '') => `<svg class="art" viewBox="0 0 400 190" aria-hidden="true" fill="none" stroke="var(--blue)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><defs>${hatch(id)}${extra}</defs>${inner}</svg>`;

export const ART = {
  'sap-journal-poster': wrap('h1', `
    <rect x="40" y="38" width="140" height="122" rx="7" fill="url(#h1)" transform="translate(6 7)" stroke="none"/>
    <rect x="40" y="38" width="140" height="122" rx="7" fill="var(--paper)"/>
    <path d="M40 60h140M40 80h140M40 100h140M40 120h140M40 140h140M76 60v100M132 60v100"/>
    <path d="M40 45a7 7 0 0 1 7-7h126a7 7 0 0 1 7 7v15H40z" fill="var(--blue)"/>
    <g stroke="none">${[68, 88, 108, 128, 148].map((y, i) => bars([50, 86, 142], y, [16, [34, 26, 38, 30, 34][i], [26, 20, 28, 24, 18][i]])).join('')}</g>
    <path d="M194 99h26m-8-8 8 8-8 8"/>
    <rect x="236" y="28" width="130" height="142" rx="9" fill="url(#h1)" transform="translate(6 7)" stroke="none"/>
    <rect x="236" y="28" width="130" height="142" rx="9" fill="var(--paper)"/>
    <path d="M236 48h130M236 150h130"/><circle cx="247" cy="38" r="2.4"/><circle cx="256" cy="38" r="2.4"/>
    ${[58, 75, 92, 109, 126].map((y, i) => `<rect x="286" y="${y}" width="${[62, 38, 62, 50, 62][i]}" height="12" rx="3" fill="var(--card)"/><path d="M250 ${y + 6}h${[24, 18, 26, 20, 24][i]}" opacity=".5"/><path d="M291 ${y + 6}h${[34, 20, 44, 28, 40][i]}" stroke-width="3"/>`).join('')}
    <circle cx="352" cy="150" r="17" fill="var(--blue)" stroke="var(--paper)" stroke-width="3"/>
    <path d="M343 150s3.300-5 9-5 9 5 9 5-3.300 5-9 5-9-5-9-5z" stroke="var(--paper)"/><circle cx="352" cy="150" r="1.800" fill="var(--paper)" stroke="var(--paper)"/>`),

  'bank-statement-standardiser': wrap('h2', `
    <g><rect x="34" y="24" width="122" height="40" rx="6" fill="var(--paper)"/><path d="M34 32a8 8 0 0 1 8-8h8v40h-8a8 8 0 0 1-8-8z" fill="url(#h2)" stroke="none"/><path d="M50 24v40"/><g stroke="none">${bars([60, 88, 112], 35, [22, 18, 32])}${bars([60, 80, 118], 49, [14, 32, 24])}</g></g>
    <g><rect x="34" y="76" width="122" height="40" rx="6" fill="var(--paper)"/><path d="M50 76v40"/><path d="M34 84a8 8 0 0 1 8-8h8v40h-8a8 8 0 0 1-8-8z" fill="url(#h2)" stroke="none"/><g stroke="none">${bars([60, 100], 87, [32, 46])}${bars([60, 118], 101, [46, 24])}</g></g>
    <g><rect x="34" y="128" width="122" height="40" rx="6" fill="var(--paper)"/><path d="M50 128v40"/><path d="M34 136a8 8 0 0 1 8-8h8v40h-8a8 8 0 0 1-8-8z" fill="url(#h2)" stroke="none"/><g stroke="none">${bars([60, 82, 98, 130], 139, [16, 10, 26, 14])}${bars([60, 90, 122], 153, [24, 26, 22])}</g></g>
    <path d="M160 44c34 0 26 50 58 50M160 96h58M160 148c34 0 26-50 58-50"/><path d="m211 89 8 7-8 7"/>
    <rect x="234" y="34" width="132" height="124" rx="8" fill="url(#h2)" transform="translate(6 7)" stroke="none"/>
    <rect x="234" y="34" width="132" height="124" rx="8" fill="var(--paper)"/>
    <path d="M234 42a8 8 0 0 1 8-8h116a8 8 0 0 1 8 8v13H234z" fill="var(--blue)"/>
    <path d="M234 72h132M234 89h132M234 106h132M234 123h132M234 140h132M268 55v103M330 55v103" opacity=".6"/>
    <g stroke="none">${[61, 78, 95, 112, 129].map((y, i) => bars([243, 276, 338], y, [16, [44, 36, 46, 30, 40][i], [20, 16, 20, 18, 14][i]])).join('')}</g>
    <path d="M338 149h20" stroke-width="3"/>`),

  'close-suite': wrap('h3', `
    <path d="M78 96h36M176 96h36M274 96h36" stroke-dasharray="1 6" stroke-width="2.400"/>
    ${[54, 146, 244, 342].map((x) => `<circle cx="${x + 3}" cy="100" r="33" fill="url(#h3)" stroke="none"/><circle cx="${x}" cy="96" r="33" fill="var(--paper)"/>`).join('')}
    <path d="M42 80h17l8 8v25H42zM59 80v8h8M48 97h13M48 104h13"/>
    <path d="M131 82c6-3 11-2 15 1 4-3 9-4 15-1v28c-6-3-11-2-15 1-4-3-9-4-15-1zM146 83v28M136 90l6 .8M136 97l6 .8M150 90.800l6-.8M150 97.800l6-.8"/>
    <path d="M244 78v34M234 112h20M228 85h32M228 85l-7 15h14zM260 85l-7 15h14z"/><path d="M221 100a7 5 0 0 0 14 0zM253 100a7 5 0 0 0 14 0z" fill="url(#h3)"/>
    <path d="M330 79h24v34h-24zM335 87h8M335 94h14M335 101h14"/><path d="m346 108 14-14 5 5-14 14-6 1z" fill="var(--paper)"/>
    <g font-family="Inter,sans-serif" font-size="11.500" fill="var(--mute)" stroke="none" text-anchor="middle"><text x="54" y="152">Statement</text><text x="146" y="152">Cashbook</text><text x="244" y="152">Reconciliation</text><text x="342" y="152">Journals</text></g>
    <path d="M54 40c60-22 232-22 288 0" opacity=".6"/><path d="m335 33 8 7-10 3" opacity=".6"/>`)
};
