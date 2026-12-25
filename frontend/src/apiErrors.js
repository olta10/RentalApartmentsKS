import i18n from './i18n';

const EXACT = {
  'Asnjë ndryshim i dërguar.': 'errors.noChange',
  'Data e fillimit nuk mund të jetë në të kaluarën.': 'errors.startPast',
  'Data e mbarimit duhet të jetë pas datës së fillimit.': 'errors.endBeforeStart',
  'Fjalëkalimi aktual nuk është i saktë.': 'errors.currentPassword',
  'Lejohen vetëm fotografi JPG, PNG ose WEBP.': 'errors.imageTypes',
  "Nuk mund t'i dërgoni mesazh vetes.": 'errors.messageSelf',
  'Skedari nuk është fotografi e vlefshme.': 'errors.invalidImage',
  'Zgjidhni të paktën një fotografi.': 'errors.chooseImage',
  'Të dhënat e dërguara nuk janë të vlefshme.': 'errors.validation',
  'Apartamenti është i rezervuar në këto data.': 'errors.apartmentBooked',
  'Ka rezervim tjetër të pranuar për këto data.': 'errors.otherAccepted',
  'Ky email është i regjistruar tashmë.': 'errors.emailTaken',
  'Njoftimi vjen nga një burim i jashtëm: miratohet vetëm pasi të ketë leje nga burimi, të jenë verifikuar detajet dhe të jetë konfirmuar disponueshmëria.': 'errors.externalSource',
  'Endpoint-i nuk ekziston.': 'errors.endpointMissing',
  'Fotografia është shumë e madhe (maks. 5 MB).': 'errors.imageTooLarge',
  'JSON i pavlefshëm.': 'errors.invalidJson',
  'Ky regjistrim ekziston tashmë.': 'errors.duplicate',
  'Referencë e pavlefshme.': 'errors.badReference',
  'Shumë tentativa. Provoni përsëri më vonë.': 'errors.tooMany',
  'Të dhënat shkelin kufizimet e bazës së të dhënave.': 'errors.dbConstraint',
  'Mund të modifikoni vetëm njoftimet tuaja.': 'errors.editOwnOnly',
  'Nuk mund ta fshini llogarinë tuaj.': 'errors.deleteSelf',
  'Nuk mund të ndryshoni llogarinë tuaj nga paneli.': 'errors.changeSelf',
  'Vetëm pronari mund ta pranojë ose refuzojë rezervimin.': 'errors.ownerOnly',
  'Vetëm qiramarrësi mund ta anulojë rezervimin.': 'errors.renterOnly',
  'Apartamenti nuk u gjet.': 'errors.apartmentNotFound',
  'Apartamenti nuk është i disponueshëm.': 'errors.apartmentUnavailable',
  'Burimi nuk u gjet.': 'errors.sourceNotFound',
  'Fotografia nuk u gjet.': 'errors.photoNotFound',
  'Marrësi nuk u gjet.': 'errors.recipientNotFound',
  'Përdoruesi nuk u gjet.': 'errors.userNotFound',
  'Rezervimi nuk u gjet.': 'errors.reservationNotFound',
  'Email ose fjalëkalim i pasaktë.': 'errors.badCredentials',
  'Llogaria nuk është aktive.': 'errors.accountInactive',
  'Llogaria është çaktivizuar.': 'errors.accountDisabled',
  'Sesioni ka skaduar ose është i pavlefshëm.': 'errors.sessionExpired',
  'Nuk jeni i kyçur.': 'errors.notLoggedIn',
  'Nuk keni leje për këtë veprim.': 'errors.noPermission',
  'Data duhet të jetë në formatin YYYY-MM-DD.': 'errors.dateFormat',
  'Datë e pavlefshme.': 'errors.badDate',
  'Email-i nuk është i vlefshëm.': 'errors.emailInvalid',
  'Emri është shumë i shkurtër.': 'errors.nameShort',
  'Fjalëkalimi duhet të ketë të paktën 8 karaktere.': 'errors.passwordShort',
  'Fjalëkalimi duhet të përmbajë numra.': 'errors.passwordNumbers',
  'Fjalëkalimi duhet të përmbajë shkronja.': 'errors.passwordLetters',
  'Gjerësia dhe gjatësia gjeografike duhet të jepen së bashku, brenda Kosovës.': 'errors.coordinates',
  'Mesazhi nuk mund të jetë bosh.': 'errors.messageEmpty',
  'Numri i telefonit nuk është i vlefshëm.': 'errors.phoneInvalid',
  'Përshkrimi duhet të ketë të paktën 20 karaktere.': 'errors.descriptionShort',
  'Titulli duhet të ketë të paktën 5 karaktere.': 'errors.titleShort',
  'Çmimi duhet të jetë pozitiv.': 'errors.pricePositive',
  'Gabim i brendshëm i serverit.': 'errors.serverError',
  'Nuk ka mjaftueshëm të dhëna trajnimi për këtë lloj banese.': 'errors.notEnoughTraining',
};

const PATTERNS = [
  [/^Rezervimi me status "([^"]+)" nuk mund të ndryshohet\.$/, 'errors.reservationLocked', (m) => ({ status: i18n.t(`status.${m[1]}`, { defaultValue: m[1] }) })],
  [/^Sipërfaqja (\S+) m² është jashtë diapazonit të të dhënave të trajnimit për këtë lloj \((\S+)–(\S+) m²\), prandaj nuk jepet sugjerim\.$/, 'errors.areaOutOfRange', (m) => ({ area: m[1], min: m[2], max: m[3] })],
];

export function translateMessage(message) {
  if (!message) return message;
  if (EXACT[message]) return i18n.t(EXACT[message]);
  for (const [re, key, vars] of PATTERNS) {
    const m = message.match(re);
    if (m) return i18n.t(key, vars(m));
  }
  return message;
}

export function translateDetails(details) {
  const parts = details.map((d) => {
    const known = EXACT[d.message] || PATTERNS.some(([re]) => re.test(d.message));
    if (known) return translateMessage(d.message);
    const root = String(d.field || '').split('.')[0];
    const field = i18n.t(`fields.${root}`, { defaultValue: root });
    return i18n.t('errors.invalidField', { field });
  });
  return [...new Set(parts)].join(' ');
}
