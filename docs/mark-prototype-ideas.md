# Dicefall — ideias do protótipo do Mark

Documento criado em 2026-12-31 a pedido do Thiago, depois de comparar este
projeto com um protótipo independente feito no mesmo dia (web + APK,
preto e branco, Tetris com blocos de dominó 0–6, elos para pontuar,
metas por rodada, lojinha de relíquias e chefões).

## O que este projeto já faz melhor (manter)

- **Estrutura de run em 3 embaralhamentos** (metas 100/300/700, peças
  limitadas 30/25/20): é o "ante" do Balatro traduzido para Tetris.
- **Chips × Mult explícito**, com texto flutuante mostrando a conta.
- **Coleção de melhorias desbloqueáveis** por estatísticas persistentes
  (tiers common/uncommon/rare/legendary): evolução bem aos poucos,
  entre runs e dentro da run.
- **Fonte Dicier** para os dominós, splash da Govea Games, menu com arte
  animada, pad de controles arrastável, pt-BR/en.
- **Capacitor** de verdade, com ícones e splash de Android.

## Ideias do protótipo para experimentar nesta branch

1. **Modo sem queda automática** (posicionamento calmo, estilo Balatro):
   a peça só desce quando o jogador manda. Pode ser um modo separado ou
   uma melhoria ("Gravidade Zero" de verdade). Decisão de design central.
2. **Linha completa sem elo não limpa**: hoje a linha limpa mesmo sem
   nenhum par igual adjacente, só não pontua. No protótipo ela fica
   travada (listrada) pesando no tabuleiro, o que torna cada elo uma
   decisão. Testar como regra ou como chefão.
3. **Lojinha com moedas** entre embaralhamentos, além da escolha de
   1 melhoria grátis: moedas por peças restantes e por excesso de meta,
   reroll pago, relíquias caras.
4. **Chefões com regra nova** a cada N embaralhamentos (meta maior, sem
   zeros, menos peças, elos só verticais etc.).
5. **Feedback de jogada**: fantasma de pouso, aviso antes de fechar uma
   linha sem elo, som e vibração nos elos.
6. **Valores 0–6** em vez de 1–6: o zero vira peça "morta" interessante
   para elos 0–0 e para melhorias próprias.

## Correções e lacunas encontradas lendo o código

- Várias melhorias estão catalogadas mas **não ligadas na pontuação**:
  Cascata, Dominó Perfeito, Espelho, Olhos de Cobra, Linha Dourada,
  Exponencial, Momento, Bola de Neve, Calor, Curinga, Dado Viciado,
  Detonador e Transmutador (efeitos definidos, sem consumo no jogo).
  "Corrida" (speed_run) é um no-op assumido.
- Em `clearRows`, `totalPairs` usa `checkedKeys`, que só conta pares
  **6–6**; o bônus "Par Premiado" (`pairBonusChips`) deveria usar o
  total de pares iguais, não só os de 6.
- Estatísticas podem contar `totalScore` duas vezes (em
  `checkShuffleEnd` e em `endRun`).
- O Hold **regenera os valores** da peça guardada em vez de guardar a
  peça como ela está; o jogador perde a informação que viu.
- Toque fora do tabuleiro dispara **hard drop**: fácil de acionar sem
  querer no celular. Considerar remover ou exigir toque duplo.
- Visual: há dourado (`#ccaa22`), cinzas e emojis coloridos nos ícones
  das melhorias. Se a regra for "só preto e branco", trocar por glifos
  Dicier/monocromáticos.
- `maxComboInLine` mede linhas limpas de uma vez, mas o desbloqueio da
  Linha Dourada fala em "8+ matches em 1 linha": alinhar métrica e texto.

## Plano sugerido para esta branch

1. ~~Ligar as melhorias já catalogadas na pontuação (começar por Cascata,
   Dominó Perfeito e Curinga) e corrigir `totalPairs`.~~ Feito em
   2026-12-31 (commit `1b982b1`): Cascata com gravidade por coluna e
   +0.5 Mult por cadeia, Dominó Perfeito +15 Chips por dominó de metades
   iguais na linha, Curinga como bloco ★ que combina com qualquer valor
   e pontua o valor combinado, e `totalPairs` contando todos os pares.
