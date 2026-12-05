# Graveyard Shift (Edição PT-BR — Zumbi Noite Adentro)

Jogo de tiro e sobrevivência contra zumbis por rodadas que roda direto no navegador. Você resiste à noite em um posto e lanchonete na beira da estrada: pregue tábuas nas janelas, ganhe pontos a cada acerto e eliminação, abra novas áreas, compre armas na parede, vasculhe itens, ligue a energia e melhore seus equipamentos conforme as rodadas ficam mais difíceis. Joga com mouse e teclado no computador ou controles por toque no celular.

![Graveyard Shift](assets/keyart/og.jpg)

## URL de Deploy (GitHub Pages)
- **Versão PT-BR:** https://zonaeducacional.github.io/zumbinoiteadentro/
- **Projeto original (inglês):** https://github.com/ethanplusai/zombies

## Tech Stack
- **Three.js** (`0.187.0`) sobre **WebGL2**, com níveis gráficos adaptáveis ao dispositivo.
- **Modelos, texturas, animações e áudio sintetizado** gerados inteiramente em código ao carregar a página.
- **esbuild** (`0.28.2`) empacotando tudo em um único HTML autocontido (`dist/index.html`).
- **Vitest** (`5.1.0`) para suíte de testes unitários e de integração.

## Setup e Execução Local

Requer **Node.js 22** ou superior:

```sh
git clone https://github.com/zonaeducacional/zumbinoiteadentro.git
cd zumbinoiteadentro
npm install
npm run build        # gera dist/index.html e dist/og.jpg
```

Abra `dist/index.html` diretamente no navegador. Para desenvolvimento contínuo, use `npm run dev`.

Testes automatizados:

```sh
npm test
```

## Deploy no GitHub Pages
Este repositório já inclui o workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml), que faz o build automático com Node 22 e publica `dist/` a cada push na branch `main`.
No GitHub, basta ativar uma vez em **Settings → Pages → Source: GitHub Actions**.

## Changelog / Histórico
- **v0.2.0-ptbr:**
  - Tradução completa da interface, menus, HUD, dicas, objetivos, armas, vantagens, itens, portas e mensagens de sistema para Português (PT-BR).
  - Adequação da suíte de testes Vitest (`60` arquivos / `1.546` testes passando).
  - Configuração de meta tags Open Graph e workflow automático para GitHub Pages (`zonaeducacional/zumbinoiteadentro`).

## Créditos e Licença
- Projeto original desenvolvido por Fable 5.2, idealizado por [Ethan](https://x.com/ethanplusai) (`ethanplusai/zombies`).
- Distribuído sob a licença [MIT](LICENSE).
