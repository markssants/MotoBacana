# Moto Bacana — Landing page do rastreador

Landing page de conversão do rastreador veicular **Moto Bacana** (Grupo Bacana, Manaus/AM).
Next.js (App Router) + TypeScript + Tailwind CSS v4 + Three.js (React Three Fiber) + GSAP/ScrollTrigger + Lenis + Leaflet.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de produção
npm run typecheck
```

**Deploy na Vercel:** importe o repositório na Vercel. Não precisa de nenhuma configuração extra (veja só a seção do mapa abaixo).

---

## Onde editar cada coisa

| O que | Arquivo |
|---|---|
| **Número do WhatsApp** (`WHATSAPP_NUMBER`), mensagens, e-mail, endereço, Instagram, links dos apps | [`src/config/site.ts`](src/config/site.ts) |
| **Preços, planos, taxa de ativação, selo "Mais escolhido"** | [`src/config/plans.ts`](src/config/plans.ts) |
| **Perguntas do FAQ** (respostas com `[PREENCHER]` precisam ser escritas por você) | [`src/config/faq.ts`](src/config/faq.ts) |
| **Cores da marca** | [`src/app/globals.css`](src/app/globals.css) (bloco `@theme`) |
| **Textos, hotspots e CTAs dos 4 storytellings** (moto, carro, utilitário, pesados) | [`src/components/story/vehicles.ts`](src/components/story/vehicles.ts) |
| **Cores do carro, furgão e caminhão 3D** | `VEHICLE_COLORS` em `src/config/site.ts` |
| **Ritmo da animação (em que ponto do scroll cada coisa acontece)** | [`src/components/story/timeline.ts`](src/components/story/timeline.ts) |
| **Depoimentos** (seção oculta) | [`src/components/sections/Testimonials.tsx`](src/components/sections/Testimonials.tsx) |
| **SEO** (title, description, Open Graph, schema LocalBusiness) | `src/config/site.ts` + [`src/app/layout.tsx`](src/app/layout.tsx); imagem OG em [`src/app/opengraph-image.tsx`](src/app/opengraph-image.tsx) |

### Trocar o número do WhatsApp
Em `src/config/site.ts`:
```ts
export const WHATSAPP_NUMBER = "5592981567731"; // 55 + DDD + número, só dígitos
```
Todos os botões (header, flutuante, planos, CTAs) usam essa constante. Lá também ficam `phoneDisplay`/`phoneE164`, usados no rodapé e no SEO.

### Trocar preços
Em `src/config/plans.ts`, cada veículo tem:
```ts
bacana:     { monthly: 59, fromPrefix: true },                  // fromPrefix = mostra "a partir de"
bacanaPlus: { monthly: 74, fromPrefix: true, highlight: true }, // highlight = selo "Mais escolhido"
activation: { price: 0, free: true, originalPrice: 150 },       // ativação grátis com preço riscado
```
`monthly: null` marca o plano como indisponível (é o caso do Bacana+ para Pesados). A mensagem do WhatsApp é gerada sozinha: *"Olá! Quero contratar o Plano Bacana+ para minha moto."*

### Trocar as cores
Em `src/app/globals.css`, no bloco `@theme`:
```css
--color-accent: #ffb800;  /* destaque / CTAs */
--color-gps:    #3dff8f;  /* verde "sinal GPS" */
--color-danger: #ff2d3d;  /* vermelho do roubo */
--color-ink:    #0a0a0a;  /* fundo */
```
A cor da moto 3D fica em `MOTO_MODEL.color` (`src/config/site.ts`). O padrão é o vermelho; tem exemplos de preto, cinza e azul no comentário. As outras cores (plásticos, motor, cromados) ficam no topo de `src/components/story/MotoModel.tsx`.

### Trocar o modelo 3D da moto
1. Coloque o arquivo em `public/models/moto.glb`. Prefira um modelo leve, de até ~3 MB, comprimido com [gltf.report](https://gltf.report) ou `npx gltfjsx --transform`.
2. Em `src/config/site.ts`, ajuste `MOTO_MODEL`:
   ```ts
   useGlb: true,                     // liga o .glb
   targetLength: 2.1,                // a moto é escalada sozinha para esse comprimento
   rotation: [0, Math.PI / 2, 0],    // gire até a FRENTE apontar para +X
   trackerPosition: [-0.18, 0.62, 0] // onde o rastreador "encaixa" (embaixo do banco)
   ```
3. Se o `.glb` falhar ao carregar, a cena volta sozinha para a moto procedural.

Sem `.glb`, a cena usa uma moto **procedural no estilo street 160cc (inspirada na CG 160 Fan)**, sem logotipos, com medidas próximas das reais. Ela é montada com perfis laterais extrudados em `MotoModel.tsx` (`LowPolyMoto`).

O efeito raio-X funciona com qualquer modelo: a carenagem fica translúcida e as arestas em verde. Em meshes muito pesadas (acima de 6 mil vértices) as arestas são puladas para não travar o celular.

---

## Mapa (etapa 4 e mockup do app)

O pedido original era o **CARTO Dark Matter**, mas a CARTO **passou a exigir uma chave gratuita**: sem ela, os tiles vêm com a marca d'água "API KEY REQUIRED". Por isso:

- **Sem configurar nada:** o mapa usa o **Esri World Dark Gray**, escuro e sem cadastro.
- **Para usar o CARTO Dark Matter:** peça a chave grátis em https://carto.com/basemaps/apikey e crie na Vercel (ou em `.env.local`) a variável:
  ```
  NEXT_PUBLIC_CARTO_API_KEY=sua_chave
  ```
  > Confira no e-mail da CARTO o formato exato do parâmetro. O código usa `?api_key=`. Se o formato for outro, use a opção abaixo.
- **Qualquer outro provedor:** `NEXT_PUBLIC_MAP_TILES_URL=https://.../{z}/{x}/{y}.png`