2. ~~Adicionar fantasma de pouso + aviso de linha sem elo.~~ Feito:
   fantasma tracejado na posição de pouso; se o pouso fecha linha(s)
   sem nenhum elo, as linhas ganham hachura e um selo "SEM ELO!".
3. ~~Experimentar o modo calmo atrás de uma flag/melhoria.~~ Feito:
   botão MODO CALMO no menu, persistido em `localStorage`
   (`dicefallCalm`); ligado, não há queda automática.
4. ~~Testar a regra da linha travada como chefão do embaralhamento
   final.~~ Feito: no embaralhamento final, linha completa sem elo
   não limpa (elo vertical com linha cheia vizinha destrava as duas),
   com aviso na tela de introdução.
5. ~~Lojinha com moedas usando o excesso de meta como moeda.~~ Feito:
   ao passar de embaralhamento, +3 moedas e +1 a cada 25 pts acima da
   meta; depois da melhoria grátis, loja com 3 ofertas (preços por
   tier 3/5/8/12), reroll por 1 moeda e compra múltipla com saldo.

Itens 2–5 implementados em um único commit em 2026-12-31, a pedido do
Thiago ("faça tudo e só comitê depois de pronto").

Nada aqui muda a `main`: é uma branch de experimento para o Thiago
avaliar ideia por ideia.

## QA e balanceamento (2026-12-31)

A pedido do Thiago, antes de fechar os itens 2–5 o jogo foi testado
como QA com harness em Node (stubs de DOM/canvas/localStorage, RNG com
seed fixa), exercitando: iniciar run, mover/girar/soltar, fantasma e
aviso SEM ELO, linha com elo pontuando, linha sem elo nos
embaralhamentos normais, chefão com linha travada e destravamento por
elo vertical, modo calmo sem queda automática, loja completa (ganho de
moedas, compra, reroll, saldo insuficiente, continuar), Curinga,
Dominó Perfeito (+15 Chips conferido numericamente), Cascata em
cadeia, troca de idioma pt-BR/en e fim de run por meta e por topo.
Resultado: **14/14 testes passando**. As 3 falhas iniciais eram do
harness (canvas/listeners não inicializados), não do jogo.

Balanceamento por simulação com jogador automático guloso
(posicionamento por heurística de elos, buracos, altura e relevo;
escolhe melhoria grátis e compra o item mais barato da loja):

| | Antes | Depois |
|---|---|---|
| Metas | 100 / 300 / 700 | **85 / 170 / 380** |
| Peças | 30 / 25 / 20 | **30 / 28 / 26** |
| Vitória emb. 1/2/final | 57% / 1% / 0% (200 runs) | **71% / 53% / 38%** (1000 runs) |
| Pontuação média | 104 / 145 / 205 | 102 / 181 / 341 |
| Run vencida | 0% | **14%** |

Ou seja: as metas antigas de 300/700 eram inalcançáveis mesmo para o
robô sem pressão de tempo. Economia da loja ajustada junto: ganho de
moedas de 3 + 1/25 de excesso para **4 + 1/20**, preços por tier de
3/5/8/12 para **3/4/7/10** (média de 6,3 moedas ganhas e 3,4 gastas
por run na simulação). O robô joga sem pressão de queda, então um
humano no modo normal deve ficar abaixo dessas taxas; no modo calmo,
perto delas.

## Correções v1.2 — bugs do teste no Galaxy (2026-12-31)

Relato do Thiago no APK v1.1: menu nunca some, jogo não responsivo à
orientação vertical/horizontal, slide do dedo parou de funcionar e o
dado de peças do HUD sobreposto.

