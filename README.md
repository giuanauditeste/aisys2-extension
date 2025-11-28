# AiSys_2 - Azure DevOps Extension (scaffold)

## Objetivo
- Extensão que adiciona a aba **AiSys Assistant** nos Work Items (iframe React)
- Scripts que criam os campos customizados e montam a página **AiSys_2** nativa no layout

## Requisitos
- Node.js (LTS)
- Acesso administrador na organização Azure DevOps (para criar campos)
- PAT (Personal Access Token) com permissões `Work Items (read & write)` e `Process (manage)` se necessário
- tfx-cli (global) para empacotar e publicar (opcional): `npm i -g tfx-cli`

## Instalação / Teste local
1. `npm install`
2. Desenvolver: `npm run dev` (abre o Vite dev server)
3. Build: `npm run build` (gera `dist/`)
4. Empacotar: `tfx extension create --manifest-globs vss-extension.json`
5. Publicar: `tfx extension publish --publisher YOUR_PUBLISHER_ID --manifest-globs vss-extension.json`

## Criar campos e configurar layouts no Azure DevOps (executar localmente uma vez)
1. Configure variáveis de ambiente:
   - `export ORG_URL=https://dev.azure.com/yourOrg`
   - `export AZURE_PAT=<your_pat>`
   - `export PROCESS_NAME="Nome do processo herdado"` (ex.: `Agile - AiSys`)
2. Rode: `npm run create-fields`
3. Em seguida rode: `npm run configure-layouts`
   - O primeiro script cria/valida os campos customizados reutilizáveis.
   - O segundo script cria a página `AiSys_2`, grupos e adiciona os campos nos layouts dos Work Item Types (Epic, Feature, User Story, Task e Test Case).

## Instalar a extensão (organização de teste)
- No portal do Marketplace (Manage) faça upload do `.vsix` gerado e instale na organização de teste.
- Abra um Work Item e verifique a aba `AiSys_2`.
