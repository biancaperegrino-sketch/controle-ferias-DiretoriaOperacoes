# Controle de Saldo de Férias — Diretoria de Operações (FGV)

Sistema de controle de saldo de dias úteis de férias dos colaboradores da Diretoria de Operações.

- **Produção:** https://controle-ferias-diretoria-operacoes.vercel.app
- **Stack:** React 19 + TypeScript + Vite, Tailwind (CDN), Firebase (Auth + Firestore), hospedagem na Vercel.

## Rodar localmente

Pré-requisito: Node.js 20 ou superior.

```powershell
npm install
npm run dev
```

Abra http://localhost:3000.

> Atenção: o ambiente local usa o **mesmo banco Firestore de produção** (configurado em `firebase-applet-config.json`). Alterações feitas localmente afetam os dados reais.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (porta 3000) |
| `npm run build` | Gera a versão de produção em `dist/` |
| `npm run preview` | Serve o `dist/` localmente |
| `npm run lint` | Verificação de tipos (TypeScript) |

## Publicação

A Vercel publica automaticamente a cada push na branch `main` do GitHub.

## Regras de segurança do Firestore

As regras ficam em `firestore.rules`. Alterar o arquivo **não** muda o Firebase sozinho: é preciso publicá-las no console do Firebase (Firestore → Regras) ou via `firebase deploy --only firestore:rules`.