- **Menu nunca some**: a media query mobile tinha
  `#menu-screen { display: flex !important }`, que vencia o
  `.screen { display: none }` mesmo sem `.active`. Corrigido para
  `#menu-screen.active` e adicionada trava
  `.screen:not(.active) { display: none !important }`.
- **Orientação**: removido o orientation-blocker (HTML e CSS) que
  travava a paisagem. Layout novo: retrato com HUD compacto em 4
  colunas, faixa de próxima/melhorias/sair e tabuleiro flexível;
  paisagem com HUD nas laterais, tabuleiro pela altura e pad compacto
  no canto, sem rolagem nem corte nas duas orientações.
- **Slide do dedo**: gestos restaurados no canvas com Pointer Events e
  `touch-action: none` — arrastar na horizontal move célula a célula,
  arrastar para baixo desce, flick rápido para baixo faz hard drop e
  toque curto gira. Removido o "toque fora do tabuleiro = hard drop",
  que roubava o gesto.
- **HUD sobreposto**: o botão SAIR era absoluto no topo e caía sobre
  os painéis de dados, e a faixa de próxima/melhorias ficava escondida
  atrás do pad flutuante em retrato. Agora cada painel tem faixa
  própria, o pad tem posição padrão sem sobrepor o HUD e a posição
  salva do pad é clampada na viewport ao girar a tela.

QA refeito: suíte de harness 14/14 e, em navegador headless com
emulação de celular (412×915, 915×412 e 360×740), 18/18 checagens com
prints das etapas (menu, intro, jogo em retrato, giro para paisagem no
meio da partida e volta, aviso SEM ELO, loja e chefão), incluindo
slide nas duas orientações e ausência de sobreposição do HUD.
## Pausa in game anti-trapaça e animação de fusão do menu (v1.3)

Pedido do Thiago depois de testar a v1.2: faltava menu de pausa, e na
pausa a tela deve ficar escondida para o jogador não pausar para pensar.
Também a animação inicial era conflitante (peça de Tetris caindo atrás
de um dominó) e deveria virar uma fusão roguelike + dominó + Tetris.

- **Botão PAUSAR** (❚❚) durante a partida, no lugar do antigo SAIR
  (voltar ao menu agora fica dentro da pausa); Esc/P também pausa/retoma
  — antes o P pausava mas o guard do teclado impedia retomar.
- **Overlay 100% opaco** preto em tela cheia, sem fade/blur: tabuleiro,
  peça atual, próxima peça, HUD, melhorias e pad ficam escondidos.
  Título PAUSADO + Continuar / Reiniciar run / Voltar ao menu (pt-BR/en).
  Defesa extra: o canvas é apagado enquanto pausado.
- **Congelamento real**: queda automática, animação de limpeza,
  partículas, gestos de slide, pad e teclas não avançam a partida;
  continuar retoma exatamente do mesmo estado, sem salto de tempo.
- **Pausa automática** por `visibilitychange`/`pagehide` durante a
  partida (app em segundo plano/tela apagada); fora da partida
  (menu/loja/intro) não pausa. Ao voltar, continua pausado até o
  jogador retomar manualmente.
- **Animação de fusão do menu** (CSS puro, só preto e branco): dois
  dominós 5|3 se aproximam e se fundem num tetrominó O, os números
  iguais se ligam com elos (a mecânica central) com pulso de brilho, e
  a peça evolui — ★, contorno duplo tracejado, moeda e ×2 ao redor —
  antes de reiniciar o loop de 6s. Legível em retrato e paisagem
  (painel compacto visível também em paisagem), sem sobrepor título ou
  botões, e respeita `prefers-reduced-motion` mostrando a peça fundida
  e evoluída parada.

QA: harness 14/14 e navegador headless com emulação de celular 20/20
(overlay cobrindo a tela toda com opacidade 1 e fundo preto, peça
congelada com gestos/pad/teclas tentando mover, giro pausado, Esc/P,
pausa automática simulada, reiniciar/menu pela pausa, slide sem pausa,
frames da fusão em retrato/paisagem), com prints e GIF do loop em
`qa-v1.3/`.

