// @ts-nocheck
/* eslint-disable no-console */
require('dotenv').config();
const fetchNode = require('node-fetch');
const { randomUUID } = require('crypto');
const fieldConfig = require('../src/utils/fieldConfig').default;

const ORG_URL = process.env.ORG_URL;
const PAT = process.env.AZURE_PAT;
const PROCESS_NAME = process.env.PROCESS_NAME;

if (!ORG_URL || !PAT) {
  console.error('ERRO: defina ORG_URL e AZURE_PAT como variáveis de ambiente');
  process.exit(1);
}

if (!PROCESS_NAME) {
  console.error('ERRO: defina PROCESS_NAME com o nome do processo herdado alvo (ex.: Agile - AiSys).');
  process.exit(1);
}

const API_VERSION = '6.0-preview.1';
const EXT_CONTRIBUTION_ID = 'Auditesteconsultorialtda.aisys2-extension.aisys2-tab';
const EXT_TARGET_LABEL = 'AiSys Assistant';
const auth = 'Basic ' + Buffer.from(':' + PAT).toString('base64');

async function request(method, path, body = undefined, contentType = 'application/json') {
  const url = `${ORG_URL}${path}`;
  const res = await fetchNode(url, {
    method,
    headers: {
      Authorization: auth,
      'Content-Type': contentType
    },
    body: body ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${method} ${path} falhou (${res.status}): ${text}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

async function getProcessIdByName(name) {
  const data = await request('GET', `/_apis/work/processes?api-version=${API_VERSION}`);
  const process = data.value.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (!process) {
    throw new Error(`Processo "${name}" não encontrado na organização.`);
  }
  return process.typeId;
}

async function getLayout(processId, witRefName) {
  return request(
    'GET',
    `/_apis/work/processes/${processId}/workItemTypes/${encodeURIComponent(witRefName)}/layout?api-version=${API_VERSION}`
  );
}

async function renameContributionPage(processId, witRefName, page) {
  if (!page || (page.label || '').toLowerCase() === EXT_TARGET_LABEL.toLowerCase()) {
    return;
  }
  try {
    await request(
      'PATCH',
      `/_apis/work/processes/${processId}/workItemTypes/${encodeURIComponent(witRefName)}/layout/pages/${page.id}?api-version=${API_VERSION}`,
      [
        {
          op: 'replace',
          path: '/label',
          value: EXT_TARGET_LABEL
        }
      ],
      'application/json-patch+json'
    );
    console.log(`✓ Renomeada página de contribuição para ${EXT_TARGET_LABEL}.`);
  } catch (err) {
    console.warn(`⚠️ Não foi possível renomear a página de contribuição: ${err.message || err}`);
  }
}

async function createPage(processId, witRefName, order, label) {
  const body = {
    id: randomUUID(),
    label,
    order,
    pageType: 'custom',
    visible: true
  };
  return request(
    'POST',
    `/_apis/work/processes/${processId}/workItemTypes/${encodeURIComponent(witRefName)}/layout/pages?api-version=${API_VERSION}`,
    body
  );
}

async function createGroup(processId, witRefName, pageId, sectionId, label, order) {
  const body = {
    id: randomUUID(),
    label,
    order,
    visible: true
  };
  return request(
    'POST',
    `/_apis/work/processes/${processId}/workItemTypes/${encodeURIComponent(witRefName)}/layout/pages/${pageId}/sections/${sectionId}/groups?api-version=${API_VERSION}`,
    body
  );
}

async function addControl(processId, witRefName, groupId, field, order) {
  const body = {
    id: field.referenceName,
    label: field.displayName,
    controlType: 'FieldControl',
    order,
    visible: true,
    readOnly: false,
    metadata: '',
    waterMark: ''
  };
  return request(
    'POST',
    `/_apis/work/processes/${processId}/workItemTypes/${encodeURIComponent(witRefName)}/layout/groups/${groupId}/controls?api-version=${API_VERSION}`,
    body
  );
}

async function removeExistingControl(processId, witRefName, fieldReference) {
  const layout = await getLayout(processId, witRefName);
  const pages = ensureArray(layout.pages);
  for (const page of pages) {
    const sections = ensureArray(page.sections);
    for (const section of sections) {
      const groups = ensureArray(section.groups);
      for (const group of groups) {
        const controls = ensureArray(group.controls);
        const exists = controls.some((c) => (c.id || c.fieldId) === fieldReference);
        if (exists) {
          await request(
            'DELETE',
            `/_apis/work/processes/${processId}/workItemTypes/${encodeURIComponent(witRefName)}/layout/groups/${group.id}/controls/${encodeURIComponent(fieldReference)}?api-version=${API_VERSION}`
          );
          console.log(`- Controle ${fieldReference} removido do grupo ${group.label || group.id}.`);
          return;
        }
      }
    }
  }
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

async function configureLayout(processId, witConfig) {
  let layout = await getLayout(processId, witConfig.refName);
  let pages = ensureArray(layout.pages);

  const contributionPage = pages.find(
    (p) => p.contribution && p.contribution.contributionId === EXT_CONTRIBUTION_ID
  );
  if (contributionPage) {
    await renameContributionPage(processId, witConfig.refName, contributionPage);
    layout = await getLayout(processId, witConfig.refName);
    pages = ensureArray(layout.pages);
  }

  let page = pages.find(
    (p) => !p.isContribution && (p.label || '').toLowerCase() === witConfig.pageLabel.toLowerCase()
  );

  if (!page) {
    const created = await createPage(processId, witConfig.refName, pages.length, witConfig.pageLabel);
    console.log(`✓ Página ${witConfig.pageLabel} criada para ${witConfig.name}.`);
    layout = await getLayout(processId, witConfig.refName);
    pages = ensureArray(layout.pages);
    page = pages.find((p) => p.id === created.id) || pages.find((p) => (p.label || '').toLowerCase() === witConfig.pageLabel.toLowerCase() && !p.isContribution);
  }

  if (!page) {
    throw new Error(`Não foi possível identificar a página ${witConfig.pageLabel} em ${witConfig.name}.`);
  }

  const sections = ensureArray(page.sections);
  if (sections.length === 0) {
    throw new Error(`Página ${witConfig.pageLabel} em ${witConfig.name} não possui sections disponíveis.`);
  }
  const targetSection = sections[0];

  let group = ensureArray(targetSection.groups).find((g) => (g.label || '').toLowerCase() === witConfig.groupLabel.toLowerCase());

  if (!group) {
    const createdGroup = await createGroup(
      processId,
      witConfig.refName,
      page.id,
      targetSection.id,
      witConfig.groupLabel,
      ensureArray(targetSection.groups).length
    );
    console.log(`✓ Grupo ${witConfig.groupLabel} criado em ${witConfig.name}.`);
    layout = await getLayout(processId, witConfig.refName);
    page = ensureArray(layout.pages).find((p) => p.id === page.id);
    group = ensureArray(page.sections[0].groups).find((g) => g.id === createdGroup.id);
  }

  if (!group) {
    throw new Error(`Não foi possível identificar o grupo ${witConfig.groupLabel} em ${witConfig.name}.`);
  }

  const existingControls = new Set(ensureArray(group.controls).map((c) => c.id || c.fieldId));
  let order = ensureArray(group.controls).length;

  for (const field of witConfig.fields) {
    if (existingControls.has(field.referenceName)) {
      console.log(`- ${witConfig.name}: campo ${field.referenceName} já presente.`);
      continue;
    }
    await removeExistingControl(processId, witConfig.refName, field.referenceName);
    await addControl(processId, witConfig.refName, group.id, field, order++);
    console.log(`✓ ${witConfig.name}: campo ${field.displayName} adicionado.`);
  }
}

(async () => {
  try {
    console.log(`Processo alvo: ${PROCESS_NAME}`);
    const processId = await getProcessIdByName(PROCESS_NAME);
    console.log(`Process ID: ${processId}`);

    for (const wit of fieldConfig.workItemTypes) {
      console.log(`\nConfigurando layout para ${wit.name}...`);
      await configureLayout(processId, wit);
    }

    console.log('\nConfiguração de layouts concluída.');
  } catch (err) {
    console.error('Erro ao configurar layouts:', err.message || err);
    process.exit(1);
  }
})();
