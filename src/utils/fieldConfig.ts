/**
 * @file Define a configuração de campos para a extensão AiSys_2.
 * A estratégia segue o processo manual: criar um conjunto mínimo de campos reutilizáveis
 * e depois mapeá-los para cada Work Item Type com um rótulo (displayName) específico.
 */

// 1. Definição dos 6 campos base que serão criados no processo da organização.
// O tipo 'html' foi mantido para permitir rich text, divergindo levemente do doc que sugeria 'String'.
const baseFields = [
  {
    name: 'Entrada AiSys',
    referenceName: 'Custom.EntradaAiSys',
    fieldType: 'html',
    description: 'Campo de entrada reutilizável para o contexto do usuário.'
  },
  {
    name: 'Retorno AiSys',
    referenceName: 'Custom.RetornoAiSys',
    fieldType: 'html',
    description: 'Campo de retorno reutilizável para o resultado processado pelo LLM.'
  },
  {
    name: 'Possiveis Artefatos Feature',
    referenceName: 'Custom.PossiveisArtefatosFeature',
    fieldType: 'html',
    description: 'Usado no Epic para sugerir Features.'
  },
  {
    name: 'Possiveis Artefatos User Story',
    referenceName: 'Custom.PossiveisArtefatosUserStory',
    fieldType: 'html',
    description: 'Usado na Feature para sugerir User Stories.'
  },
  {
    name: 'Possiveis Artefatos Tasks',
    referenceName: 'Custom.PossiveisArtefatosTasks',
    fieldType: 'html',
    description: 'Usado na User Story para sugerir Tasks.'
  },
  {
    name: 'Possiveis Artefatos Test Case',
    referenceName: 'Custom.PossiveisArtefatosTestCase',
    fieldType: 'html',
    description: 'Usado na User Story para sugerir Test Cases.'
  }
];

// Mapeia um campo base para a UI, permitindo um 'displayName' (rótulo) customizado.
const mapField = (refName: string, displayName: string) => {
  const baseField = baseFields.find(f => f.referenceName === refName);
  if (!baseField) throw new Error(`Campo base não encontrado: ${refName}`);
  return { ...baseField, displayName };
};

// 2. Mapeamento de quais campos aparecem em cada Work Item Type, com seus respectivos rótulos.
const workItemTypes = [
  {
    name: 'Epic',
    refName: 'auditeste-devopsAgile.Epic',
    pageLabel: 'AiSys Auto',
    groupLabel: 'AiSys',
    fields: [
      mapField('Custom.EntradaAiSys', 'Entrada AiSys (Conteúdo do Épico)'),
      mapField('Custom.RetornoAiSys', 'Retorno AiSys (Épico)'),
      mapField('Custom.PossiveisArtefatosFeature', 'Possíveis Artefatos (Feature)')
    ]
  },
  {
    name: 'Feature',
    refName: 'auditeste-devopsAgile.Feature',
    pageLabel: 'AiSys Auto',
    groupLabel: 'AiSys',
    fields: [
      mapField('Custom.EntradaAiSys', 'Entrada AiSys (Conteúdo da Feature)'),
      mapField('Custom.RetornoAiSys', 'Retorno AiSys (Feature)'),
      mapField('Custom.PossiveisArtefatosUserStory', 'Possíveis Artefatos (User Story)')
    ]
  },
  {
    name: 'User Story',
    refName: 'auditeste-devopsAgile.UserStory',
    pageLabel: 'AiSys Auto',
    groupLabel: 'AiSys',
    fields: [
      mapField('Custom.EntradaAiSys', 'Entrada AiSys (Conteúdo da User Story)'),
      mapField('Custom.RetornoAiSys', 'Retorno AiSys (User Story)'),
      mapField('Custom.PossiveisArtefatosTasks', 'Possíveis Artefatos (Tasks)'),
      mapField('Custom.PossiveisArtefatosTestCase', 'Possíveis Artefatos (Test Case)')
    ]
  },
  {
    name: 'Task',
    refName: 'auditeste-devopsAgile.Task',
    pageLabel: 'AiSys Auto',
    groupLabel: 'AiSys',
    fields: [
      mapField('Custom.EntradaAiSys', 'Entrada AiSys (Conteúdo da Task)'),
      mapField('Custom.RetornoAiSys', 'Retorno AiSys (Task)')
    ]
  },
  {
    name: 'Test Case',
    refName: 'auditeste-devopsAgile.TestCase',
    pageLabel: 'AiSys Auto',
    groupLabel: 'AiSys',
    fields: [
      mapField('Custom.EntradaAiSys', 'Entrada AiSys (Conteúdo do Test Case)'),
      mapField('Custom.RetornoAiSys', 'Retorno AiSys (Test Case)')
    ]
  }
];

const fieldConfig = {
  extensionName: 'AiSys_2',
  description: 'Configuração de campos reutilizáveis para a aba AiSys_2.',
  baseFields, // Exporta os campos base para o script de criação
  workItemTypes // Exporta o mapeamento para a UI da extensão e automações
};

export default fieldConfig;
