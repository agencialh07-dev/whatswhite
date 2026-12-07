const guides = [
  {
    "id": "fixar",
    "cat": "Organization",
    "title": "Pin your most-used chats",
    "desc": "Keep the people you message most at the top of your chat list.",
    "art": "Pinned chats",
    "steps": [
      "Open the Chats tab. On Android, touch and hold the conversation. On iPhone, swipe right on the conversation.",
      "Choose the pin icon on Android or tap Pin on iPhone.",
      "Return to Chats and look for the pin beside the conversation. Repeat the gesture and choose Unpin to undo it."
    ]
  },
  {
    "id": "foto",
    "cat": "Privacy",
    "title": "Choose who sees your profile photo",
    "desc": "Set the audience for the picture beside your name.",
    "art": "Profile photo",
    "steps": [
      "Open WhatsApp settings. On Android, open the three-dot menu first.",
      "Select Privacy, then Profile photo.",
      "Choose your audience. To hide the photo from specific contacts, choose My contacts except… and select their names."
    ]
  },
  {
    "id": "formato",
    "cat": "Everyday tips",
    "title": "Make a message easier to scan",
    "desc": "Use bold and italic text to draw attention to a date or a detail.",
    "art": "See you tomorrow!",
    "steps": [
      "Place an asterisk on each side of a word to make it bold. For example, type *Friday*.",
      "Place an underscore on each side of a phrase for italics. Try _after lunch_.",
      "Test the formatting in a chat with yourself. Send “Meet on *Friday* _after lunch_” and check the result."
    ]
  },
  {
    "id": "favoritos",
    "cat": "Organization",
    "title": "Star a message for later",
    "desc": "Find an address or a useful reply without scrolling through a whole chat.",
    "art": "Starred messages",
    "steps": [
      "Open the conversation and touch and hold the message you want to keep.",
      "Tap the star icon or choose Star from the menu.",
      "Open your list of starred messages from settings on iPhone or the main menu on Android. Tap an entry to return to its conversation."
    ]
  },
  {
    "id": "grupos",
    "cat": "Privacy",
    "title": "Choose who can add you to groups",
    "desc": "Review who can add you directly to a group conversation.",
    "art": "Group settings",
    "steps": [
      "Open Settings, then Privacy, then Groups.",
      "Choose My contacts to limit direct group additions to people in your address book.",
      "To exclude individual contacts, choose My contacts except… and select their names. Someone who cannot add you directly can still send an invitation for you to review."
    ]
  },
  {
    "id": "resposta",
    "cat": "Everyday tips",
    "title": "Reply to a specific message",
    "desc": "Make it clear which question you are answering in a busy group.",
    "art": "Sounds good!",
    "steps": [
      "Find the message you want to answer and swipe it to the right.",
      "Check that the quoted message appears above the text field. Type your reply.",
      "Send the reply. Readers can tap the quotation to jump back to the original message."
    ]
  }
];
const categories = {'Organization':'org','Privacy':'priv','Everyday tips':'dia'};
const icons = {
  bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[name]+'</svg>';
const $ = selector => document.querySelector(selector);
const storageKey = 'papo-favoritos';
let favorites = new Set();
try {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(stored)) favorites = new Set(stored);
} catch {}
let selected = 'All';
function artwork(g) {
  if (g.cat === 'Privacy') return icon('lock') + '<strong>' + g.art + '</strong>';
  if (g.cat === 'Everyday tips') return '<strong>' + g.art + '</strong><small>09:41 ✓✓</small>';
  return '<strong>✦　' + g.art + '</strong><span>Family</span><span>Work</span>';
}
function render() {
  const savedOnly = location.hash === '#saved';
  $('#heading').textContent = savedOnly ? 'Saved guides' : 'Explore the guides';
  const query = $('#search').value.toLowerCase().trim();
  const visible = guides.filter(g => (!savedOnly || favorites.has(g.id)) && (selected === 'All' || g.cat === selected) && [g.title,g.cat,g.desc,...g.steps].join(' ').toLowerCase().includes(query));
  for (const b of $('.filters').children) b.setAttribute('aria-pressed',b.textContent === selected);
  $('#cards').innerHTML = visible.map(g => {
    const saved = favorites.has(g.id);
    return `<article class="card">
      <div class="art ${categories[g.cat]}"><div class="mini" aria-hidden="true">${artwork(g)}</div>
      <button class="save" data-save="${g.id}" aria-pressed="${saved}" aria-label="Bookmark: ${g.title}">${icon('bookmark')}</button></div>
      <div class="body"><div class="cardmeta"><span class="category">${g.cat.toUpperCase()}</span> · 1 min</div>
      <h3>${g.title}</h3><p>${g.desc}</p><button class="read" data-read="${g.id}" aria-label="Read guide: ${g.title}">Read guide →</button></div></article>`;
  }).join('');
  $('#empty').hidden = visible.length !== 0;
  $('#empty').textContent = savedOnly && !favorites.size ? 'Your reading list is empty. Bookmark a guide to find it here.' : 'No matching guides. Try a different search or category.';
}
function syncView() {
  selected = 'All';
  $('#search').value = '';
  render();
  if (location.hash === '#saved') $('#guides').scrollIntoView();
}
for (const label of ['All', ...Object.keys(categories)]) {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => {selected = label; render();};
  $('.filters').append(button);
}
$('[data-icon="search"]').innerHTML = icon('search');
$('#search').oninput = render;
$('#cards').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  const id = button.dataset.save;
  if (id) {
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    try {localStorage.setItem(storageKey,JSON.stringify([...favorites]));} catch {}
    render();
    (document.querySelector('[data-save="'+id+'"]') || $('.saved-link')).focus({preventScroll:true});
    return;
  }
  const guide = guides.find(g => g.id === button.dataset.read);
  $('#article').innerHTML = '<span class="kicker">'+guide.cat.toUpperCase()+'</span><h2 id="article-title">'+guide.title+'</h2><p>'+guide.desc+'</p><ol>'+guide.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>';
  $('dialog').setAttribute('aria-labelledby','article-title');
  $('dialog').showModal();
};
$('.close').onclick = () => $('dialog').close();
$('dialog').onclick = event => {
  const box = event.currentTarget.getBoundingClientRect();
  if (event.target === event.currentTarget && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) event.currentTarget.close();
};
window.addEventListener('hashchange',syncView);
syncView();