## Pad de controles cobrindo a tela (v1.4)

Bug relatado pelo Thiago no Galaxy com a v1.3: "Não consigo mais jogar.
A tela de controles usam a tela toda e não enxergo as peças". Nos prints
emulados o pad aparecia compacto porque o QA partia de localStorage
limpo; no aparelho havia posição salva de versões anteriores.

- **Causa raiz**: versões antigas salvavam `padPosition {x,y}` ao
  arrastar o pad e reaplicavam `top/left` inline. As regras responsivas
  da v1.2 forçam `bottom/left/transform` com `!important`, mas não o
  `top` — `top` inline + `bottom` forçado estica um elemento `fixed`
  de cima a baixo. Reproduzido com localStorage sujo
  (`padPosition {x:36,y:140}`, 412×915): pad com 769px de altura
  cobrindo o tabuleiro inteiro.
- **Migração**: a posição antiga é descartada na inicialização e o
  estilo inline é limpo. A posição nova é versionada
  (`dicefallPadPosV2`, só a fração horizontal 0–1, validada; lixo
  volta ao padrão).
- **Trava dura no CSS**: `top: auto`, `height: auto` e
  `max-height: 38dvh` no pad; ancorado na faixa inferior reservada em
  retrato (330px) e na coluna direita em paisagem (144px). O arrasto
  agora só anda na horizontal dentro da faixa inferior (Pointer
  Events, clamp rígido); em paisagem o pad fica ancorado. É
  geometricamente impossível intersectar o tabuleiro.
- **Recolher/mostrar**: botão RECOLHER no pad e MOSTRAR CONTROLES na
  faixa reservada, preferência persistida (`dicefallPadCollapsed`);
  recolhido, o tabuleiro cresce ocupando a faixa. Padrão: visível e
  compacto (o slide do dedo continua controlando a peça).
- **Paisagem baixa** (740×360): próxima/melhorias encolhem e o botão
  PAUSAR continua acessível na coluna direita.

QA: harness 14/14 e navegador headless emulado 12/12 com localStorage
sujo e posição inválida/gigante, viewports 412×915 (DPR 3), 915×412,
360×740 (DPR 2) e 740×360, checagem geométrica de não-interseção
pad×tabuleiro em todas, arrasto clampado, recolher/mostrar com
persistência após reload, slide e pausa opaca sem regressão. Prints
antes/depois em `qa-v1.4/`.

## v1.5 — trava de eixo, vida extra rewarded e preparação Play Store

### Trava de eixo do gesto (axis lock)
Pedido do Thiago: no slide para baixo, uma deriva lateral leve mudava a
coluna e causava erros. Agora o gesto decide a direção dominante com
histerese: só trava após 14px e com o eixo dominante ≥1,7× o outro;
diagonal ambígua não move nada até a intenção ficar clara. Travado
VERTICAL, a coluna fica congelada até soltar o dedo (nem o flick de
hard drop muda de coluna). Travado HORIZONTAL, não há soft drop
acidental. Depois de travado, não destrava no mesmo gesto — só soltando
e tocando de novo. Toque curto continua girando e o slide horizontal
segue célula a célula.

QA: harness 14/14; gestos simulados em Chromium emulado 7/7 (deriva
leve e forte no slide vertical, flick diagonal na coluna original,
slide horizontal com deriva vertical sem descer, diagonal ambígua
parada até dominar, gesto novo volta a mover lateral, toque gira).

### Vida extra: anúncio rewarded opt-in (AdMob)
Monetização definida pelo Thiago: só anúncio premiado opcional, sem
banner/intersticial — o jogo o mais livre de ads possível. Ao falhar a
meta de um embaralhamento, oferece "assistir anúncio: +5 peças" uma vez
por run, mantendo pontos, tabuleiro e melhorias; recompensa só no
callback de anúncio completo (fechar antes não concede). Sem rede ou sem
anúncio carregado, o botão fica desabilitado e a run encerra normalmente;
offline o jogo continua jogável. Ponte JS↔nativo `window.DicefallAds`
no wrapper Android, consentimento UMP a cada abertura e opções de
privacidade na tela de Política de Privacidade do app. Build atual usa
os IDs de TESTE oficiais do Google; os reais entram em `AdsConfig.java`
+ meta-data do manifest quando o app/bloco forem criados no AdMob.

