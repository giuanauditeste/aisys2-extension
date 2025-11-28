require('dotenv').config();
const fetch = require('node-fetch');
const { ORG_URL, AZURE_PAT, PROCESS_NAME } = process.env;

(async () => {
  try {
    const auth = 'Basic ' + Buffer.from(':' + AZURE_PAT).toString('base64');
    const processesRes = await fetch(`${ORG_URL}/_apis/work/processes?api-version=6.0-preview.1`, {
      headers: { Authorization: auth }
    });
    const processesData = await processesRes.json();
    const process = processesData.value.find((p) => p.name.toLowerCase() === PROCESS_NAME.toLowerCase());
    if (!process) {
      console.error('Processo não encontrado.');
      return;
    }
    const witRes = await fetch(`${ORG_URL}/_apis/work/processes/${process.typeId}/workItemTypes?api-version=6.0-preview.1`, {
      headers: { Authorization: auth }
    });
    const witData = await witRes.json();
    console.log(JSON.stringify(witData.value, null, 2));
  } catch (err) {
    console.error('Falha ao listar work item types:', err.message || err);
  }
})();
