# FIAP Project Mobile Example - Versão Corrigida

**RM:** 554592  
**Email FIAP:** rm554592@fiap.com.br

## Resumo

Esta versão corrige a estrutura do app e implementa as melhorias solicitadas a partir do código da aula 4. O projeto foi ajustado para rodar no navegador com Expo Web e também em celular pelo Expo Go.

## Melhorias implementadas

- Formatação do campo de preço no padrão brasileiro, exibindo valores como `R$ 12,50`.
- Ajuste das telas com `KeyboardAvoidingView` e `ScrollView`, evitando que o teclado atrapalhe o uso em telas pequenas.
- Preservação dos dados do produto ao abrir o leitor de código de barras e voltar para a tela principal.
- Correção da rolagem em telas pequenas, incluindo a lista de produtos sem conflito com a rolagem principal.
- Substituição de `window.confirm` por uma solução compatível com navegador e celular.
- Tema visual atualizado em azul claro e rosa.
- Modo local de funcionamento caso o Firebase ainda não esteja configurado, permitindo testar o app sem quebrar.

## Como rodar

Instale as dependências:

```bash
npm install
```

Rode no navegador:

```bash
npm run web
```

Rode no celular:

```bash
npm start
```

Depois, escaneie o QR Code com o Expo Go.

## Observação sobre Firebase

O arquivo `src/firebase/config.js` está preparado para receber as credenciais reais do Firebase. Enquanto essas credenciais estiverem vazias, o app usa um modo local simples para permitir os testes de cadastro, login e produtos.