QA do fluxo (ponte mockada em emulação): 4/4 — oferta sem encerrar a
run, fechar sem recompensa não concede, assistir completo concede +5 e
continua mantendo pontos, segunda falha na mesma run não reoferece.
Validação com anúncio de teste no aparelho fica para o Thiago.

### Preparação Play Store
AAB de release assinado com o keystore existente (chave de upload),
targetSdk 36 (exigência atual para novos apps), versionCode 6/1.5,
validado com bundletool. Assets da ficha (ícone 512, feature graphic
1024×500, 5 screenshots 1080×1920/1920×1080), textos pt-BR/en, política
de privacidade (Govea Games, thiago.govea@gmail.com, cobrindo o SDK do
AdMob), respostas de formulários (Data safety com a divulgação oficial
do SDK, classificação, público-alvo, "contém anúncios" = rewarded
opcional) e checklist completo (AdMob, app-ads.txt, consentimento,
teste fechado 12/14 se aplicável à conta) no pacote
`dicefall-play-store.zip`. Jogo gratuito durante os testes.

## v1.6 — correção do crash de abertura (2026-12-31)

Thiago instalou a v1.5 no Galaxy e o app parou de abrir. Causa raiz:
o merge manual de AARs do wrapper incluiu só parte das dependências
transitivas do Google Mobile Ads SDK — faltavam classes no dex
(androidx.collection sem nenhuma classe, work-runtime, measurement,
fragment, lifecycle, interpolator, versionedparcelable, guava, hsdp
etc.), então inicializar UMP/MobileAds na abertura derrubava o app.
O QA anterior (harness/emulado com ponte mockada) nunca rodou o APK
real, por isso não pegou.

Correção no wrapper Android (fora deste repo, em
`~/workspace/dicefall-android/`): fechamento transitivo completo das
dependências resolvido dos POMs oficiais (play-services-ads 25.6.0 +
user-messaging-platform 4.0.0), manifest gerado mesclando base +
manifests de todos os AARs, e verificação automática no build
(nenhum jar sem classes; nenhuma classe referenciada faltando no
dex). Endurecimento: o jogo carrega primeiro, ads/UMP só inicializam
depois da página carregada e toda entrada do SDK é protegida por
try/catch — falha de ads vira só "vida extra indisponível", nunca
crash. APK/AAB v1.6 (versionCode 7, mesmo pacote/keystore, instala
por cima) e pacote Play Store atualizados. QA: harness 14/14,
gestos/oferta/vida extra/paisagem 7/7 em Chromium emulado com ponte
mockada, prints em `qa-v1.6/`. Sem emulador Android neste ambiente
(sem KVM; loopback Java bloqueado no sandbox, o que também impede o
daemon do Gradle) — validação final é instalar a v1.6 no Galaxy.

## Modo guiado (sugestão dos testers) — v1.8

