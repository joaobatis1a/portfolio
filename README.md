# Portfólio de João Batista Neto

**Site pessoal de uma página, com projetos apresentados como canais de TV** · React · TypeScript · Vite

[![Site no ar](https://img.shields.io/badge/site-online-FBBF24?style=flat-square)](https://joao-batista-portfolio.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-3675B8?style=flat-square)](LICENSE)

Site pessoal em uma única página, com navegação por rolagem entre as seções. Ele serve para quem quer conhecer meus projetos, minha formação e entrar em contato comigo. O visual segue uma identidade de console, e cada projeto ganha o próprio canal, com cor e fonte próprias.

🔗 **Site no ar:** [joao-batista-portfolio.vercel.app](https://joao-batista-portfolio.vercel.app)

![Hero do portfólio, com o nome João Batista Neto e os links de contato](docs/img/preview.png)

## Sobre

- Sete seções: Sobre, Habilidades, Projetos, Frontista, Trajetória, Experiência e Contato.
- Treze projetos, cada um em um canal de TV. Ao trocar de canal, a tela mostra a animação do projeto ou o trailer, quando existe.
- Cada canal tem a stack, o papel no projeto e os links para a demo e o código.
- Textos em português e inglês, com troca no cabeçalho.
- A seção Trajetória é uma linha do tempo que anda para o lado conforme a página desce. Os certificados abrem em tela cheia.
- A seção Experiência mostra meu trabalho no Grupo ACLF em uma maquete interativa.
- A seção Frontista apresenta minha marca de conteúdo, com fonte e identidade próprias.
- Um botão de voltar ao topo leva a página para cima com um efeito de estrelas.

## Detalhes específicos

### Navegação entre projetos

![Seção Projetos, com o canal do LimpAttack aberto e a parede de canais ao lado](docs/img/projetos.png)

- No computador, use as setas ou os botões de canal. Com o teclado, as setas esquerda e direita também trocam de canal.
- No celular, deslize o dedo sobre a tela do canal.
- Os canais aparecem na parede ao lado. Clique em um para abri-lo.

### Trailer

- Seis projetos têm trailer: LimpAttack, Benevo, PONTE, Praxis, Kairos e Confluência.
- A tela do trailer usa a proporção 16:9 do vídeo, para o vídeo ocupar a tela inteira.

### Trajetória

![Ano de 2026 na seção Trajetória, com um certificado e os projetos do período](docs/img/trajetoria.png)

- A rolagem para baixo vira movimento para o lado, e o fundo de estrelas acompanha.
- Os anos vão de 2022 a 2026, com os cursos, os projetos premiados e o período da faculdade em que cada um foi feito.

### Movimento

- As animações dos projetos são desenhadas em Canvas, e a maquete da Experiência é um SVG.
- Quem prefere menos movimento no aparelho vê a Trajetória, a Experiência e a seção Frontista sem as animações contínuas.

## Stack

- **[React](https://react.dev)** 19: interface em componentes, com um arquivo por seção.
- **[TypeScript](https://www.typescriptlang.org)**: tipagem do projeto inteiro.
- **[Vite](https://vite.dev)**: servidor de desenvolvimento e build.
- **[Tailwind CSS](https://tailwindcss.com)** 4: estilo, pelo plugin do Vite.
- **[react-scroll](https://github.com/fisshy/react-scroll)**: rolagem suave entre as seções.

Sem backend e sem banco de dados: o conteúdo fica em arquivos TypeScript dentro de `src/data`.

## Requisitos

- Node.js 24 (testado com 24.16.0)
- npm 11 (testado com 11.13.0)

## Como rodar localmente

```bash
git clone https://github.com/joaobatis1a/portfolio.git
cd portfolio
npm install
npm run dev
```

Abra o endereço que o Vite mostrar no terminal (por padrão, http://localhost:5173).

## Build / deploy

```bash
npm run build
npm run preview
```

O build roda `tsc -b` e depois `vite build`. O resultado vai para `dist/`, que não deve ir para o Git (a pasta já está no `.gitignore`). O `npm run preview` sobe esse build em http://localhost:4173.

## Estrutura

```
portfolio/
├── docs/img/        # capturas de tela usadas neste README
├── public/          # logos, certificados, fotos, fonte e os trailers
├── src/
│   ├── components/  # uma seção por arquivo (Hero, About, Projects, Training...)
│   ├── data/        # projetos e conteúdo da seção Frontista
│   └── i18n/        # textos em português e inglês
├── index.html       # título, fontes e metatags
└── vite.config.ts   # plugins de React e Tailwind
```

## Status do desenvolvimento

- ✅ Seções, troca de idioma e canais dos treze projetos
- ✅ Trailers de seis projetos
- ✅ Trajetória com rolagem lateral e Experiência com maquete
- 🚧 Trailers dos demais projetos

## Créditos

- **Fontes:** Google Fonts (Bebas Neue, Poppins, Pixelify Sans, Silkscreen, Jersey 10, Cormorant Garamond, Big Shoulders, entre outras).

## Autor

**João Batista Neto**
Desenvolvedor Front-End

- GitHub: [@joaobatis1a](https://github.com/joaobatis1a)
- LinkedIn: [joao-batista-silva-neto](https://linkedin.com/in/joao-batista-silva-neto)
- E-mail: [profissionalba1is1a@gmail.com](mailto:profissionalba1is1a@gmail.com)

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).
