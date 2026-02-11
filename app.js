const form = document.getElementById('cadastroForm');
const casadoSelect = document.getElementById('casado');
const esposaContainer = document.getElementById('esposaContainer');
const nomeEsposaInput = document.getElementById('nomeEsposa');
const qtdFilhosInput = document.getElementById('qtdFilhos');
const filhosList = document.getElementById('filhosList');
const statusEl = document.getElementById('status');
const salvarOfflineBtn = document.getElementById('salvarOffline');
const transmitirDadosBtn = document.getElementById('transmitirDados');

const OFFLINE_KEY = 'appDaConversaoRegistros';
const DEFAULT_RECIPIENT = 'adm@valedoguara.com.br';

function toggleEsposaField() {
  const casado = casadoSelect.value === 'sim';
  esposaContainer.classList.toggle('hidden', !casado);
  nomeEsposaInput.required = casado;
  if (!casado) nomeEsposaInput.value = '';
}

function createFilhoFields(qtd) {
  filhosList.innerHTML = '';
  const quantidade = Number.isFinite(qtd) ? Math.max(0, qtd) : 0;

  for (let i = 1; i <= quantidade; i += 1) {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <label for="filhoNome${i}">Nome do filho ${i}</label>
      <input id="filhoNome${i}" name="filhoNome${i}" type="text" required />
      <label for="filhoIdade${i}">Idade do filho ${i}</label>
      <input id="filhoIdade${i}" name="filhoIdade${i}" type="number" min="0" step="1" required />
    `;
    filhosList.appendChild(wrapper);
  }
}

function formToData() {
  const qtdFilhos = Number.parseInt(qtdFilhosInput.value, 10) || 0;
  const filhos = [];

  for (let i = 1; i <= qtdFilhos; i += 1) {
    filhos.push({
      nome: form[`filhoNome${i}`]?.value?.trim() || '',
      idade: form[`filhoIdade${i}`]?.value?.trim() || ''
    });
  }

  return {
    numeroTop: form.numeroTop.value.trim(),
    dataConversao: form.dataConversao.value,
    nome: form.nome.value.trim(),
    telefone: form.telefone.value.trim(),
    nascimento: form.nascimento.value,
    casado: form.casado.value,
    nomeEsposa: form.nomeEsposa.value.trim(),
    qtdFilhos,
    filhos,
    cidade: form.cidade.value.trim(),
    estado: form.estado.value.trim().toUpperCase(),
    criadoEm: new Date().toISOString()
  };
}

function getRegistros() {
  const raw = localStorage.getItem(OFFLINE_KEY);
  if (!raw) return [];

  try {
    const registros = JSON.parse(raw);
    return Array.isArray(registros) ? registros : [];
  } catch {
    return [];
  }
}

function setRegistros(registros) {
  localStorage.setItem(OFFLINE_KEY, JSON.stringify(registros));
}

function salvarRegistro(data) {
  const registros = getRegistros();
  registros.push(data);
  setRegistros(registros);
  statusEl.textContent = `Registro salvo localmente. Total de registros: ${registros.length}.`;
}

function preencherFormulario(data) {
  if (!data) return;

  form.numeroTop.value = data.numeroTop || '';
  form.dataConversao.value = data.dataConversao || '';
  form.nome.value = data.nome || '';
  form.telefone.value = data.telefone || '';
  form.nascimento.value = data.nascimento || '';
  form.casado.value = data.casado || 'nao';
  toggleEsposaField();
  form.nomeEsposa.value = data.nomeEsposa || '';
  form.qtdFilhos.value = String(data.qtdFilhos || 0);
  createFilhoFields(data.qtdFilhos || 0);

  (data.filhos || []).forEach((filho, i) => {
    const index = i + 1;
    if (form[`filhoNome${index}`]) form[`filhoNome${index}`].value = filho.nome || '';
    if (form[`filhoIdade${index}`]) form[`filhoIdade${index}`].value = filho.idade || '';
  });

  form.cidade.value = data.cidade || '';
  form.estado.value = data.estado || '';
}

function buildRegistroText(data, index) {
  const linhas = [
    `Registro ${index + 1}`,
    `Número do TOP: ${data.numeroTop}`,
    `Data da conversão: ${data.dataConversao}`,
    `Nome: ${data.nome}`,
    `Telefone: ${data.telefone}`,
    `Data de nascimento: ${data.nascimento}`,
    `Casado: ${data.casado === 'sim' ? 'Sim' : 'Não'}`,
    `Nome da esposa: ${data.casado === 'sim' ? data.nomeEsposa : 'N/A'}`,
    `Quantidade de filhos: ${data.qtdFilhos}`,
    'Filhos:'
  ];

  if ((data.filhos || []).length === 0) {
    linhas.push('- Nenhum');
  } else {
    data.filhos.forEach((filho, filhoIndex) => {
      linhas.push(`- ${filhoIndex + 1}. ${filho.nome} (${filho.idade} anos)`);
    });
  }

  linhas.push(`Cidade: ${data.cidade}`);
  linhas.push(`Estado: ${data.estado}`);
  linhas.push(`Salvo em: ${data.criadoEm || ''}`);

  return linhas.join('\n');
}

function transmitirRegistros() {
  const registros = getRegistros();

  if (registros.length === 0) {
    statusEl.textContent = 'Não há registros salvos para transmitir.';
    return;
  }

  const subject = encodeURIComponent(`App da conversao - ${registros.length} registro(s)`);
  const bodyContent = registros
    .map((registro, index) => buildRegistroText(registro, index))
    .join('\n\n------------------------------\n\n');

  const body = encodeURIComponent(bodyContent);
  window.location.href = `mailto:${DEFAULT_RECIPIENT}?subject=${subject}&body=${body}`;
  statusEl.textContent = `Abrindo e-mail para transmitir ${registros.length} registro(s).`;
}

function restaurarUltimoRegistro() {
  const registros = getRegistros();
  if (registros.length === 0) return;

  preencherFormulario(registros[registros.length - 1]);
  statusEl.textContent = `Último registro restaurado. Total salvo localmente: ${registros.length}.`;
}

casadoSelect.addEventListener('change', toggleEsposaField);
qtdFilhosInput.addEventListener('input', () => {
  const qtd = Number.parseInt(qtdFilhosInput.value, 10) || 0;
  createFilhoFields(qtd);
});

salvarOfflineBtn.addEventListener('click', () => {
  if (!form.reportValidity()) return;
  salvarRegistro(formToData());
});

transmitirDadosBtn.addEventListener('click', transmitirRegistros);

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  salvarRegistro(formToData());
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      statusEl.textContent = 'Falha ao registrar modo offline.';
    });
  });
}

toggleEsposaField();
createFilhoFields(Number.parseInt(qtdFilhosInput.value, 10) || 0);
restaurarUltimoRegistro();