Dentro de "Como jogar", botão **▶ PARTIDA GUIADA**: partida simulada
determinística de 16 passos (peças fixas, sem aleatoriedade, peça não
cai sozinha) usando o motor/tabuleiro/HUD reais. O jogador executa as
jogadas indicadas: objetivo/meta 85, anatomia da peça (dois dominós),
mover/deslizar até alvo tracejado pulsante com seta, girar com toque,
fantasma de pouso + próxima peça, elo (6 6 5 5 4 4 3 3 + 6|6 = linha
completa), pontuação animada `48 CHIPS × 1.0 MULT = +48`, SEM ELO
(linha limpa valendo 0; no chefão fica travada), segundo elo batendo
96/85, contador de peças, pausa opaca, fim do embaralhamento
(+4 moedas simuladas e escolha de melhoria), lojinha simulada, vida
extra opcional só mencionada (sem anúncio real) e tela final com
"Jogar de verdade" / "Repetir o guia". Jogada errada é bloqueada com
dica gentil; Voltar/Pular/Sair sempre disponíveis; sair no meio volta
ao menu sem tocar run, estatísticas, moedas, upgrades ou progresso
salvo. pt-BR/en, preto e branco, sem estrela nova, respeita
prefers-reduced-motion, responsivo retrato/paisagem com giro no meio
sem perder o passo. QA: harness 14/14; Chromium emulado com toque
35/35 (guia completo, jogada errada, voltar/pular/sair/repetir, giro
retrato→paisagem→retrato, 360×740, 740×360, stats intactas, partida
normal, inglês, sem erros JS), prints + GIF em `qa-guia/`. APK v1.8
(versionCode 9, IDs reais do AdMob, ícone escolhido) gerado para teste
no Galaxy; nada enviado ao Play Console (v1.7 em revisão).

## Guia em modal + grade alinhada — v1.9

Feedback do aparelho: a barra do guia em fluxo encolhia o tabuleiro
(412×915: 288×575 normal → 195×391 no guia; 360×740: 201×401 →
89×178) e os retângulos do HUD estavam desalinhados. Correção: o
guia virou **modal sobreposto fora do fluxo** — tabuleiro com tamanho
e posição exatamente iguais aos da partida normal (diferença 0 nos
quatro viewports testados, e maior que antes: 290×579 em 412×915,
202×404 em 360×740, 198×396 em 915×412, 172×344 em 740×360).
Passos de ação usam barra fina com controles-ícone na faixa do pad
(retrato, pad compacto de 2 fileiras embaixo) ou na coluna lateral
(paisagem, lado oposto ao elemento destacado), sem cobrir tabuleiro
nem alvo; passos de leitura expandem na mesma faixa/coluna.
Grade única na tela de jogo: margem 8px, gap 8px, HUD em 4 colunas
de alturas iguais, próxima/melhorias/pausar na mesma grade, colunas
laterais de 152px em paisagem, pad alinhado à largura útil —
bordas conferidas geometricamente com diferença ≤1px. QA: harness
14/14; Chromium emulado com toque 42/42 (guia completo, jogada
errada com dica via flick, giro retrato→paisagem→retrato, 360×740,
740×360, alinhamento, canvas guia = normal, partida normal, inglês,
sem erros JS), prints + GIF em `qa-guia-v2/`. APK v1.9
(versionCode 10, IDs reais do AdMob, ícone escolhido) para teste no
Galaxy; nada enviado ao Play Console (v1.7 em revisão).

