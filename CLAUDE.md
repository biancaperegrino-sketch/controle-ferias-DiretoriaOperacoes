# CLAUDE.md

Sistema de controle de saldo de férias (Diretoria de Operações, FGV). Originalmente gerado no Google AI Studio; mantido agora com Claude Code.

## Stack e estrutura
- React 19 + TypeScript + Vite (SPA, rotas com `HashRouter` — URLs `/#/...`).
- Tailwind via CDN (`index.html`), sem build de CSS.
- Firebase: Auth + Firestore. Configuração em `firebase-applet-config.json`, inicialização em `src/lib/firebase.ts`.
- `App.tsx` concentra estado global e assinaturas do Firestore; telas em `pages/`, componentes em `components/`, cálculos de datas/dias úteis em `utils/dateUtils.ts`.
- Anexos grandes são gravados em partes (subcoleção `records/{id}/chunks`) — ver `utils/attachmentStorage.ts`.
- Deploy: Vercel, automático a partir da branch `main`.

## Comandos
- `npm run dev` — dev server na porta 3000
- `npm run build` — build de produção
- `npm run lint` — checagem de tipos

## Cuidados
- O ambiente local aponta para o Firestore de **produção**. Não criar/apagar dados de teste sem avisar.
- Mudanças em `firestore.rules` precisam ser publicadas manualmente no Firebase.
- Interface e textos em português do Brasil.
