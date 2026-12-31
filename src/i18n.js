// Text created by the scripts. Page text lives in index.html and src/fr.json.
const en = {
  locale: 'en-US', close: 'Close', sending: 'Sending…', sent: 'Message sent. Thank you!',
  failed: 'The message could not be sent. Please try again or reach me on LinkedIn.',
  periods: ['Daily', 'Weekly', 'Monthly'],
  agents: ['Researcher', 'Scriptwriter', 'Translator', 'Director', 'Controller', 'Human review', 'Voice and edit'],
  internal: 'Internal ledger', partner: 'Partner ledger', none: 'none',
  kinds: ['Missing at partner', 'Failed at partner', 'Amount mismatch', 'Missing internally'],
  soundOn: 'Turn the sound on', soundOff: 'Turn the sound off'
};
const fr = {
  locale: 'fr-FR', close: 'Fermer', sending: 'Envoi…', sent: 'Message envoyé. Merci !',
  failed: 'Le message n’a pas pu être envoyé. Réessayez ou contactez-moi sur LinkedIn.',
  periods: ['Quotidien', 'Hebdo', 'Mensuel'],
  agents: ['Chercheur', 'Scénariste', 'Traducteur', 'Réalisateur', 'Contrôleur', 'Relecture humaine', 'Voix et montage'],
  internal: 'Registre interne', partner: 'Registre partenaire', none: 'absent',
  kinds: ['Absent chez le partenaire', 'Échoué chez le partenaire', 'Écart de montant', 'Absent en interne'],
  soundOn: 'Activer le son', soundOff: 'Couper le son'
};
export const t = document.documentElement.lang === 'fr' ? fr : en;