## v1.10 — tutorial: foco amarelo, modal fora da linha, pad normal
Feedback do aparelho: foco branco indistinguível, modal atrapalhando ver
a linha e pad do guia deformado (◀/▶ em fileiras diferentes). Agora o
foco/alerta é amarelo #FFD40F (tom da pele do avatar do Mark, única cor
além de preto/branco), cintilando de 0 a 100% em ciclo de 1,2s
(reduced-motion: estático), aplicado ao elemento explicado, peça, alvo,
fantasma do passo 5, botão a tocar, fórmula e aviso SEM ELO (jogo todo).
Passos de ação sobre o tabuleiro mostram a instrução no topo, sobre o
HUD, com o pad normal idêntico ao da partida (◀ DROP ▶ na mesma
fileira); leitura/pausa mantêm o modal embaixo. Auditoria passo a passo
com geometria (modal × tabuleiro/alvo/linha/foco = zero) em
qa-guia-v3/AUDITORIA.md. QA: harness 14/14, emulado 60/60.
Auditoria de gameplay na mesma rodada: 6 runs jogadas pela interface
(3 normal, 3 calmo) + simulação de 2000 runs. Emb.1 acolhedor, emb.2 é
a parede (0/3 no normal, 51,6% no robô) e Mult empilhado explode
barato demais (738/612/931). Ajustes: emb.2 com 29 peças, Dobrador
uncommon (4 moedas), Triplicador rare (7 moedas); pós-ajuste a
simulação dá 71,8%/54,7%/34,0% e 13,4% de runs completas.
Rechecagem após teste no aparelho ("passo 3: não consigo ver o alvo
amarelo"): o alvo era tracejado fino com alfa indo a 0 no vale da
cintilação e sumia. Agora todo alvo/fantasma tem forma com piso de
visibilidade — preenchimento translúcido (alfa ≥0,30), contorno grosso
contínuo (≥0,85), seta sólida maior (≥0,90); a cintilação 0–100% vive
no brilho externo, e o foco DOM tem outline mínimo 0,55. Prova no
vale (pulse=0 congelado): prints vale-*.png, pixels amarelos no alvo
100% nos passos 3/6/8/10 e paisagem, 61,7% no 4, 93,3% no fantasma.
Rechecagem criteriosa dos 16 passos corrigiu ainda: preenchimento não
lava os números da peça (passo 4), destaque do pad segue a jogada
(seta até alinhar, DROP só sobre o alvo) e texto do fantasma. QA:
harness 14/14, emulado 60/60, vale 8/8.

## Tutorial: zonas reservadas (v1.10, pós-print do Galaxy)

Print real de Thiago (passo 10) mostrou o tabuleiro atrás do pad e o
modal sobre o HUD. O guia deixou de ser modal flutuante: faixa de
instrução em fluxo no topo (retrato) ou coluna lateral (paisagem),
HUD compacto, tabuleiro dimensionado pela zona via container queries
(10×20 sempre visível) e pad em faixa reservada de 168px. Partida
normal corrigida junto. QA qa-guia-v4 66/66 na proporção real dele
(412×893) com prova de interseção zero entre zonas.

## HUD e vida extra (v1.10, pós-teste no Galaxy)

Dois reportes de Thiago no aparelho: (1) contador de peças não cabia
no campo em retrato — "30 / 30" cabia raspando na emulação e cortava
com fonte fallback mais larga; virou "30/30", colunas do HUD
ponderadas pelo conteúdo (pontos/peças mais largas), valor sem quebra
nem letter-spacing, rótulo MULT curto, % da meta com teto 999 e mult
≥100 sem decimal. Auditado com valores extremos (012345, meta 380,
30/40, 30.0x) em 412×893, 360×740 e paisagem. (2) Anúncio da vida
extra não acionava — a ponte fazia preload único sem retry: se a
primeira carga falhasse (sem fill em unidade nova/veiculação
limitada/rede), o botão ficava desabilitado para sempre e sem
explicação. Agora retry com backoff 5→15→30→60s, preload forçado ao
abrir a oferta e ao voltar ao app, botão nunca morto (vira "tentar
carregar"), linha de diagnóstico com motivo e código do SDK
(2 rede, 3 sem fill...) e status sondável pelo JS. Total de peças
passa a incluir o +5 da vida extra (ex.: 4/35 após spawn). QA
qa-hud-ads 11/11 com bridge mockado (oferta→retry→pronto→reward→+5).

## Botão voltar do Android (v1.11)

Reporte de Thiago: voltar fechava o jogo em vez de pausar. Causa: com
targetSdk 36 o predictive back é obrigatório e o sistema não chama mais
`onBackPressed()`; sem `OnBackInvokedCallback` registrado, o voltar
encerrava a activity. Correção: wrapper registra o callback (API 33+,
`onBackPressed` fica de fallback < 33) e quem decide é
`handleAndroidBack()` no JS — partida: pausa opaca / pausa aberta:
retoma; guia: retoma ou sai pro menu; modal aberto: fecha o modal;
coleção/fim de run: menu; oferta de vida extra na tela e telas de
escolha/loja/intro/resultado: fica (não perde progresso nem a oferta);
menu principal: fecha o app. Nunca fecha no meio de uma run.
