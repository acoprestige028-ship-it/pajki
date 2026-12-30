// Prepisano iz zvaničnih dokumenata (pročitano 30.12.2026). m = navršeni meseci od kada je na redu, to = do kada.
// Vakcine: ključevi iz i18n-a. "n" = napomena.
export const VACC = {
  RS: { src: 'Pravilnik, „Sl. glasnik RS“ 23/2023', url: 'https://paragraf.rs/propisi_download/pravilnik-o-programu-obavezne-i-preporucene-imunizacije-stanovnistva-protiv-odredjenih-zaraznih-bolesti.pdf', rows: [
    { m: 0, v: ['bcg', 'hb1'] }, { m: 1, v: ['hb2'], n: 'vn_hb2' }, { m: 2, v: ['combo1', 'pcv1'] },
    { m: 3, v: ['combo2'], n: 'vn_4w' }, { m: 4, to: 6, v: ['combo3', 'pcv2'], n: 'vn_4w' }, { m: 6, v: ['hb3'], n: 'vn_hb3' },
    { m: 12, to: 15, v: ['mmr1'] }, { m: 12, to: 24, v: ['comboR', 'pcvR'], n: 'vn_year2' }] },
  HR: { src: 'Provedbeni program obveznog cijepljenja 2026. (nacrt)', url: 'https://zdravlje.gov.hr/UserDocsImages/2026_Objave/Provedbeni%20program.pdf', rows: [
    { m: 0, v: ['bcg'] }, { m: 2, v: ['combo1', 'pcv1'] }, { m: 4, v: ['combo2', 'pcv2'] }, { m: 6, v: ['combo3'] },
    { m: 12, v: ['mmr1', 'pcvR'] }, { m: 12, to: 24, v: ['comboR'], n: 'vn_hrR' }] },
  BA: { src: 'Naredba o programu obaveznih imunizacija FBiH 2026.', url: 'https://judzks.ba/wp-content/uploads/2026/02/Naredba-o-imunizaciji-2026.pdf', rows: [
    { m: 0, v: ['bcg', 'hb1'] }, { m: 1, v: ['hb2'] }, { m: 2, v: ['combo1', 'pcv1'] }, { m: 4, v: ['combo2', 'pcv2'] },
    { m: 6, v: ['combo3', 'hb3'] }, { m: 12, v: ['mmr1'] }, { m: 12, to: 15, v: ['pcvR'] }, { m: 12, to: 24, v: ['comboR'], n: 'vn_year2' }], note: 'vn_fbih' },
};
export const EMERGENCY = { RS: '194', HR: '194', BA: '124' };