A rota da simulação (`src/data/route.ts`) segue ruas reais, da Cachoeirinha até a Zona Centro-Sul. O endereço exibido no painel fica em `MAP_CONFIG.demoAddress`.

---

## Como o storytelling funciona

A página tem **4 histórias 3D com scroll**, uma por tipo de veículo. As quatro usam o mesmo componente:

```tsx
<VehicleStory vehicle="moto" />        // topo da página (via Hero3DScroll)
<VehicleStory vehicle="carro" />       // logo depois de "Veículos"
<VehicleStory vehicle="utilitario" />
<VehicleStory vehicle="pesados" />
```

Para tirar ou reordenar uma história, edite `src/app/page.tsx`. Se fizer isso, ajuste também o `skipTo` (o link "Pular história") em `vehicles.ts`.

- Cada `VehicleStory` cria uma seção de `600vh` com um bloco `sticky` de 100vh. O GSAP ScrollTrigger converte o scroll em um progresso `0 → 1`. Cada seção tem o próprio estado (`storyState.ts`).
- A cena 3D (`VehicleScene`) suaviza esse progresso a cada frame e lê a `timeline.ts`: câmera, raio-X, noite, fuga, volta. Isso acontece **sem re-render do React**. Os enquadramentos da moto são reaproveitados e ampliados para o tamanho de cada veículo (`scene.k` em `vehicles.ts`).
- **Modelos:**
  - `MotoModel` (estilo CG 160 Fan)
  - `VehicleModels.tsx`: `CarModel` (hatch), `VanModel` (furgão) e `TruckModel` (caminhão toco com baú)

  São todos genéricos e sem marca.
- **Roubo:** na moto, a silhueta sobe e sai pilotando. Nos outros veículos, ela entra pela porta e senta ao volante.
- **Outros componentes:** `TrackerReveal` (rastreador, LED, ondas, hotspots), `TheftScene` (silhueta, alarme, rastro de luz), `TrackingMap` (Leaflet + painel do app, com ícone e textos de cada veículo).
- **Performance:**
  - O 3D carrega só depois da primeira pintura, então o texto do hero é o LCP.
  - Cada cena só fica montada quando a seção está perto da tela, para liberar a GPU com 4 histórias na página.
  - O render pausa fora da tela.
  - Em celular ou aparelho fraco: `dpr` máx 1.5, sem sombras, sem antialias.
- **Fallbacks:** sem WebGL ou com `prefers-reduced-motion`, cada história vira `StoryFallback`: as mesmas 5 etapas com ilustrações estáticas e o mapa já no estado final.

## Antes de publicar (checklist)

- [ ] Responder os itens `[PREENCHER]` em `src/config/faq.ts`. Enquanto tiverem `[PREENCHER]`, eles ficam fora do schema FAQ do Google.
- [ ] Trocar os links das lojas (`SITE.links.android` / `ios`) pelos links reais do app. Hoje eles apontam para uma busca nas lojas.
- [ ] Confirmar a URL final em `SITE.url`, usada no canonical, no Open Graph e no sitemap.
- [ ] (Opcional) Chave da CARTO para o mapa Dark Matter.
- [ ] (Opcional) Modelo `.glb` próprio.
- [ ] (Opcional) Depoimentos **reais** em `Testimonials.tsx` + descomentar em `src/app/page.tsx`.
