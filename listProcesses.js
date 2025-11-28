require('dotenv').config();
const fetch = require('node-fetch');
const { ORG_URL, AZURE_PAT } = process.env;
(async () => {
  const res = await fetch(`${ORG_URL}/_apis/work/processes?api-version=6.0-preview.1`, {
    headers: { Authorization: 'Basic ' + Buffer.from(':' + AZURE_PAT).toString('base64') }
  });
  const data = await res.json();
  console.log(JSON.stringify(data.value.map(p => ({ name: p.name, typeId: p.typeId })), null, 2));
})();
