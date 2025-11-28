/* eslint-disable no-console */
require('dotenv').config();
const fetchNode = require('node-fetch');
const config = require('../src/utils/fieldConfig').default;

const ORG_URL = process.env.ORG_URL; // ex: https://dev.azure.com/yourOrg
const PAT = process.env.AZURE_PAT;

if (!ORG_URL || !PAT) {
  console.error('ERRO: defina ORG_URL e AZURE_PAT como variáveis de ambiente');
  process.exit(1);
}

const auth = 'Basic ' + Buffer.from(':' + PAT).toString('base64');

// Definindo o tipo do objeto 'field' para o TypeScript
interface Field {
  name: string;
  referenceName: string;
  description: string;
  fieldType: string;
}

async function createField(field: Field) {
  const payload = {
    name: field.name, // Usar 'name' que vem do baseFields
    referenceName: field.referenceName,
    description: field.description || '',
    type: field.fieldType.toLowerCase() // html, string, integer etc.
  };

  try {
    const url = `${ORG_URL}/_apis/wit/fields?api-version=7.0`;
    const res = await fetchNode(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: auth },
      body: JSON.stringify(payload)
    });

    const text = await res.text();
    if (res.ok) console.log('✅ criado', field.referenceName);
    else if (res.status === 409) console.log('⚠️ já existe', field.referenceName);
    else console.error('❌ erro', field.referenceName, res.status, text);
  } catch (err) {
    console.error('erro request', err);
  }
}

(async () => {
  console.log('Criando os 6 campos reutilizáveis no processo da organização...');
  for (const field of config.baseFields) {
    await createField(field);
  }
  console.log('---');
  console.log('Script concluído. Os campos agora estão disponíveis para serem adicionados aos layouts dos Work Items.');
})();
