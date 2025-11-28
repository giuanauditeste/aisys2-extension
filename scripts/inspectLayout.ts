// @ts-nocheck
require('dotenv').config();
const fetchNode = require('node-fetch');

const ORG_URL = process.env.ORG_URL;
const PAT = process.env.AZURE_PAT;
const PROCESS_NAME = process.env.PROCESS_NAME;
const WIT_REFNAME = process.env.WIT_REFNAME || 'Microsoft.VSTS.WorkItemTypes.Epic';

if (!ORG_URL || !PAT || !PROCESS_NAME) {
  console.error('Defina ORG_URL, AZURE_PAT e PROCESS_NAME no .env para inspecionar o layout.');
  process.exit(1);
}

const API_VERSION = '6.0-preview.1';
const auth = 'Basic ' + Buffer.from(':' + PAT).toString('base64');

async function request(path) {
  const url = `${ORG_URL}${path}`;
  const res = await fetchNode(url, {
    headers: { Authorization: auth }
  });
  if (!res.ok) {
    throw new Error(`GET ${path} falhou (${res.status}): ${await res.text()}`);
  }
  return res.json();
}

(async () => {
  const processes = await request(`/_apis/work/processes?api-version=${API_VERSION}`);
  const process = processes.value.find((p) => p.name.toLowerCase() === PROCESS_NAME.toLowerCase());
  if (!process) {
    console.error(`Processo ${PROCESS_NAME} não encontrado.`);
    process.exit(1);
  }
  const layout = await request(`/_apis/work/processes/${process.typeId}/workItemTypes/${encodeURIComponent(WIT_REFNAME)}/layout?api-version=${API_VERSION}`);
  console.log(JSON.stringify(layout, null, 2));
})();
