const icons = {
  bookmark: '<path d="M6 4h12v17l-6-4-6 4z"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true">' + icons[name] + '</svg>';
document.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
const guides = [
  {id:'fixar', cat:'Organização', title:'Como fixar conversas', desc:'Deixe as conversas mais importantes no topo da lista.', art:'Conversas fixadas', steps:['Na lista de conversas do Android, toque e segure a conversa que deseja destacar. No iPhone, deslize a conversa para a direita.','No Android, toque no ícone de alfinete. No iPhone, toque em Fixar.','Volte à lista e confira a conversa no topo. Para desfazer, repita o gesto e escolha a opção de desafixar.']},
  {id:'foto', cat:'Privacidade', title:'Quem pode ver sua foto?', desc:'Escolha com quem compartilhar a sua foto de perfil.', art:'Foto do perfil', steps:['Abra as configurações do WhatsApp. No Android, elas ficam no menu de três pontos.','Entre em Privacidade e toque em Foto do perfil.','Escolha o público desejado. Para ocultar a foto de contatos específicos, selecione Meus contatos, exceto… e marque os nomes.']},
  {id:'formato', cat:'Dia a dia', title:'Dê destaque às mensagens', desc:'Use negrito e itálico para facilitar a leitura no chat.', art:'Oi, pessoal!', steps:['Para escrever em negrito, coloque um asterisco de cada lado do trecho. Digite *amanhã* para destacar a palavra amanhã.','Para usar itálico, envolva o trecho com sublinhados, como em _por favor_. Deixe os sinais encostados nas palavras.','Experimente em uma conversa com você mesmo. Escreva “Reunião *amanhã* às _nove_” e envie para conferir.']},
  {id:'favoritos', cat:'Organização', title:'Guarde mensagens importantes', desc:'Encontre endereços e recados sem procurar pela conversa inteira.', art:'Mensagens favoritas', steps:['Abra uma conversa e mantenha pressionada a mensagem que quer guardar.','Escolha a estrela ou a opção Favoritar no menu da mensagem.','Para rever as mensagens, abra Mensagens favoritas no menu principal do Android ou nas configurações do iPhone. Toque em uma delas para voltar ao contexto.']},
  {id:'grupos', cat:'Privacidade', title:'Escolha quem te adiciona a grupos', desc:'Revise as permissões de grupos da sua conta.', art:'Grupos', steps:['Nas configurações do WhatsApp, abra Privacidade e selecione Grupos.','Escolha Meus contatos para restringir quem pode adicionar você diretamente.','Se quiser ajustar a lista, use Meus contatos, exceto… e marque as pessoas desejadas. Elas ainda poderão enviar um convite para você avaliar.']},
  {id:'resposta', cat:'Dia a dia', title:'Responda à mensagem certa', desc:'Mostre a qual pergunta você está respondendo em um grupo.', art:'Combinado!', steps:['Localize a pergunta na conversa e deslize a mensagem para a direita.','Confira se a pergunta aparece acima do campo de texto. Escreva sua resposta.','Envie. Quem estiver lendo poderá tocar na citação para encontrar a mensagem original.']}
];
const categories = {'Organização':'org','Privacidade':'priv','Dia a dia':'dia'};
const $ = selector => document.querySelector(selector);
let favorites = new Set();
try {
  const stored = JSON.parse(localStorage.getItem('papo-favoritos') || '[]');
  if (Array.isArray(stored)) favorites = new Set(stored);
} catch {}
let selected = 'Todos';
let savedOnly = false;
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function artwork(g) {
  if (g.cat === 'Privacidade') return icon('lock') + '<strong>' + g.art + '</strong>';
  if (g.cat === 'Dia a dia') return '<strong>' + g.art + '</strong><small>09:41 ✓✓</small>';
  return '<strong>✦　' + g.art + '</strong><span>Família</span><span>Trabalho</span>';
}
function render() {
  $('#heading').textContent = savedOnly ? 'Meus guias salvos' : 'Explore os guias';
  $('#saved').classList.toggle('active', savedOnly);
  $('#saved').setAttribute('aria-pressed',savedOnly);
  const query = normalize($('#search').value.trim());
  const visible = guides.filter(g => (!savedOnly || favorites.has(g.id)) && (selected === 'Todos' || g.cat === selected) && normalize([g.title,g.cat,g.desc,...g.steps].join(' ')).includes(query));
  $('.filters').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',b.textContent === selected));
  $('#cards').innerHTML = visible.map(g => {
    const saved = favorites.has(g.id);
    return `<article class="card"><div class="art ${categories[g.cat]}"><div class="mini" aria-hidden="true">${artwork(g)}</div><button class="save" data-save="${g.id}" aria-pressed="${saved}" aria-label="${saved?'Remover dos salvos':'Salvar guia'} — ${g.title}">${icon('bookmark')}</button></div><div class="body"><div class="cardmeta"><span class="category">${g.cat.toUpperCase()}</span> ·　1 min</div><h3>${g.title}</h3><p>${g.desc}</p><button class="read" data-read="${g.id}" aria-label="Ler guia — ${g.title}">Ler guia <span aria-hidden="true">→</span></button></div></article>`;
  }).join('');
  $('#empty').hidden = visible.length > 0;
  $('#empty').textContent = savedOnly && !favorites.size ? 'Você ainda não salvou guias. Toque no marcador de um guia para guardá-lo aqui.' : 'Nenhum guia encontrado. Tente outro assunto ou categoria.';
}
['Todos', ...Object.keys(categories)].forEach(label => {
  const button = document.createElement('button');
  button.textContent = label;
  button.onclick = () => { selected = label; render(); };
  $('.filters').append(button);
});
function view(saved) {
  savedOnly = saved;
  selected = 'Todos';
  $('#search').value = '';
  render();
  $('#guias').scrollIntoView();
}
$('#saved').onclick = () => view(true);
document.querySelectorAll('a[href="#guias"]').forEach(a => a.onclick = () => view(false));
$('#search').oninput = render;
$('#cards').onclick = e => {
  const button = e.target.closest('button');
  if (!button) return;
  const id = button.dataset.save;
  if (id) {
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    try { localStorage.setItem('papo-favoritos',JSON.stringify([...favorites])); } catch {}
    render();
    (document.querySelector('[data-save="'+id+'"]') || $('#saved')).focus({preventScroll:true});
    return;
  }
  const guide = guides.find(g => g.id === button.dataset.read);
  $('#article').innerHTML = '<span class="kicker">'+guide.cat.toUpperCase()+'</span><h2 id="article-title">'+guide.title+'</h2><p>'+guide.desc+'</p><ol>'+guide.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol>';
  $('dialog').setAttribute('aria-labelledby','article-title');
  $('dialog').showModal();
};
$('.close').onclick = () => $('dialog').close();
$('dialog').onclick = e => {
  const box = e.currentTarget.getBoundingClientRect();
  if (e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) e.currentTarget.close();
};
render();
