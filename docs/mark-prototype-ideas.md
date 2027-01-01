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
