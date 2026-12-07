<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=F59E0B&height=140&section=header&text=StockFlow&fontSize=50&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Projeto%20Conclu%C3%ADdo%20%E2%9C%85&descAlignY=60&descSize=20&descColor=ffffff" width="100%"/>

<br/>

![Status](https://img.shields.io/badge/status-conclu%C3%ADdo-brightgreen?style=for-the-badge)
![Plataforma](https://img.shields.io/badge/plataforma-Android%20%7C%20iOS-blue?style=for-the-badge&logo=expo)
![Linguagem](https://img.shields.io/badge/linguagem-TypeScript-3178C6?style=for-the-badge&logo=typescript)

</div>

---

# 📦 StockFlow

> Aplicativo mobile de **gestão de estoque** com Curva ABC, acompanhamento de produtos, alertas de estoque e sugestões de reposição.

<br/>

## ✨ Funcionalidades

- 📊 Dashboard com indicadores e resumo do estoque
- 🧮 Classificação de produtos pela Curva ABC
- 📦 Consulta e acompanhamento do estoque
- 🔔 Identificação de níveis críticos e de atenção
- 🛒 Lista de reposição com quantidades sugeridas
- ⚙️ Configuração de parâmetros de estoque e reposição
- 🔐 Telas de login e cadastro
- 💾 Persistência local de dados com SQLite

<br/>

## 🛠️ Tecnologias

- ⚛️ React Native
- 🧭 Expo Router
- 🟦 TypeScript
- 🗃️ Expo SQLite
- 🎨 Lucide React Native

<br/>

## 🚀 Como rodar

```bash
npm install
npx expo start
```

Abra o projeto no Expo Go ou em um emulador Android/iOS.

<br/>

## 📁 Estrutura

```
app/
├── (tabs)/
│   ├── index.tsx       # Dashboard
│   ├── estoque.tsx     # Consulta de estoque
│   ├── abc.tsx         # Classificação Curva ABC
│   ├── reposicao.tsx   # Lista de reposição
│   └── _layout.tsx     # Navegação por abas
├── login.tsx           # Tela de login
├── cadastro.tsx        # Tela de cadastro
├── config.tsx          # Configurações
└── _layout.tsx         # Layout principal e navegação

src/
├── components/         # Componentes reutilizáveis e elementos de UI
├── data/               # Produtos de exemplo e geração de histórico de vendas
├── rules/              # Regras da Curva ABC e de reposição
├── db.ts               # Persistência e consultas SQLite
├── state.tsx           # Estado global do aplicativo
├── theme.ts            # Tema visual
└── types.ts            # Tipos e interfaces

assets/
└── logo.png            # Identidade visual
```

---

<div align="center">
  <sub>✅ Projeto concluído</sub>
</div>

