// DiceFall - Domino Tetris Roguelike Game Logic

// Game Constants
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30; // Grid cell size in pixels

// Audio-visual FX variables
let screenShakeTime = 0;
const SCREEN_SHAKE_DURATION = 15; // frames

// Game Variables
let canvas, ctx;
let nextCanvas, nextCtx;
let nextCanvas2, nextCtx2;
let nextCanvas3, nextCtx3;
let holdCanvas, holdCtx;

let board = [];
let isPaused = false;
let isGameOver = false;
let activeScreen = 'menu'; // 'menu', 'game', 'gameover', 'shuffleIntro', 'shuffleResult', 'upgradeSelect', 'runComplete', 'runFailed', 'collection'
let fontLoaded = false;

// Game Loop Timing
let lastTime = 0;
let dropCounter = 0;
let dropInterval = 800; // ms per drop (decreases with level)

// Animations
let isClearingAnimation = false;
let clearAnimationTimer = 0;
const CLEAR_ANIMATION_DURATION = 30; // frames (approx 500ms)
let matchingCells = []; // Cells marked for flashing and scoring
let matchingPairs = []; // Unique adjacent matching pairs (for pair bonuses)
let cascadeChain = 0; // Consecutive cascade clears from the current piece
let rowsToClear = [];
let particles = []; // Particle FX active on board

// Tetromino matrices
const SHAPES = {
    'I': [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],
    'O': [
        [1, 1],
        [1, 1]
    ],
    'T': [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'S': [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
    ],
    'Z': [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
    ],
    'J': [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],
    'L': [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
    ]
};

// ==========================================
// ROGUELIKE AND RUN STATE VARIABLES
// ==========================================
let currentShuffle = 0; // 0 (1º), 1 (2º), 2 (Final)
let shuffleScore = 0;
let runScore = 0;
let piecesRemaining = 0;
let nextPieces = []; // queue of upcoming pieces
let heldPiece = null;
let hasHeldThisTurn = false;

const SHUFFLES = [
    { key: 'shuffle1', target: 85, pieces: 30 },
    { key: 'shuffle2', target: 170, pieces: 29 },
    { key: 'shuffleFinal', target: 380, pieces: 26 }
];

let runState = {
    bonusChipsPerLine: 0,
    pairBonusChips: 0,
    multPerLine: 0,
    bonusPieces: 0,
    previewCount: 1,
    holdEnabled: false,
    recycleUses: 0,
    recycleUsesLeft: 0,
    bombUses: 0,
    bombUsesLeft: 0,
    transmuteUses: 0,
    transmuteUsesLeft: 0,
    jackpot6: false,
    comboStreak: false,
    comboCount: 0,
    highValueBonus: 0,
    diagonalMatch: false,
    cascadeEnabled: false,
    perfectDominoBonus: 0,
    mirrorBonus: false,
    snakeEyes: false,
    goldenLine: false,
    exponentialMult: false,
    exponentialCount: 0,
    momentumEnabled: false,
    snowballMult: false,
    snowballCount: 0,
    heatChips: 0,
    weightedHigh: false,
    wildChance: 0,
    speedMult: 1,
    addMult: 0,
    multMult: 1,
    activeUpgrades: [] // Array of upgrade IDs
};

let playerStats = {
    runsPlayed: 0,
    runsWon: 0,
    totalScore: 0,
    bestRunScore: 0,
    bestShuffleScore: 0,
    totalLinesCleared: 0,
    totalPiecesPlaced: 0,
    total6Pairs: 0,
    totalDiagonals: 0,
    maxComboInLine: 0,
    perfectShuffles: 0,
    consecutiveWins: 0,
    maxConsecutiveWins: 0,
    totalUpgradesPicked: 0,
    uniqueUpgradesSeen: 0
};

// ==========================================
// INTERNATIONALIZATION (i18n)
// ==========================================
const LANG = {
    'pt-BR': {
        startRun: 'INICIAR RUN',
        howToPlay: 'COMO JOGAR',
        settings: 'CONFIGURAÇÕES',
        language: 'IDIOMA',
        score: '🏆 PONTOS',
        target: '🎯 META',
        pieces: '🎲 PEÇAS',
        mult: '⚡ MULT',
        chips: 'CHIPS',
        shuffle1: '1º EMBARALHAMENTO',
        shuffle2: '2º EMBARALHAMENTO',
        shuffleFinal: 'EMBARALHAMENTO FINAL',
        shuffleTarget: 'Meta: {0} pts',
        shufflePieces: '{0} peças disponíveis',
        shufflePassed: 'EMBARALHAMENTO COMPLETO!',
        shuffleFailed: 'EMBARALHAMENTO FALHOU',
        runComplete: 'RUN COMPLETA!',
        runFailed: 'RUN ENCERRADA',
        chooseUpgrade: 'ESCOLHA UMA MELHORIA',
        skip: 'PULAR',
        locked: 'BLOQUEADO',
        unlockReq: 'Requisito: {0}',
        runsPlayed: 'Runs Jogadas',
        bestScore: 'Melhor Pontuação',
        totalLines: 'Total de Linhas',
        gameOver: 'FIM DE JOGO',
        playAgain: 'JOGAR NOVAMENTE',
        backToMenu: 'VOLTAR AO MENU',
        paused: 'JOGO PAUSADO',
        pressP: 'Pressione P para continuar',
        pauseBtn: '❚❚ PAUSAR',
        pauseTitle: 'PAUSADO',
        pauseNote: 'A partida fica escondida durante a pausa.',
        resumeGame: 'CONTINUAR',
        restartRun: 'REINICIAR RUN',
        dragHandle: 'ARRASTAR',
        hidePad: 'RECOLHER ▾',
        showPad: '⌨ MOSTRAR CONTROLES',
        collection: 'COLEÇÃO',
        unlockedCount: '{0}/{1} desbloqueados',
        recycle: 'RECICLAR',
        next: 'PRÓXIMA',
        startShuffle: 'JOGAR',
        proceedToUpgrades: 'MELHORIAS',
        calmMode: 'MODO CALMO',
        on: 'LIGADO',
        off: 'DESLIGADO',
        noLink: 'SEM ELO!',
        bossLockedLine: 'CHEFÃO: linha sem elo fica travada!',
        shop: 'LOJINHA',
        coins: 'Moedas',
        coinsEarned: '+{0} moedas',
        reroll: 'RE-ROLAR',
        continueGame: 'CONTINUAR',
        sold: 'VENDIDO',
        notEnoughCoins: 'SEM MOEDAS',
        guidedMode: '▶ PARTIDA GUIADA'
    },
    'en': {
        startRun: 'START RUN',
        howToPlay: 'HOW TO PLAY',
        settings: 'SETTINGS',
        language: 'LANGUAGE',
        score: '🏆 SCORE',
        target: '🎯 TARGET',
        pieces: '🎲 PIECES',
        mult: '⚡ MULT',
        chips: 'CHIPS',
        shuffle1: '1ST SHUFFLE',
        shuffle2: '2ND SHUFFLE',
        shuffleFinal: 'FINAL SHUFFLE',
        shuffleTarget: 'Target: {0} pts',
        shufflePieces: '{0} pieces available',
        shufflePassed: 'SHUFFLE COMPLETE!',
        shuffleFailed: 'SHUFFLE FAILED',
        runComplete: 'RUN COMPLETE!',
        runFailed: 'RUN OVER',
        chooseUpgrade: 'CHOOSE AN UPGRADE',
        skip: 'SKIP',
        locked: 'LOCKED',
        unlockReq: 'Requires: {0}',
        runsPlayed: 'Runs Played',
        bestScore: 'Best Score',
        totalLines: 'Total Lines',
        gameOver: 'GAME OVER',
        playAgain: 'PLAY AGAIN',
        backToMenu: 'BACK TO MENU',
        paused: 'GAME PAUSED',
        pressP: 'Press P to continue',
        pauseBtn: '❚❚ PAUSE',
        pauseTitle: 'PAUSED',
        pauseNote: 'The board stays hidden while paused.',
        resumeGame: 'RESUME',
        restartRun: 'RESTART RUN',
        dragHandle: 'DRAG',
        hidePad: 'HIDE ▾',
        showPad: '⌨ SHOW CONTROLS',
        collection: 'COLLECTION',
        unlockedCount: '{0}/{1} unlocked',
        recycle: 'DISCARD',
        next: 'NEXT',
        startShuffle: 'PLAY',
        proceedToUpgrades: 'UPGRADES',
        calmMode: 'CALM MODE',
        on: 'ON',
        off: 'OFF',
        noLink: 'NO LINK!',
        bossLockedLine: 'BOSS: a line without a link stays locked!',
        shop: 'SHOP',
        coins: 'Coins',
        coinsEarned: '+{0} coins',
        reroll: 'REROLL',
        continueGame: 'CONTINUE',
        sold: 'SOLD',
        notEnoughCoins: 'NO COINS',
        guidedMode: '▶ GUIDED MATCH'
    }
};

let currentLang = localStorage.getItem('dicefallLang') || 'pt-BR';

// Modo calmo: sem queda automática, posicionamento no ritmo do jogador.
let calmMode = localStorage.getItem('dicefallCalm') === '1';

// Moedas da run (lojinha entre embaralhamentos)
let runCoins = 0;
let lastCoinsEarned = 0;

// Vida extra via anúncio rewarded OPT-IN (AdMob): o jogador só vê
// anúncio se quiser continuar. Sem banner, sem intersticial.
// Recompensa parametrizada: +5 peças no embaralhamento atual,
// mantendo pontos, tabuleiro e melhorias, uma vez por run.
const REWARDED_CONFIG = { maxPerRun: 1, rewardPieces: 5 };
let rewardedUsedThisRun = 0;
let rewardedPending = false; // oferta na tela, run ainda não encerrada
let rewardedAdReady = false;
let rewardedShowing = false;
let rewardedStatus = 'idle'; // idle|loading|ready|unavailable|consent|failed|showing
let rewardedErrorCode = null;
let rewardedErrorMsg = '';
let rewardedBonusPieces = 0; // +5 da vida extra entram no total exibido
let rewardedPollTimer = null;

function rewardedBridge() {
    return (typeof window !== 'undefined' && window.DicefallAds) ? window.DicefallAds : null;
}
function canOfferRewarded() {
    return !!rewardedBridge() && rewardedUsedThisRun < REWARDED_CONFIG.maxPerRun;
}
function rewardedStatusText(en) {
    if (rewardedShowing) return '';
    if (rewardedAdReady) return en ? 'Ad ready.' : 'Anúncio pronto.';
    if (rewardedStatus === 'loading')
        return en ? 'Loading ad… retrying automatically.' : 'Carregando anúncio… tentando de novo automaticamente.';
    if (rewardedStatus === 'consent')
        return en ? 'Ad unavailable: consent not granted yet. Tap to retry.'
                  : 'Anúncio indisponível: consentimento ainda não concedido. Toque para tentar de novo.';
    if (rewardedStatus === 'unavailable' || rewardedStatus === 'failed') {
        const why = rewardedErrorCode === 3 ? (en ? 'no ad to show right now' : 'sem anúncio para exibir agora')
            : rewardedErrorCode === 2 ? (en ? 'network error' : 'erro de rede')
            : rewardedErrorCode === 1 ? (en ? 'invalid ad request' : 'pedido de anúncio inválido')
            : (en ? 'ad service unavailable' : 'serviço de anúncios indisponível');
        const code = rewardedErrorCode !== null && rewardedErrorCode !== undefined ? ` · cód. ${rewardedErrorCode}` : '';
        return en ? `Ad unavailable (${why}${code}). Retrying automatically — or tap to retry now.`
                  : `Anúncio indisponível (${why}${code}). Tentando de novo automaticamente — ou toque para tentar agora.`;
    }
    return en ? 'Checking ad availability…' : 'Verificando disponibilidade do anúncio…';
}
function requestRewardedLoad() {
    const bridge = rewardedBridge();
    if (!bridge) return;
    if (rewardedStatus !== 'ready') rewardedStatus = 'loading';
    try { if (bridge.requestRewarded) bridge.requestRewarded(); } catch (e) { /* status vem pelo callback/poll */ }
    updateRewardedOfferUI();
}
function pollRewardedStatus() {
    const bridge = rewardedBridge();
    if (!bridge || !rewardedPending) return;
    try {
        if (bridge.getStatus) {
            const st = String(bridge.getStatus() || '');
            const parts = st.split(':');
            if (parts[0]) rewardedStatus = parts[0];
            rewardedErrorCode = parts[1] ? parseInt(parts[1], 10) : rewardedErrorCode;
            rewardedAdReady = rewardedStatus === 'ready';
        } else if (bridge.isReady) {
            rewardedAdReady = !!bridge.isReady();
            if (rewardedAdReady) rewardedStatus = 'ready';
        }
    } catch (e) { /* mantém último status conhecido */ }
    updateRewardedOfferUI();
}
function startRewardedPolling() {
    stopRewardedPolling();
    rewardedPollTimer = setInterval(pollRewardedStatus, 2000);
}
function stopRewardedPolling() {
    if (rewardedPollTimer) { clearInterval(rewardedPollTimer); rewardedPollTimer = null; }
}
function updateRewardedOfferUI() {
    const offer = document.getElementById('rewarded-offer');
    if (!offer) return;
    const show = rewardedPending && canOfferRewarded();
    offer.style.display = show ? 'block' : 'none';
    const menuBtn = document.getElementById('btn-defeat-menu');
    if (menuBtn) menuBtn.style.display = show ? 'none' : '';
    if (!show) { stopRewardedPolling(); return; }
    const en = currentLang === 'en';
    const title = document.querySelector('#run-failed-screen .defeat-title-dramatic');
    if (title) title.innerText = en ? 'TARGET MISSED' : 'META NÃO ALCANÇADA';
    document.getElementById('lbl-rewarded-offer').innerText = en
        ? `Target missed. Watch an optional ad to continue with +${REWARDED_CONFIG.rewardPieces} pieces?`
        : `Meta não alcançada. Assistir a um anúncio opcional para continuar com +${REWARDED_CONFIG.rewardPieces} peças?`;
    const watch = document.getElementById('btn-rewarded-watch');
    // Botão NUNCA morto: sem anúncio pronto ele vira "tentar de novo"
    // acionável; o diagnóstico fica na linha de status abaixo.
    watch.innerText = rewardedShowing
        ? (en ? 'SHOWING AD…' : 'EXIBINDO ANÚNCIO…')
        : rewardedAdReady
            ? (en ? `▶ WATCH AD: +${REWARDED_CONFIG.rewardPieces} PIECES` : `▶ ASSISTIR ANÚNCIO: +${REWARDED_CONFIG.rewardPieces} PEÇAS`)
            : rewardedStatus === 'loading'
                ? (en ? '↻ LOADING AD… TAP TO RETRY' : '↻ CARREGANDO ANÚNCIO… TOQUE P/ TENTAR')
                : (en ? '↻ RETRY LOADING AD' : '↻ TENTAR CARREGAR ANÚNCIO');
    watch.disabled = rewardedShowing;
    const statusEl = document.getElementById('rewarded-status');
    if (statusEl) statusEl.innerText = rewardedStatusText(en);
    document.getElementById('btn-rewarded-decline').innerText = en ? 'NO, THANKS' : 'NÃO, OBRIGADO';
}
// Callbacks chamados pela ponte nativa (wrapper Android / Capacitor).
window.onRewardedAdReady = function(ready) {
    rewardedAdReady = !!ready;
    if (ready) { rewardedStatus = 'ready'; rewardedErrorCode = null; rewardedErrorMsg = ''; }
    else if (rewardedStatus === 'ready') rewardedStatus = 'loading';
    updateRewardedOfferUI();
};
// Diagnóstico da ponte nativa: status + código/mensagem do SDK.
window.onRewardedAdStatus = function(status, code, message) {
    rewardedStatus = status || rewardedStatus;
    rewardedErrorCode = (code === undefined || code === null || code === '') ? rewardedErrorCode : code;
    rewardedErrorMsg = message || '';
    rewardedAdReady = rewardedStatus === 'ready';
    updateRewardedOfferUI();
};
window.onRewardedEarned = function() {
    if (!rewardedPending) return;
    rewardedUsedThisRun++;
    rewardedPending = false;
    rewardedShowing = false;
    rewardedAdReady = false;
    rewardedStatus = 'loading'; // ponte já faz preload do próximo
    rewardedBonusPieces += REWARDED_CONFIG.rewardPieces;
    piecesRemaining += REWARDED_CONFIG.rewardPieces;
    isGameOver = false;
    // Volta ao jogo SEM resetar tabuleiro/pontos/melhorias
    // (showScreen('game') reiniciaria o embaralhamento).
    activeScreen = 'game';
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById('game-screen').classList.add('active');
    updateRewardedOfferUI();
    spawnPiece();
    updateHUD();
    lastTime = performance.now();
    requestAnimationFrame(update);
};
window.onRewardedClosed = function(earned) {
    rewardedShowing = false;
    if (!earned) updateRewardedOfferUI(); // fechou antes: sem recompensa
};
window.onRewardedFailed = function(code, message) {
    rewardedShowing = false;
    rewardedAdReady = false;
    rewardedStatus = 'unavailable';
    if (code !== undefined && code !== null && code !== '') rewardedErrorCode = code;
    rewardedErrorMsg = message || rewardedErrorMsg;
    updateRewardedOfferUI();
};
let shopOffers = [];
let shopSoldIds = new Set();
const SHOP_PRICES = { common: 3, uncommon: 4, rare: 7, legendary: 10 };

function t(key, ...args) {
    let str = LANG[currentLang][key] || LANG['pt-BR'][key] || key;
    args.forEach((arg, i) => { str = str.replace(`{${i}}`, arg); });
    return str;
}

// ==========================================
// ALL UPGRADES CATALOG
// ==========================================
const ALL_UPGRADES = [
    // ========== COMMON — SCORE ==========
    { id: 'mult_plus1', name: { 'pt-BR': 'Dobrador', en: 'Doubler' }, 
      desc: { 'pt-BR': '+1 Mult', en: '+1 Mult' },
      icon: '×2', tier: 'uncommon', category: 'score',
      effect: (state) => { state.addMult += 1; },
      unlock: null
    },
    { id: 'chips_plus5', name: { 'pt-BR': 'Bônus de Chips', en: 'Chip Bonus' },
      desc: { 'pt-BR': '+5 Chips por linha', en: '+5 Chips per line' },
      icon: '💰', tier: 'common', category: 'score',
      effect: (state) => { state.bonusChipsPerLine += 5; },
      unlock: null
    },
    { id: 'pair_bonus', name: { 'pt-BR': 'Par Premiado', en: 'Pair Prize' },
      desc: { 'pt-BR': '+3 Chips por par adjacente', en: '+3 Chips per adjacent pair' },
      icon: '🎯', tier: 'common', category: 'score',
      effect: (state) => { state.pairBonusChips += 3; },
      unlock: null
    },
    { id: 'line_mult', name: { 'pt-BR': 'Varredura', en: 'Sweep' },
      desc: { 'pt-BR': '+0.5 Mult por linha limpa', en: '+0.5 Mult per cleared line' },
      icon: '🧹', tier: 'common', category: 'score',
      effect: (state) => { state.multPerLine += 0.5; },
      unlock: null
    },
    
    // ========== COMMON — MECHANIC ==========
    { id: 'slow_fall', name: { 'pt-BR': 'Queda Lenta', en: 'Slow Fall' },
      desc: { 'pt-BR': 'Velocidade -30%', en: 'Speed -30%' },
      icon: '🪶', tier: 'common', category: 'mechanic',
      effect: (state) => { state.speedMult *= 1.3; },
      unlock: null
    },
    { id: 'extra_pieces3', name: { 'pt-BR': 'Reserva', en: 'Reserve' },
      desc: { 'pt-BR': '+3 peças por embaralhamento', en: '+3 pieces per shuffle' },
      icon: '📦', tier: 'common', category: 'mechanic',
      effect: (state) => { state.bonusPieces += 3; },
      unlock: null
    },
    { id: 'preview2', name: { 'pt-BR': 'Binóculo', en: 'Binoculars' },
      desc: { 'pt-BR': 'Exibe 2 próximas peças', en: 'Shows 2 next pieces' },
      icon: '🔭', tier: 'common', category: 'vision',
      effect: (state) => { state.previewCount = Math.max(state.previewCount, 2); },
      unlock: null
    },
    
    // ========== UNCOMMON — SCORE ==========
    { id: 'mult_plus2', name: { 'pt-BR': 'Triplicador', en: 'Tripler' },
      desc: { 'pt-BR': '+2 Mult', en: '+2 Mult' },
      icon: '×3', tier: 'rare', category: 'score',
      effect: (state) => { state.addMult += 2; },
      unlock: { stat: 'runsPlayed', value: 3, desc: { 'pt-BR': 'Jogar 3 runs', en: 'Play 3 runs' } }
    },
    { id: 'multmult15', name: { 'pt-BR': 'Amplificador', en: 'Amplifier' },
      desc: { 'pt-BR': '×1.5 Mult', en: '×1.5 Mult' },
      icon: '⚡', tier: 'uncommon', category: 'score',
      effect: (state) => { state.multMult *= 1.5; },
      unlock: { stat: 'runsPlayed', value: 5, desc: { 'pt-BR': 'Jogar 5 runs', en: 'Play 5 runs' } }
    },
    { id: 'jackpot6', name: { 'pt-BR': 'Jackpot', en: 'Jackpot' },
      desc: { 'pt-BR': 'Par 6-6 dá +10 Chips', en: '6-6 pair gives +10 Chips' },
      icon: '🎰', tier: 'uncommon', category: 'score',
      effect: (state) => { state.jackpot6 = true; },
      unlock: { stat: 'total6Pairs', value: 5, desc: { 'pt-BR': 'Fazer 5 pares de 6', en: 'Make 5 pairs of 6' } }
    },
    { id: 'combo_streak', name: { 'pt-BR': 'Sequência', en: 'Streak' },
      desc: { 'pt-BR': '+1 Mult por combo consecutivo', en: '+1 Mult per consecutive combo' },
      icon: '🔥', tier: 'uncommon', category: 'score',
      effect: (state) => { state.comboStreak = true; },
      unlock: { stat: 'totalLinesCleared', value: 20, desc: { 'pt-BR': 'Limpar 20 linhas', en: 'Clear 20 lines' } }
    },
    { id: 'high_value', name: { 'pt-BR': 'Alto Valor', en: 'High Value' },
      desc: { 'pt-BR': 'Peças de valor 5-6 dão +2 Chips cada', en: 'Dice 5-6 give +2 Chips each' },
      icon: '💎', tier: 'uncommon', category: 'score',
      effect: (state) => { state.highValueBonus = 2; },
      unlock: { stat: 'bestShuffleScore', value: 100, desc: { 'pt-BR': 'Fazer 100pts em 1 emb.', en: 'Score 100pts in 1 shuffle' } }
    },
    { id: 'weighted_high_chips', name: { 'pt-BR': 'Dados Pesados', en: 'Heavy Dice' },
      desc: { 'pt-BR': 'Par de 5-5 ou 6-6 dá +8 Chips', en: '5-5 or 6-6 pair gives +8 Chips' },
      icon: '🁫', tier: 'uncommon', category: 'score',
      effect: (state) => { state.highValueBonus += 8; },
      unlock: { stat: 'total6Pairs', value: 10, desc: { 'pt-BR': 'Fazer 10 pares de 6', en: 'Make 10 pairs of 6' } }
    },
    
    // ========== UNCOMMON — MECHANIC ==========
    { id: 'diagonal', name: { 'pt-BR': 'Diagonal+', en: 'Diagonal+' },
      desc: { 'pt-BR': 'Adjacência diagonal pontua', en: 'Diagonal adjacency scores' },
      icon: '📐', tier: 'uncommon', category: 'mechanic',
      effect: (state) => { state.diagonalMatch = true; },
      unlock: { stat: 'runsPlayed', value: 8, desc: { 'pt-BR': 'Jogar 8 runs', en: 'Play 8 runs' } }
    },
    { id: 'recycler', name: { 'pt-BR': 'Reciclador', en: 'Recycler' },
      desc: { 'pt-BR': '1× descarta peça por embaralhado', en: '1× discard current piece per shuffle' },
      icon: '♻️', tier: 'uncommon', category: 'mechanic',
      effect: (state) => { state.recycleUses += 1; },
      unlock: { stat: 'totalPiecesPlaced', value: 100, desc: { 'pt-BR': 'Colocar 100 peças', en: 'Place 100 pieces' } }
    },
    { id: 'preview3', name: { 'pt-BR': 'Telescópio', en: 'Telescope' },
      desc: { 'pt-BR': 'Exibe 3 próximas peças', en: 'Shows 3 next pieces' },
      icon: '🔭', tier: 'uncommon', category: 'vision',
      effect: (state) => { state.previewCount = Math.max(state.previewCount, 3); },
      unlock: { stat: 'runsPlayed', value: 10, desc: { 'pt-BR': 'Jogar 10 runs', en: 'Play 10 runs' } }
    },
    { id: 'hold_piece', name: { 'pt-BR': 'Reservatório', en: 'Hold Tank' },
      desc: { 'pt-BR': 'Permite guardar 1 peça (tecla H)', en: 'Hold 1 piece (H key)' },
      icon: '🗄️', tier: 'uncommon', category: 'mechanic',
      effect: (state) => { state.holdEnabled = true; },
      unlock: { stat: 'runsPlayed', value: 6, desc: { 'pt-BR': 'Jogar 6 runs', en: 'Play 6 runs' } }
    },
    
    // ========== RARE — SCORE ==========
    { id: 'mult_plus5', name: { 'pt-BR': 'Pentaplicador', en: 'Quintuple' },
      desc: { 'pt-BR': '+5 Mult', en: '+5 Mult' },
      icon: '×5', tier: 'rare', category: 'score',
      effect: (state) => { state.addMult += 5; },
      unlock: { stat: 'runsWon', value: 3, desc: { 'pt-BR': 'Vencer 3 runs', en: 'Win 3 runs' } }
    },
    { id: 'multmult2', name: { 'pt-BR': 'Duplicador Total', en: 'Total Doubler' },
      desc: { 'pt-BR': '×2 Mult', en: '×2 Mult' },
      icon: '⚡⚡', tier: 'rare', category: 'score',
      effect: (state) => { state.multMult *= 2; },
      unlock: { stat: 'bestRunScore', value: 500, desc: { 'pt-BR': 'Fazer 500pts em 1 run', en: 'Score 500pts in 1 run' } }
    },
    { id: 'cascade', name: { 'pt-BR': 'Cascata', en: 'Cascade' },
      desc: { 'pt-BR': 'Após limpar, blocos caem e novas linhas pontuam em cadeia (+0.5 Mult cada)', en: 'After clear, blocks fall and new lines score in a chain (+0.5 Mult each)' },
      icon: '🌊', tier: 'rare', category: 'score',
      effect: (state) => { state.cascadeEnabled = true; },
      unlock: { stat: 'totalLinesCleared', value: 50, desc: { 'pt-BR': 'Limpar 50 linhas', en: 'Clear 50 lines' } }
    },
    { id: 'domino_perfect', name: { 'pt-BR': 'Dominó Perfeito', en: 'Perfect Domino' },
      desc: { 'pt-BR': 'Dominó com metades iguais (4-4) na linha = +15 Chips', en: 'Domino with matching halves (4-4) in the line = +15 Chips' },
      icon: '🁣', tier: 'rare', category: 'score',
      effect: (state) => { state.perfectDominoBonus = 15; },
      unlock: { stat: 'runsPlayed', value: 15, desc: { 'pt-BR': 'Jogar 15 runs', en: 'Play 15 runs' } }
    },
    { id: 'mirror_bonus', name: { 'pt-BR': 'Espelho', en: 'Mirror' },
      desc: { 'pt-BR': 'Combinação simétrica = +1 ×Mult', en: 'Symmetric line match = +1 ×Mult' },
      icon: '🪞', tier: 'rare', category: 'score',
      effect: (state) => { state.mirrorBonus = true; },
      unlock: { stat: 'runsWon', value: 5, desc: { 'pt-BR': 'Vencer 5 runs', en: 'Win 5 runs' } }
    },
    { id: 'snake_eyes', name: { 'pt-BR': 'Olhos de Cobra', en: 'Snake Eyes' },
      desc: { 'pt-BR': 'Par 1-1 adjacente = ×2 nesta jogada', en: '1-1 pair = ×2 this play' },
      icon: '🐍', tier: 'rare', category: 'score',
      effect: (state) => { state.snakeEyes = true; },
      unlock: { stat: 'totalScore', value: 2000, desc: { 'pt-BR': 'Acumular 2000pts total', en: 'Accumulate 2000pts total' } }
    },
    { id: 'speed_run', name: { 'pt-BR': 'Corrida', en: 'Speedrun' }, 
      desc: { 'pt-BR': '+0.5 Mult a cada segundo restante', en: '+0.5 Mult per second remaining' }, 
      icon: '⏱️', tier: 'rare', category: 'score', 
      effect: (state) => { /* no-op */ }, 
      unlock: { stat: 'runsWon', value: 1, desc: { 'pt-BR': 'Vencer 1 run', en: 'Win 1 run' } } 
    },
    
    // ========== RARE — MECHANIC ==========
    { id: 'extra_pieces5', name: { 'pt-BR': 'Arsenal', en: 'Arsenal' },
      desc: { 'pt-BR': '+5 peças por embaralhamento', en: '+5 pieces per shuffle' },
      icon: '🏗️', tier: 'rare', category: 'mechanic',
      effect: (state) => { state.bonusPieces += 5; },
      unlock: { stat: 'runsPlayed', value: 12, desc: { 'pt-BR': 'Jogar 12 runs', en: 'Play 12 runs' } }
    },
    { id: 'recycler2', name: { 'pt-BR': 'Reciclador Pro', en: 'Pro Recycler' },
      desc: { 'pt-BR': '2× descarta peça por embaralhado', en: '2× discard piece per shuffle' },
      icon: '♻️♻️', tier: 'rare', category: 'mechanic',
      effect: (state) => { state.recycleUses += 2; },
      unlock: { stat: 'totalPiecesPlaced', value: 300, desc: { 'pt-BR': 'Colocar 300 peças', en: 'Place 300 pieces' } }
    },
    { id: 'weighted_dice', name: { 'pt-BR': 'Dado Viciado', en: 'Loaded Dice' },
      desc: { 'pt-BR': 'Peças tendem a valores altos (4-6)', en: 'Pieces lean towards higher values (4-6)' },
      icon: '🎲', tier: 'rare', category: 'mechanic',
      effect: (state) => { state.weightedHigh = true; },
      unlock: { stat: 'total6Pairs', value: 20, desc: { 'pt-BR': 'Fazer 20 pares de 6', en: 'Make 20 pairs of 6' } }
    },
    { id: 'wild_piece', name: { 'pt-BR': 'Curinga', en: 'Wild Card' },
      desc: { 'pt-BR': '10% de chance de um bloco curinga ★ na peça', en: '10% chance of a wild ★ block in the piece' },
      icon: '🃏', tier: 'rare', category: 'mechanic',
      effect: (state) => { state.wildChance = 0.10; },
      unlock: { stat: 'runsWon', value: 2, desc: { 'pt-BR': 'Vencer 2 runs', en: 'Win 2 runs' } }
    },
    { id: 'slow_fall2', name: { 'pt-BR': 'Gravidade Zero', en: 'Zero Gravity' },
      desc: { 'pt-BR': 'Velocidade -50%', en: 'Speed -50%' },
      icon: '🕊️', tier: 'rare', category: 'mechanic',
      effect: (state) => { state.speedMult *= 1.5; },
      unlock: { stat: 'totalPiecesPlaced', value: 200, desc: { 'pt-BR': 'Colocar 200 peças', en: 'Place 200 pieces' } }
    },
    
    // ========== LEGENDARY — SCORE ==========
    { id: 'mult_plus10', name: { 'pt-BR': 'Decimador', en: 'Decimator' },
      desc: { 'pt-BR': '+10 Mult', en: '+10 Mult' },
      icon: '×10', tier: 'legendary', category: 'score',
      effect: (state) => { state.addMult += 10; },
      unlock: { stat: 'runsWon', value: 10, desc: { 'pt-BR': 'Vencer 10 runs', en: 'Win 10 runs' } }
    },
    { id: 'multmult3', name: { 'pt-BR': 'Supernova', en: 'Supernova' },
      desc: { 'pt-BR': '×3 Mult', en: '×3 Mult' },
      icon: '💥', tier: 'legendary', category: 'score',
      effect: (state) => { state.multMult *= 3; },
      unlock: { stat: 'bestRunScore', value: 2000, desc: { 'pt-BR': 'Fazer 2000pts em 1 run', en: 'Score 2000pts in 1 run' } }
    },
    { id: 'full_line_bonus', name: { 'pt-BR': 'Linha Dourada', en: 'Golden Line' },
      desc: { 'pt-BR': 'Se toda a linha pontuar = ×5', en: 'If entire line scores = ×5' },
      icon: '🌟', tier: 'legendary', category: 'score',
      effect: (state) => { state.goldenLine = true; },
      unlock: { stat: 'maxComboInLine', value: 8, desc: { 'pt-BR': '8+ matches em 1 linha', en: '8+ matches in 1 line' } }
    },
    { id: 'exponential', name: { 'pt-BR': 'Exponencial', en: 'Exponential' },
      desc: { 'pt-BR': 'Mult cresce +0.1 a cada peça', en: 'Mult grows +0.1 per piece placed' },
      icon: '📈', tier: 'legendary', category: 'score',
      effect: (state) => { state.exponentialMult = true; },
      unlock: { stat: 'totalScore', value: 10000, desc: { 'pt-BR': 'Acumular 10000pts', en: 'Accumulate 10000pts total' } }
    },
    
    // ========== LEGENDARY — MECHANIC ==========
    { id: 'extra_pieces10', name: { 'pt-BR': 'Infinidade', en: 'Infinity' },
      desc: { 'pt-BR': '+10 peças por embaralhamento', en: '+10 pieces per shuffle' },
      icon: '∞', tier: 'legendary', category: 'mechanic',
      effect: (state) => { state.bonusPieces += 10; },
      unlock: { stat: 'runsPlayed', value: 30, desc: { 'pt-BR': 'Jogar 30 runs', en: 'Play 30 runs' } }
    },
    { id: 'oracle', name: { 'pt-BR': 'Oráculo', en: 'Oracle' },
      desc: { 'pt-BR': 'Exibe todas as próximas peças', en: 'Shows all upcoming pieces' },
      icon: '👁️', tier: 'legendary', category: 'vision',
      effect: (state) => { state.previewCount = 99; },
      unlock: { stat: 'runsWon', value: 8, desc: { 'pt-BR': 'Vencer 8 runs', en: 'Win 8 runs' } }
    },
    { id: 'bomb', name: { 'pt-BR': 'Detonador', en: 'Detonator' },
      desc: { 'pt-BR': '1× elimina linha mais baixa por emb.', en: '1× destroy lowest row per shuffle' },
      icon: '💣', tier: 'legendary', category: 'mechanic',
      effect: (state) => { state.bombUses += 1; },
      unlock: { stat: 'consecutiveWins', value: 3, desc: { 'pt-BR': '3 vitórias seguidas', en: '3 consecutive wins' } }
    },
    { id: 'transmute', name: { 'pt-BR': 'Transmutador', en: 'Transmuter' },
      desc: { 'pt-BR': 'Troca todos os dados de 1 valor', en: 'All pieces of 1 value become another random' },
      icon: '🌀', tier: 'legendary', category: 'mechanic',
      effect: (state) => { state.transmuteUses += 1; },
      unlock: { stat: 'totalScore', value: 5000, desc: { 'pt-BR': 'Acumular 5000pts', en: 'Accumulate 5000pts' } }
    },
    
    // ========== SCALING UPGRADES ==========
    { id: 'momentum', name: { 'pt-BR': 'Momento', en: 'Momentum' },
      desc: { 'pt-BR': '+1 Chip por peça colocada neste emb.', en: '+1 Chip per piece placed this shuffle' },
      icon: '🏃', tier: 'uncommon', category: 'score',
      effect: (state) => { state.momentumEnabled = true; },
      unlock: { stat: 'totalPiecesPlaced', value: 50, desc: { 'pt-BR': 'Colocar 50 peças', en: 'Place 50 pieces' } }
    },
    { id: 'snowball', name: { 'pt-BR': 'Bola de Neve', en: 'Snowball' },
      desc: { 'pt-BR': '+0.2 Mult a cada linha limpa nesta run', en: '+0.2 Mult per line cleared this run' },
      icon: '⛄', tier: 'rare', category: 'score',
      effect: (state) => { state.snowballMult = true; },
      unlock: { stat: 'totalLinesCleared', value: 30, desc: { 'pt-BR': 'Limpar 30 linhas', en: 'Clear 30 lines' } }
    },
    { id: 'heat', name: { 'pt-BR': 'Calor', en: 'Heat' },
      desc: { 'pt-BR': '+2 Chips quando um par pontua', en: '+2 Chips each time a pair scores' },
      icon: '🔥', tier: 'uncommon', category: 'score',
      effect: (state) => { state.heatChips = 2; },
      unlock: { stat: 'runsPlayed', value: 7, desc: { 'pt-BR': 'Jogar 7 runs', en: 'Play 7 runs' } }
    }
];

// Stats Helper Functions
function loadStats() {
    const saved = localStorage.getItem('dicefallStats');
    if (saved) {
        try {
            playerStats = { ...playerStats, ...JSON.parse(saved) };
        } catch(e) {
            console.error('Failed to parse player stats', e);
        }
    }
}

function saveStats() {
    if (typeof guideActive !== 'undefined' && guideActive) return; // guia não grava progresso
    localStorage.setItem('dicefallStats', JSON.stringify(playerStats));
}

function isUpgradeUnlocked(upgrade) {
    if (!upgrade.unlock) return true;
    return playerStats[upgrade.unlock.stat] >= upgrade.unlock.value;
}

function getUnlockedUpgradesCount() {
    return ALL_UPGRADES.filter(isUpgradeUnlocked).length;
}

// Upgrade selection logic
function selectRandomUpgrades(excludeActive = false) {
    let unlocked = ALL_UPGRADES.filter(isUpgradeUnlocked);
    if (excludeActive) {
        const fresh = unlocked.filter(u => !runState.activeUpgrades.includes(u.id));
        if (fresh.length > 0) unlocked = fresh;
    }
    const chosen = [];
    const pool = [...unlocked];
    
    const getWeight = (tier) => {
        if (tier === 'common') return 50;
        if (tier === 'uncommon') return 30;
        if (tier === 'rare') return 15;
        if (tier === 'legendary') return 5;
        return 50;
    };
    
    while (chosen.length < 3 && pool.length > 0) {
        let totalWeight = 0;
        for (const item of pool) {
            totalWeight += getWeight(item.tier);
        }
        
        let rand = Math.random() * totalWeight;
        let cumulative = 0;
        let selectedIndex = -1;
        
        for (let i = 0; i < pool.length; i++) {
            cumulative += getWeight(pool[i].tier);
            if (rand <= cumulative) {
                selectedIndex = i;
                break;
            }
        }
        
        if (selectedIndex !== -1) {
            chosen.push(pool[selectedIndex]);
            pool.splice(selectedIndex, 1); // Avoid duplicates in this screen
        } else {
            break;
        }
    }
    
    return chosen;
}

// Govea Games SVG mark and Splash implementation (preserved)
function getGoveaMarkSVG(size, uid) {
    return `
    <svg class="govea-mark" width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <path class="gv-hex" d="M60 10 L103 35 V85 L60 110 L17 85 V35 Z"
        stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
      <path class="gv-g" d="M80 45 A 26 26 0 1 0 86 64 L 62 64"
        stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
      <path class="gv-spark" d="M88 30 l2.6 6.4 6.4 2.6 -6.4 2.6 -2.6 6.4 -2.6 -6.4 -6.4 -2.6 6.4 -2.6 Z"
        fill="#ffffff"/>
    </svg>`;
}

class GoveaSplash {
    constructor(parent) {
        const el = document.createElement('div');
        el.className = 'splash';
        el.innerHTML = `
          <div class="splash-inner">
            ${getGoveaMarkSVG(132, 'sp')}
            <div class="splash-word">GOVEA<span>GAMES</span></div>
            <div class="splash-presents">apresenta</div>
          </div>
          <div class="splash-shine"></div>
          <div class="splash-foot">
            <div class="splash-skip">toque para pular</div>
          </div>
        `;
        parent.appendChild(el);
        this.root = el;
        
        this.finished = new Promise(res => {
            this.done = res;
        });
        
        el.addEventListener('pointerdown', () => this.triggerDone(), { once: true });
        this.timer = 0;
    }

    triggerDone() {
        if (this.done) {
            this.done();
            this.done = null;
        }
    }

    play() {
        this.timer = window.setTimeout(() => this.triggerDone(), 3200);
        return this.finished;
    }

    async fadeOut() {
        window.clearTimeout(this.timer);
        this.root.classList.add('out');
        await new Promise(res => setTimeout(res, 480));
    }

    dispose() {
        this.root.remove();
    }
}

// Initialize Game
window.addEventListener('DOMContentLoaded', () => {
    canvas = document.getElementById('board-canvas');
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    
    nextCanvas = document.getElementById('next-canvas');
    nextCtx = nextCanvas.getContext('2d');
    nextCtx.imageSmoothingEnabled = false;

    nextCanvas2 = document.getElementById('next-canvas-2');
    nextCtx2 = nextCanvas2.getContext('2d');
    nextCtx2.imageSmoothingEnabled = false;

    nextCanvas3 = document.getElementById('next-canvas-3');
    nextCtx3 = nextCanvas3.getContext('2d');
    nextCtx3.imageSmoothingEnabled = false;

    holdCanvas = document.getElementById('hold-canvas');
    holdCtx = holdCanvas.getContext('2d');
    holdCtx.imageSmoothingEnabled = false;

    loadStats();

    // Splash screen loader
    const parentContainer = document.getElementById('game-container');
    const splash = new GoveaSplash(parentContainer);

    let fontPromise;
    if (document.fonts) {
        fontPromise = document.fonts.ready.then(() => {
            fontLoaded = true;
            console.log("Dicier fonts loaded successfully!");
        }).catch(err => {
            console.error("Font loading failed:", err);
            fontLoaded = true; // Fallback
        });
    } else {
        fontLoaded = true;
        fontPromise = Promise.resolve();
    }

    Promise.all([splash.play(), fontPromise]).then(async () => {
        await splash.fadeOut();
        splash.dispose();
        
        updateLanguageTexts();
        showScreen('menu');
    });

    initButtonListeners();
    initKeyListeners();
    initMobileControls();
    initDraggablePad();

    resetBoard();
});

// Setup Game Screen Transitions
function showScreen(screenId, extraParam = null) {
    if (screenId !== 'game') hidePauseOverlay();
    activeScreen = screenId;
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    
    if (screenId === 'menu') {
        document.getElementById('menu-screen').classList.add('active');
        drawMenuBackground();
    } else if (screenId === 'game') {
        document.getElementById('game-screen').classList.add('active');
        startShuffleGameplay();
    } else if (screenId === 'shuffleIntro') {
        document.getElementById('shuffle-intro-screen').classList.add('active');
        showShuffleIntro();
    } else if (screenId === 'shuffleResult') {
        document.getElementById('shuffle-result-screen').classList.add('active');
        showShuffleResult();
    } else if (screenId === 'upgradeSelect') {
        document.getElementById('upgrade-select-screen').classList.add('active');
        const randCards = selectRandomUpgrades();
        renderUpgradeCards(randCards);
    } else if (screenId === 'runComplete') {
        document.getElementById('run-complete-screen').classList.add('active');
        document.getElementById('victory-score-val').innerText = padZero(runScore, 6);
        document.getElementById('vic-stat-played-val').innerText = playerStats.runsPlayed;
        document.getElementById('vic-stat-won-val').innerText = playerStats.runsWon;
    } else if (screenId === 'runFailed') {
        document.getElementById('run-failed-screen').classList.add('active');
        document.getElementById('defeat-score-val').innerText = padZero(runScore, 6);
    } else if (screenId === 'shop') {
        document.getElementById('shop-screen').classList.add('active');
        shopOffers = selectRandomUpgrades(true);
        shopSoldIds = new Set();
        renderShop();
    } else if (screenId === 'collection') {
        document.getElementById('collection-screen').classList.add('active');
        renderCollection();
    }
}

// Reset Board Array
function resetBoard() {
    board = [];
    for (let r = 0; r < ROWS; r++) {
        board[r] = [];
        for (let c = 0; c < COLS; c++) {
            board[r][c] = null;
        }
    }
}

// Language and HTML translations
function updateLanguageTexts() {
    // Menu screen
    document.getElementById('btn-start').innerText = t('startRun');
    document.getElementById('btn-how-to').innerText = t('howToPlay');
    document.getElementById('btn-collection').innerText = t('collection');
    document.getElementById('btn-lang-toggle').innerText = `🌐 ${currentLang}`;
    updateCalmButton();
    
    // HUD Labels
    document.getElementById('lbl-score').innerText = t('score');
    document.getElementById('lbl-target').innerText = t('target');
    document.getElementById('lbl-pieces').innerText = t('pieces');
    document.getElementById('lbl-mult').innerText = t('mult');
    document.getElementById('lbl-next').innerText = t('next');
    document.getElementById('lbl-hold').innerText = 'HOLD';
    document.getElementById('lbl-upgrades').innerText = 'MELHORIAS';
    document.getElementById('btn-pause').innerText = t('pauseBtn');
    document.getElementById('pause-title').innerText = t('pauseTitle');
    document.getElementById('pause-note').innerText = t('pauseNote');
    document.getElementById('btn-pause-resume').innerText = t('resumeGame');
    document.getElementById('btn-pause-restart').innerText = t('restartRun');
    document.getElementById('btn-pause-menu').innerText = t('backToMenu');
    
    // Drag handle & mobile buttons
    const dragHandle = document.getElementById('lbl-drag-handle');
    if (dragHandle) dragHandle.innerText = t('dragHandle');
    const padHideBtn = document.getElementById('btn-pad-hide');
    if (padHideBtn) padHideBtn.innerText = t('hidePad');
    const padShowBtn = document.getElementById('btn-pad-show');
    if (padShowBtn) padShowBtn.innerText = t('showPad');
    
    // How to Play modal
    document.getElementById('modal-how-to-title').innerText = t('howToPlay');
    const guidedBtn = document.getElementById('btn-guided-mode');
    if (guidedBtn) guidedBtn.innerText = t('guidedMode');
    if (typeof guideActive !== 'undefined' && guideActive) renderGuideBar();
    document.getElementById('btn-close-modal').innerText = t('backToMenu');
    updateHowToPlayText();

    // Cards and Screens headers
    document.getElementById('lbl-choose-upgrade').innerText = t('chooseUpgrade');
    document.getElementById('btn-skip-upgrade').innerText = t('skip');
    document.getElementById('lbl-shop-title').innerText = t('shop');
    document.getElementById('btn-shop-continue').innerText = t('continueGame');
    document.getElementById('btn-collection-back').innerText = t('backToMenu');
    
    document.getElementById('btn-start-shuffle').innerText = t('startShuffle');
    document.getElementById('btn-go-to-upgrades').innerText = t('proceedToUpgrades');

    document.getElementById('lbl-victory-score').innerText = t('score');
    document.getElementById('btn-victory-menu').innerText = t('backToMenu');

    document.getElementById('lbl-defeat-reason').innerText = t('shuffleFailed');
    document.getElementById('btn-defeat-menu').innerText = t('backToMenu');

    document.getElementById('lbl-vic-stat-played').innerText = t('runsPlayed');
    document.getElementById('lbl-vic-stat-won').innerText = 'Runs Vencidas'; // Runs Won

    if (activeScreen === 'menu') {
        drawMenuBackground();
    }
}

function updateHowToPlayText() {
    const el = document.getElementById('instructions-content');
    if (currentLang === 'pt-BR') {
        el.innerHTML = `
            <p><strong>1. Peças e Valores:</strong> As peças do Tetris são formadas por pares de dominós. Cada quadrado tem um valor de dado de 1 a 6.</p>
            <p><strong>2. Embaralhamentos:</strong> Cada run tem 3 embaralhamentos com metas de pontuação crescentes e peças limitadas.</p>
            <p><strong>3. Pontuação:</strong> Ao completar uma linha horizontal, os dominós com valores iguais adjacentes somam pontos e a linha é eliminada. Pontuação = Chips x Multiplicador.</p>
            <p><strong>4. Melhorias:</strong> Ao final de cada fase, escolha melhorias que modificam as regras do jogo e aumentam seus multiplicadores.</p>
            <p><strong>Novo por aqui?</strong> Toque em <strong>PARTIDA GUIADA</strong> abaixo: uma partida simulada, passo a passo, com peças fixas, mostrando as jogadas, a pontuação e todos os elementos principais.</p>
        `;
    } else {
        el.innerHTML = `
            <p><strong>1. Pieces and Values:</strong> Tetris pieces are formed by domino pairs. Each cell has a die value from 1 to 6.</p>
            <p><strong>2. Shuffles:</strong> Each run has 3 shuffles with increasing score targets and limited pieces.</p>
            <p><strong>3. Scoring:</strong> When a line is cleared, adjacent dominoes with matching values score points and flash. Score = Chips x Mult.</p>
            <p><strong>4. Upgrades:</strong> At the end of each shuffle, pick upgrades that change the rules and boost your multipliers.</p>
            <p><strong>New here?</strong> Tap <strong>GUIDED MATCH</strong> below: a simulated step-by-step match with fixed pieces, showing the moves, the scoring and every main element.</p>
        `;
    }
}

// Botão do modo calmo no menu (persistido em localStorage)
function updateCalmButton() {
    const btn = document.getElementById('btn-calm-toggle');
    if (!btn) return;
    btn.innerText = `${t('calmMode')}: ${calmMode ? t('on') : t('off')}`;
    btn.classList.toggle('calm-active', calmMode);
    btn.setAttribute('aria-pressed', calmMode ? 'true' : 'false');
}

// Button Click Handlers
function initButtonListeners() {
    document.getElementById('btn-start').addEventListener('click', () => {
        startNewRun();
    });
    
    document.getElementById('btn-how-to').addEventListener('click', () => {
        document.getElementById('how-to-modal').classList.add('active');
    });
    
    document.getElementById('btn-close-modal').addEventListener('click', () => {
        document.getElementById('how-to-modal').classList.remove('active');
    });

    const guidedBtn = document.getElementById('btn-guided-mode');
    if (guidedBtn) guidedBtn.addEventListener('click', () => {
        document.getElementById('how-to-modal').classList.remove('active');
        startGuidedMode();
    });
    initGuideControls();

    // Política de privacidade dentro do app (exigência da Play Store):
    // texto offline, coerente com o app real — sem coleta, sem internet.
    const privacyBtn = document.getElementById('btn-privacy');
    if (privacyBtn) privacyBtn.addEventListener('click', () => {
        const en = currentLang === 'en';
        document.getElementById('modal-privacy-title').innerText = en ? 'PRIVACY POLICY' : 'POLÍTICA DE PRIVACIDADE';
        document.getElementById('btn-close-privacy').innerText = en ? 'CLOSE' : 'FECHAR';
        document.getElementById('privacy-content').innerHTML = en
            ? '<p><strong>Dicefall itself does not collect personal data.</strong></p>' +
              '<p>The game has no accounts and no in-app purchases, and no mandatory ads. The only ad is optional: if you choose to watch a rewarded ad for an extra life, Google AdMob may collect device/advertising identifiers, IP address (approximate location), ad interactions and diagnostics for advertising, analytics and fraud prevention, as described in Google\'s policies. If you never tap that option, no ad is shown. The game remains fully playable offline.</p>' +
              '<p>Game statistics and preferences (such as language, calm mode and control layout) are stored only on your device and never leave it. Uninstalling the game deletes this data.</p>' +
              '<p>Developer: Govea Games. Contact: thiago.govea@gmail.com</p>'
            : '<p><strong>O Dicefall em si não coleta dados pessoais.</strong></p>' +
              '<p>O jogo não tem contas nem compras no app, e nenhum anúncio obrigatório. O único anúncio é opcional: se você escolher assistir a um anúncio premiado por uma vida extra, o Google AdMob pode coletar identificadores do dispositivo/de publicidade, endereço IP (localização aproximada), interações com o anúncio e diagnósticos para publicidade, análise e prevenção de fraude, conforme as políticas do Google. Se nunca tocar nessa opção, nenhum anúncio é exibido. O jogo continua totalmente jogável offline.</p>' +
              '<p>Estatísticas de jogo e preferências (como idioma, modo calmo e posição dos controles) ficam salvas apenas no seu aparelho e nunca saem dele. Desinstalar o jogo apaga esses dados.</p>' +
              '<p>Desenvolvedor: Govea Games. Contato: thiago.govea@gmail.com</p>';
        document.getElementById('privacy-modal').classList.add('active');
    });
    const privacyOptions = document.getElementById('btn-privacy-options');
    if (privacyOptions) privacyOptions.addEventListener('click', () => {
        const bridge = rewardedBridge();
        if (bridge && bridge.showPrivacyOptions) bridge.showPrivacyOptions();
    });
    const privacyClose = document.getElementById('btn-close-privacy');
    if (privacyClose) privacyClose.addEventListener('click', () => {
        document.getElementById('privacy-modal').classList.remove('active');
    });
    
    document.getElementById('btn-collection').addEventListener('click', () => {
        showScreen('collection');
    });
    
    document.getElementById('btn-calm-toggle').addEventListener('click', () => {
        calmMode = !calmMode;
        localStorage.setItem('dicefallCalm', calmMode ? '1' : '0');
        updateCalmButton();
    });

    document.getElementById('btn-shop-reroll').addEventListener('click', () => {
        if (runCoins < 1) return;
        runCoins -= 1;
        shopOffers = selectRandomUpgrades(true);
        shopSoldIds = new Set();
        renderShop();
    });

    document.getElementById('btn-shop-continue').addEventListener('click', () => {
        proceedAfterShop();
    });

    document.getElementById('btn-lang-toggle').addEventListener('click', () => {
        currentLang = currentLang === 'pt-BR' ? 'en' : 'pt-BR';
        localStorage.setItem('dicefallLang', currentLang);
        updateLanguageTexts();
    });

    document.getElementById('btn-collection-back').addEventListener('click', () => {
        showScreen('menu');
    });

    document.getElementById('btn-start-shuffle').addEventListener('click', () => {
        showScreen('game');
    });

    document.getElementById('btn-go-to-upgrades').addEventListener('click', () => {
        showScreen('upgradeSelect');
    });

    document.getElementById('btn-skip-upgrade').addEventListener('click', () => {
        proceedAfterUpgrade();
    });

    document.getElementById('btn-victory-menu').addEventListener('click', () => {
        showScreen('menu');
    });

    document.getElementById('btn-defeat-menu').addEventListener('click', () => {
        showScreen('menu');
    });

    const rewardedWatch = document.getElementById('btn-rewarded-watch');
    if (rewardedWatch) rewardedWatch.addEventListener('click', () => {
        const bridge = rewardedBridge();
        if (!bridge || rewardedShowing) return;
        if (!rewardedAdReady) { requestRewardedLoad(); return; } // tentar de novo, nunca botão morto
        rewardedShowing = true;
        rewardedStatus = 'showing';
        updateRewardedOfferUI();
        try { bridge.showRewarded(); }
        catch (e) { rewardedShowing = false; rewardedAdReady = false; rewardedStatus = 'unavailable'; updateRewardedOfferUI(); }
    });
    const rewardedDecline = document.getElementById('btn-rewarded-decline');
    if (rewardedDecline) rewardedDecline.addEventListener('click', () => {
        if (!rewardedPending) return;
        rewardedPending = false;
        updateRewardedOfferUI();
        endRun(false);
    });

    document.getElementById('btn-recycle').addEventListener('click', () => {
        recycleAction();
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
        pauseGame();
    });

    document.getElementById('btn-pause-resume').addEventListener('click', () => {
        resumeGame();
    });

    document.getElementById('btn-pause-restart').addEventListener('click', () => {
        hidePauseOverlay();
        if (guideActive) startGuidedMode(); else startNewRun();
    });

    document.getElementById('btn-pause-menu').addEventListener('click', () => {
        hidePauseOverlay();
        if (guideActive) exitGuidedMode(); else showScreen('menu');
    });

    // Pausa automática ao sair da tela (app em segundo plano/tela apagada):
    // não volta com a peça já caída nem dá para estudar o tabuleiro.
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) pauseGame();
    });
    window.addEventListener('pagehide', () => {
        pauseGame();
    });
}

// Keyboard Input Handler
function initKeyListeners() {
    document.addEventListener('keydown', event => {
        if (activeScreen === 'game' && !isGameOver &&
            (event.code === 'Escape' || event.code === 'KeyP')) {
            event.preventDefault();
            togglePause();
            return;
        }
        if (activeScreen !== 'game' || isPaused || isGameOver || isClearingAnimation) return;

        switch (event.code) {
            case 'ArrowLeft':
            case 'KeyA':
                movePiece(-1);
                break;
            case 'ArrowRight':
            case 'KeyD':
                movePiece(1);
                break;
            case 'ArrowDown':
            case 'KeyS':
                movePieceDown();
                dropCounter = 0; // Prevent instant double-drop
                break;
            case 'ArrowUp':
            case 'KeyW':
                rotatePiece();
                break;
            case 'Space':
                hardDrop();
                break;
            case 'KeyH':
                holdPieceAction();
                break;
        }
    });
}

// Mobile Touch Controls Handler (Floating Drag Pad)
function initMobileControls() {
    const handleTouch = (btnId, action) => {
        const btn = document.getElementById(btnId);
        if (!btn) return;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (activeScreen !== 'game' || isPaused || isGameOver || isClearingAnimation) return;
            action();
        });
    };

    handleTouch('pad-left', () => movePiece(-1));
    handleTouch('pad-right', () => movePiece(1));
    handleTouch('pad-rot-right', () => rotatePiece());
    handleTouch('pad-rot-left', () => rotatePieceReverse());
    handleTouch('pad-up', () => rotatePiece()); // Up arrow rotates (Standard D-Pad mapping)
    handleTouch('pad-down', () => movePieceDown()); // Down arrow soft drops (Standard D-Pad mapping)
    handleTouch('pad-hold', () => holdPieceAction()); // Hold button triggers hold action
    handleTouch('pad-drop', () => hardDrop());
    handleTouch('pad-recycle', () => recycleAction());

    initBoardGestures();
}

// Gestos de deslizar o dedo sobre o tabuleiro, com TRAVA DE EIXO:
// no início do arrasto a direção dominante trava o eixo (histerese:
// ~14px e dominância de 1,7x). Travado na VERTICAL, a coluna fica
// congelada até soltar — deriva lateral durante o slide para baixo
// (ou no flick) não muda a coluna. Travado na HORIZONTAL, o arrasto
// não desce a peça. Diagonal ambígua não move nada até a intenção
// ficar clara; depois de travado, só destrava soltando o dedo.
// Toque curto = girar, flick rápido para baixo = hard drop.
function initBoardGestures() {
    const canvasEl = document.getElementById('board-canvas');
    if (!canvasEl || (canvasEl.dataset && canvasEl.dataset.gesturesReady)) return;
    if (canvasEl.dataset) canvasEl.dataset.gesturesReady = '1';
    let gesture = null;

    const playable = () => activeScreen === 'game' && !isPaused && !isGameOver && !isClearingAnimation && currentPiece;

    canvasEl.addEventListener('pointerdown', (e) => {
        if (!playable()) return;
        e.preventDefault();
        try { canvasEl.setPointerCapture(e.pointerId); } catch (err) {}
        gesture = {
            id: e.pointerId, piece: currentPiece,
            startX: e.clientX, startY: e.clientY,
            lastX: e.clientX, lastY: e.clientY,
            accX: 0, accY: 0, startTime: performance.now(), moved: false,
            axis: null // null = indeciso, 'x' = horizontal, 'y' = vertical
        };
    });

    canvasEl.addEventListener('pointermove', (e) => {
        if (!gesture || e.pointerId !== gesture.id || !playable()) return;
        if (currentPiece !== gesture.piece) { gesture = null; return; }
        e.preventDefault();
        const rect = canvasEl.getBoundingClientRect();
        const cell = Math.max(14, rect.width / COLS);
        gesture.accX += e.clientX - gesture.lastX;
        gesture.accY += e.clientY - gesture.lastY;
        gesture.lastX = e.clientX;
        gesture.lastY = e.clientY;
        const totalX = e.clientX - gesture.startX;
        const totalY = e.clientY - gesture.startY;
        if (Math.abs(totalX) > 10 || Math.abs(totalY) > 10) gesture.moved = true;
        // Trava de eixo com histerese: só decide com deslocamento
        // mínimo e direção claramente dominante; enquanto indeciso,
        // nada se move (diagonal ambígua não causa erro).
        if (!gesture.axis) {
            const ax = Math.abs(totalX), ay = Math.abs(totalY);
            if (Math.max(ax, ay) >= 14 && Math.max(ax, ay) >= Math.min(ax, ay) * 1.7) {
                gesture.axis = ax > ay ? 'x' : 'y';
                // Descarta o acumulado do eixo perdedor: a deriva
                // lateral de um slide vertical nunca vira coluna.
                if (gesture.axis === 'y') gesture.accX = 0; else gesture.accY = 0;
            } else {
                return;
            }
        }
        if (gesture.axis === 'x') {
            gesture.accY = 0; // sem soft drop acidental
            while (Math.abs(gesture.accX) >= cell * 0.6) {
                const dir = gesture.accX > 0 ? 1 : -1;
                movePiece(dir);
                gesture.accX -= dir * cell * 0.6;
            }
        } else {
            gesture.accX = 0; // coluna congelada até soltar
            while (gesture.accY >= cell * 0.7) {
                gesture.accY -= cell * 0.7;
                const before = currentPiece;
                movePieceDown();
                if (currentPiece !== before) { gesture = null; return; }
            }
            if (gesture.accY < -cell) gesture.accY = -cell;
        }
    });

    const endGesture = (e) => {
        if (!gesture || e.pointerId !== gesture.id) return;
        const g = gesture;
        gesture = null;
        if (!playable() || currentPiece !== g.piece) return;
        const dt = Math.max(1, performance.now() - g.startTime);
        const dx = e.clientX - g.startX;
        const dy = e.clientY - g.startY;
        const dist = Math.hypot(dx, dy);
        // Flick: se o gesto travou na vertical, a deriva lateral não
        // importa — hard drop na coluna em que o gesto começou.
        if (dy > 55 && dy / dt > 0.45 && (g.axis === 'y' || (!g.axis && dy > Math.abs(dx) * 1.4))) {
            hardDrop();
        } else if (!g.moved && dist < 14 && dt < 350) {
            rotatePiece();
        }
    };
    canvasEl.addEventListener('pointerup', endGesture);
    canvasEl.addEventListener('pointercancel', () => { gesture = null; });
}

// Pad de controles (v1.4): ancorado na faixa reservada fora do tabuleiro.
// Causa do bug "controles ocupam a tela toda": versões antigas salvavam
// padPosition {x,y} e aplicavam top/left inline; as regras responsivas
// novas forçam bottom/left/transform com !important, mas não o top —
// top inline + bottom forçado esticava o pad de cima a baixo sobre o
// tabuleiro. Correção: migração descarta a posição antiga, o CSS trava
// top:auto/height:auto/max-height e o arrasto só anda na horizontal
// dentro da faixa inferior (retrato), salvo como fração versionada.
const PAD_POS_KEY = 'dicefallPadPosV2';
const PAD_COLLAPSED_KEY = 'dicefallPadCollapsed';
let padFx = null; // 0..1, fração do curso horizontal (retrato)

function applyPadPosition() {
    const pad = document.getElementById('mobile-pad');
    if (!pad) return;
    // Nunca deixar resíduo inline capaz de esticar/cobrir a tela.
    if (pad.style.removeProperty) {
        pad.style.removeProperty('top');
        pad.style.removeProperty('height');
        pad.style.removeProperty('width');
    }
    const portrait = window.innerHeight >= window.innerWidth;
    if (!portrait || padFx === null) {
        if (pad.style.removeProperty) {
            pad.style.removeProperty('--pad-left');
            pad.style.removeProperty('--pad-transform');
        }
        return;
    }
    const padW = pad.offsetWidth || Math.min(window.innerWidth * 0.94, 330);
    const maxX = Math.max(4, window.innerWidth - padW - 4);
    const x = Math.max(4, Math.min(4 + padFx * (maxX - 4), maxX));
    if (pad.style.setProperty) {
        pad.style.setProperty('--pad-left', x + 'px');
        pad.style.setProperty('--pad-transform', 'none');
    }
}

function setPadCollapsed(collapsed, save) {
    if (document.body && document.body.classList) document.body.classList.toggle('pad-collapsed', !!collapsed);
    const showBtn = document.getElementById('btn-pad-show');
    if (showBtn) showBtn.style.display = collapsed ? '' : 'none';
    if (save) {
        try { localStorage.setItem(PAD_COLLAPSED_KEY, collapsed ? '1' : '0'); } catch (e) {}
    }
    applyPadPosition();
}

function initDraggablePad() {
    const pad = document.getElementById('mobile-pad');
    if (!pad) return;
    const handle = pad.querySelector('.pad-handle');

    // Migração: posição antiga (pré-v1.4) é inválida por desenho — descarta.
    try { localStorage.removeItem('padPosition'); } catch (e) {}
    if (pad.removeAttribute) pad.removeAttribute('style');

    // Posição nova: só fração horizontal validada; qualquer lixo volta ao padrão.
    try {
        const raw = localStorage.getItem(PAD_POS_KEY);
        if (raw) {
            const data = JSON.parse(raw);
            if (data && data.v === 2 && Number.isFinite(data.fx) && data.fx >= 0 && data.fx <= 1) {
                padFx = data.fx;
            } else {
                localStorage.removeItem(PAD_POS_KEY);
            }
        }
    } catch (e) {
        padFx = null;
        try { localStorage.removeItem(PAD_POS_KEY); } catch (err) {}
    }

    let collapsed = false;
    try { collapsed = localStorage.getItem(PAD_COLLAPSED_KEY) === '1'; } catch (e) {}
    setPadCollapsed(collapsed, false);

    const hideBtn = document.getElementById('btn-pad-hide');
    if (hideBtn) hideBtn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        setPadCollapsed(true, true);
    });
    const showBtn = document.getElementById('btn-pad-show');
    if (showBtn) showBtn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        setPadCollapsed(false, true);
    });

    // Arrasto: só horizontal, só em retrato, sempre na faixa inferior
    // reservada (bottom fixo no CSS) — impossível cobrir o tabuleiro.
    let dragging = null;
    if (handle) {
        handle.addEventListener('pointerdown', (e) => {
            if (e.target && e.target.id === 'btn-pad-hide') return;
            if (window.innerHeight < window.innerWidth) return; // paisagem: ancorado
            const rect = pad.getBoundingClientRect();
            dragging = { id: e.pointerId, dx: e.clientX - rect.left };
            try { handle.setPointerCapture(e.pointerId); } catch (err) {}
            e.preventDefault();
        });
        handle.addEventListener('pointermove', (e) => {
            if (!dragging || e.pointerId !== dragging.id) return;
            const padW = pad.offsetWidth || 330;
            const maxX = Math.max(4, window.innerWidth - padW - 4);
            const x = Math.max(4, Math.min(e.clientX - dragging.dx, maxX));
            padFx = maxX > 4 ? (x - 4) / (maxX - 4) : 0;
            applyPadPosition();
            e.preventDefault();
        });
        const endDrag = (e) => {
            if (!dragging || e.pointerId !== dragging.id) return;
            dragging = null;
            try {
                localStorage.setItem(PAD_POS_KEY, JSON.stringify({ v: 2, fx: padFx }));
            } catch (err) {}
        };
        handle.addEventListener('pointerup', endDrag);
        handle.addEventListener('pointercancel', endDrag);
    }

    window.addEventListener('resize', applyPadPosition);
    window.addEventListener('orientationchange', () => setTimeout(applyPadPosition, 60));
    applyPadPosition();
}

// Reset Roguelike Run Variables
function resetRunState() {
    runState = {
        bonusChipsPerLine: 0,
        pairBonusChips: 0,
        multPerLine: 0,
        bonusPieces: 0,
        previewCount: 1,
        holdEnabled: false,
        recycleUses: 0,
        recycleUsesLeft: 0,
        bombUses: 0,
        bombUsesLeft: 0,
        transmuteUses: 0,
        transmuteUsesLeft: 0,
        jackpot6: false,
        comboStreak: false,
        comboCount: 0,
        highValueBonus: 0,
        diagonalMatch: false,
        cascadeEnabled: false,
        perfectDominoBonus: 0,
        mirrorBonus: false,
        snakeEyes: false,
        goldenLine: false,
        exponentialMult: false,
        exponentialCount: 0,
        momentumEnabled: false,
        snowballMult: false,
        snowballCount: 0,
        heatChips: 0,
        weightedHigh: false,
        wildChance: 0,
        speedMult: 1,
        addMult: 0,
        multMult: 1,
        activeUpgrades: []
    };
    heldPiece = null;
    hasHeldThisTurn = false;
}

// Start New Run State
function startNewRun() {
    resetRunState();
    runScore = 0;
    runCoins = 0;
    lastCoinsEarned = 0;
    rewardedUsedThisRun = 0;
    rewardedPending = false;
    rewardedBonusPieces = 0;
    currentShuffle = 0;
    
    showScreen('shuffleIntro');
}

// Render Shuffle Result dramatic elements
function showShuffleResult() {
    const s = SHUFFLES[currentShuffle];
    document.getElementById('result-title').innerText = t('shufflePassed');
    
    const detailsEl = document.getElementById('result-details');
    if (currentLang === 'pt-BR') {
        detailsEl.innerText = `Pontuação: ${shuffleScore} / Meta: ${s.target}`;
    } else {
        detailsEl.innerText = `Score: ${shuffleScore} / Target: ${s.target}`;
    }
    const coinsEl = document.getElementById('result-coins');
    if (coinsEl) coinsEl.innerText = t('coinsEarned', lastCoinsEarned);
}

// Render Shuffle Intro dramatic elements
function showShuffleIntro() {
    const s = SHUFFLES[currentShuffle];
    const shuffleName = currentLang === 'pt-BR' ? LANG['pt-BR'][s.key] : LANG['en'][s.key];
    
    document.getElementById('intro-shuffle-title').innerText = shuffleName;
    document.getElementById('intro-shuffle-target').innerText = t('shuffleTarget', s.target);
    document.getElementById('intro-shuffle-pieces').innerText = t('shufflePieces', s.pieces + runState.bonusPieces);
    const bossEl = document.getElementById('intro-boss-warning');
    if (bossEl) {
        bossEl.innerText = t('bossLockedLine');
        bossEl.style.display = currentShuffle === 2 ? 'block' : 'none';
    }
}

// Start Shuffle Gameplay
function startShuffleGameplay() {
    resetBoard();
    shuffleScore = 0;
    rewardedBonusPieces = 0;
    piecesRemaining = SHUFFLES[currentShuffle].pieces + runState.bonusPieces;
    
    runState.recycleUsesLeft = runState.recycleUses;
    runState.bombUsesLeft = runState.bombUses;
    runState.transmuteUsesLeft = runState.transmuteUses;
    
    heldPiece = null;
    hasHeldThisTurn = false;
    
    isPaused = false;
    hidePauseOverlay();
    isGameOver = false;
    isClearingAnimation = false;
    matchingCells = [];
    matchingPairs = [];
    cascadeChain = 0;
    rowsToClear = [];
    particles = [];
    
    dropInterval = Math.max(100, 800 / runState.speedMult);
    
    updateHUD();
    updateRecycleButton();
    updateHoldUI();
    
    nextPieces = [generatePiece(), generatePiece(), generatePiece()];
    spawnPiece();
    
    lastTime = performance.now();
    requestAnimationFrame(update);
}

// Pad scores with leading zeros
function padZero(num, size) {
    let s = num + "";
    while (s.length < size) s = "0" + s;
    return s;
}

// Update Game Interface (HUD)
function formatScoreHTML(score) {
    const str = padZero(score, 6);
    let firstNonZeroIndex = str.indexOf(str.split('').find(c => c !== '0'));
    if (firstNonZeroIndex === -1) {
        return `<span class="digit-dim">${str.substring(0, 5)}</span><span class="digit-active">0</span>`;
    } else if (firstNonZeroIndex === 0) {
        return `<span class="digit-active">${str}</span>`;
    } else {
        return `<span class="digit-dim">${str.substring(0, firstNonZeroIndex)}</span><span class="digit-active">${str.substring(firstNonZeroIndex)}</span>`;
    }
}

function updateHUD() {
    document.getElementById('val-score').innerHTML = formatScoreHTML(shuffleScore);
    document.getElementById('val-target').innerText = SHUFFLES[currentShuffle].target;
    
    const totalPieces = SHUFFLES[currentShuffle].pieces + (runState.bonusPieces || 0) + rewardedBonusPieces;
    // Sem espaços ao redor da barra: "30/30" cabe no campo em retrato
    // mesmo com fonte fallback mais larga que a JetBrains Mono.
    document.getElementById('val-pieces').innerText = (typeof guideActive !== 'undefined' && guideActive)
        ? `${piecesRemaining}` : `${piecesRemaining}/${totalPieces}`;

    const totalMult = (1 + runState.addMult) * runState.multMult;
    document.getElementById('val-mult').innerText =
        (totalMult >= 100 ? Math.round(totalMult) : totalMult.toFixed(1)) + 'x';
    
    // Target progress bar and percentage text
    const progress = Math.min(100, (shuffleScore / SHUFFLES[currentShuffle].target) * 100);
    const pctValue = Math.min(999, Math.floor((shuffleScore / SHUFFLES[currentShuffle].target) * 100));
    const pctElement = document.getElementById('val-target-pct');
    if (pctElement) pctElement.innerText = `${pctValue}%`;
    document.getElementById('target-progress').style.width = `${progress}%`;
    
    // Active Upgrades HUD Badges
    const activeList = document.getElementById('active-upgrades-list');
    activeList.innerHTML = '';
    runState.activeUpgrades.forEach(id => {
        const upgrade = ALL_UPGRADES.find(u => u.id === id);
        if (upgrade) {
            const badge = document.createElement('span');
            badge.className = `hud-upgrade-badge tier-${upgrade.tier}`;
            badge.title = upgrade.name[currentLang] || upgrade.name['pt-BR'];
            badge.innerText = upgrade.icon;
            activeList.appendChild(badge);
        }
    });
}

function updateRecycleButton() {
    const btn = document.getElementById('btn-recycle');
    const mobBtn = document.getElementById('pad-recycle');
    const count = runState.recycleUsesLeft;
    
    if (count > 0) {
        btn.style.display = 'block';
        btn.innerText = `♻️ ${t('recycle')} (${count})`;
        if (mobBtn) {
            mobBtn.style.display = 'block';
            mobBtn.innerText = `♻️ (${count})`;
        }
    } else {
        btn.style.display = 'none';
        if (mobBtn) {
            mobBtn.style.display = 'none';
        }
    }
}

function updateHoldUI() {
    const panel = document.getElementById('hold-panel');
    const padHold = document.getElementById('pad-hold');
    if (!panel) return;
    
    if (runState.holdEnabled) {
        panel.style.display = 'block';
        if (padHold) padHold.style.display = 'flex';
        drawHeldPiece();
    } else {
        panel.style.display = 'none';
        if (padHold) padHold.style.display = 'none';
    }
}

// Swaps current falling piece with held storage slot
function holdPieceAction() {
    if (!runState.holdEnabled || hasHeldThisTurn || isPaused || isGameOver || isClearingAnimation) return;
    
    hasHeldThisTurn = true;
    const currentType = currentPiece.type;
    
    // Reset falling piece and rotation to fresh spawn
    const newHold = generatePieceOfType(currentType);
    
    if (heldPiece === null) {
        heldPiece = newHold;
        currentPiece = nextPieces.shift();
        nextPieces.push(generatePiece());
    } else {
        const temp = heldPiece;
        heldPiece = newHold;
        currentPiece = temp;
    }
    
    currentPiece.x = Math.floor((COLS - currentPiece.matrix[0].length) / 2);
    currentPiece.y = 0;
    
    updateNextPieceUI();
    updateHoldUI();
}

function recycleAction() {
    if (runState.recycleUsesLeft <= 0 || isPaused || isGameOver || isClearingAnimation) return;
    
    runState.recycleUsesLeft--;
    currentPiece = nextPieces.shift();
    nextPieces.push(generatePiece());
    
    currentPiece.x = Math.floor((COLS - currentPiece.matrix[0].length) / 2);
    currentPiece.y = 0;
    
    updateNextPieceUI();
    updateRecycleButton();
    
    if (checkCollision(currentPiece, 0, 0)) {
        endRun(false);
    }
}

// Generate piece helper for specific shapes (Hold)
function generatePieceOfType(type) {
    const shape = SHAPES[type];
    const dominoAId = 'dom_' + Math.random().toString(36).substr(2, 9);
    const dominoBId = 'dom_' + Math.random().toString(36).substr(2, 9);
    
    const valA1 = Math.floor(Math.random() * 6) + 1;
    const valA2 = Math.floor(Math.random() * 6) + 1;
    const valB1 = Math.floor(Math.random() * 6) + 1;
    const valB2 = Math.floor(Math.random() * 6) + 1;

    // Curinga (wild_piece): chance de um bloco da peça ser curinga (★),
    // combinando com qualquer valor adjacente.
    const wildIndex = (runState.wildChance > 0 && Math.random() < runState.wildChance)
        ? Math.floor(Math.random() * 4)
        : -1;

    let blockCount = 0;
    const matrix = [];
    
    for (let r = 0; r < shape.length; r++) {
        matrix[r] = [];
        for (let c = 0; c < shape[r].length; c++) {
            if (shape[r][c] === 1) {
                const isDominoA = blockCount < 2;
                matrix[r][c] = {
                    val: blockCount === wildIndex ? 0 : (isDominoA ? (blockCount === 0 ? valA1 : valA2) : (blockCount === 2 ? valB1 : valB2)),
                    wild: blockCount === wildIndex,
                    dom: isDominoA ? dominoAId : dominoBId,
                    color: isDominoA ? '#ffffff' : '#e0e0e0',
                    match: false,
                    flash: false
                };
                blockCount++;
            } else {
                matrix[r][c] = null;
            }
        }
    }
    
    return {
        matrix: matrix,
        x: 0,
        y: 0,
        type: type
    };
}

// Piece Class constructor (Randomized domino tetris values)
function generatePiece() {
    const keys = Object.keys(SHAPES);
    const type = keys[Math.floor(Math.random() * keys.length)];
    return generatePieceOfType(type);
}

// Spawn falling piece
function spawnPiece() {
    if (typeof guideActive !== 'undefined' && guideActive) {
        // Guia: fila fixa, sem estatísticas e sem fim de embaralhamento.
        if (guidePendingClear) { guidePendingClear = false; guideAdvance(); return; }
        if (piecesRemaining > 0) piecesRemaining--;
        hasHeldThisTurn = false;
        currentPiece = nextPieces.shift() || guidePiece('O', [5, 3, 5, 3]);
        nextPieces.push(guidePiece('T', [4, 4, 2, 2]));
        currentPiece.x = Math.floor((COLS - currentPiece.matrix[0].length) / 2);
        currentPiece.y = 0;
        updateNextPieceUI();
        updateHUD();
        renderGuideBar();
        return;
    }
    if (piecesRemaining <= 0) {
        checkShuffleEnd();
        return;
    }

    piecesRemaining--;
    playerStats.totalPiecesPlaced++;
    saveStats();
    
    hasHeldThisTurn = false;
    currentPiece = nextPieces.shift();
    nextPieces.push(generatePiece());
    
    currentPiece.x = Math.floor((COLS - currentPiece.matrix[0].length) / 2);
    currentPiece.y = 0;
    
    updateNextPieceUI();
    updateHUD();
    
    // Check if new piece immediately collides (Game Over)
    if (checkCollision(currentPiece, 0, 0)) {
        endRun(false);
    }
}

// Canvas drawers for piece previews
function drawPreviewOnCanvas(canvasEl, ctxEl, piece) {
    const cw = canvasEl.width;
    const ch = canvasEl.height;
    ctxEl.clearRect(0, 0, cw, ch);

    if (!piece) return;

    const matrix = piece.matrix;
    const numRows = matrix.length;

    let minR = numRows, maxR = -1, minC = Infinity, maxC = -1;
    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== null) {
                if (r < minR) minR = r;
                if (r > maxR) maxR = r;
                if (c < minC) minC = c;
                if (c > maxC) maxC = c;
            }
        }
    }

    if (maxR === -1) return;

    const pCols = maxC - minC + 1;
    const pRows = maxR - minR + 1;
    const blockSize = BLOCK_SIZE;

    const startX = Math.floor((cw - pCols * blockSize) / 2);
    const startY = Math.floor((ch - pRows * blockSize) / 2);

    // Draw background grid lines (retro)
    ctxEl.strokeStyle = '#1e1e1e';
    ctxEl.lineWidth = 1;
    for (let x = 0; x <= pCols; x++) {
        ctxEl.beginPath();
        ctxEl.moveTo(startX + x * blockSize, startY);
        ctxEl.lineTo(startX + x * blockSize, startY + pRows * blockSize);
        ctxEl.stroke();
    }
    for (let y = 0; y <= pRows; y++) {
        ctxEl.beginPath();
        ctxEl.moveTo(startX, startY + y * blockSize);
        ctxEl.lineTo(startX + pCols * blockSize, startY + y * blockSize);
        ctxEl.stroke();
    }

    // Draw cells
    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            const cell = matrix[r][c];
            if (cell !== null) {
                const drawC = c - minC;
                const drawR = r - minR;
                const px = startX + drawC * blockSize;
                const py = startY + drawR * blockSize;

                ctxEl.fillStyle = '#ffffff';
                ctxEl.font = cell.wild ? `${blockSize - 8}px "Silkscreen", sans-serif` : `${blockSize - 2}px Dicier`;
                ctxEl.textAlign = 'center';
                ctxEl.textBaseline = 'middle';
                ctxEl.fillText(cell.wild ? '★' : cell.val.toString(), px + blockSize / 2, py + blockSize / 2);
            }
        }
    }

    // Draw outlines
    ctxEl.strokeStyle = '#ffffff';
    ctxEl.lineWidth = 1.5;

    const blocks = [];
    for (let r = 0; r < numRows; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== null) {
                blocks.push({ r, c, cell: matrix[r][c] });
            }
        }
    }

    for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
            const b1 = blocks[i];
            const b2 = blocks[j];

            if (b1.cell.dom === b2.cell.dom) {
                const dc1 = b1.c - minC, dr1 = b1.r - minR;
                const dc2 = b2.c - minC, dr2 = b2.r - minR;
                const px1 = startX + dc1 * blockSize;
                const py1 = startY + dr1 * blockSize;
                const px2 = startX + dc2 * blockSize;
                const py2 = startY + dr2 * blockSize;

                if (dr1 === dr2 && Math.abs(dc1 - dc2) === 1) {
                    const leftPx = Math.min(px1, px2);
                    ctxEl.strokeRect(leftPx + 1, py1 + 1, blockSize * 2 - 2, blockSize - 2);
                } else if (dc1 === dc2 && Math.abs(dr1 - dr2) === 1) {
                    const topPy = Math.min(py1, py2);
                    ctxEl.strokeRect(px1 + 1, topPy + 1, blockSize - 2, blockSize * 2 - 2);
                }
            }
        }
    }
}

// Update Next Piece previews depending on BINOCULO/TELESCOPIO upgrades
function updateNextPieceUI() {
    if (!nextCanvas || !nextCtx) return;
    
    // Preview 1 (default)
    drawPreviewOnCanvas(nextCanvas, nextCtx, nextPieces[0]);

    // Preview 2 (Binóculo)
    if (runState.previewCount >= 2) {
        nextCanvas2.style.display = 'block';
        drawPreviewOnCanvas(nextCanvas2, nextCtx2, nextPieces[1]);
    } else {
        nextCanvas2.style.display = 'none';
    }

    // Preview 3 (Telescópio)
    if (runState.previewCount >= 3) {
        nextCanvas3.style.display = 'block';
        drawPreviewOnCanvas(nextCanvas3, nextCtx3, nextPieces[2]);
    } else {
        nextCanvas3.style.display = 'none';
    }
}

function drawHeldPiece() {
    if (!holdCanvas || !holdCtx) return;
    drawPreviewOnCanvas(holdCanvas, holdCtx, heldPiece);
}

// Movement left/right
function movePiece(dir) {
    currentPiece.x += dir;
    if (checkCollision(currentPiece, 0, 0)) {
        currentPiece.x -= dir; // Revert
    }
    if (typeof guideActive !== 'undefined' && guideActive) guideCheckProgress();
}

// Soft drop logic
function movePieceDown() {
    currentPiece.y += 1;
    if (checkCollision(currentPiece, 0, 0)) {
        currentPiece.y -= 1; // Revert
        if (typeof guideActive !== 'undefined' && guideActive && !guideCanLock()) {
            guideHint();
            return false; // bloqueio gentil: não pousa fora do passo
        }
        if (typeof guideActive !== 'undefined' && guideActive) guidePendingClear = true;
        mergePiece();
        checkCompletedLines();
        return false;
    }
    return true;
}

// Hard drop (drop instantly to bottom)
function hardDrop() {
    if (typeof guideActive !== 'undefined' && guideActive && !guideCanLock()) {
        guideHint();
        return;
    }
    while (movePieceDown()) {
        // Drop until collision
    }
    screenShakeTime = 5; // Drop screen shake
}

// Rotate Piece Matrix (90 deg clockwise)
function rotatePiece() {
    const matrix = currentPiece.matrix;
    const N = matrix.length;
    const rotated = Array(N).fill(null).map(() => Array(N).fill(null));
    
    for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
            rotated[c][N - 1 - r] = matrix[r][c];
        }
    }
    
    applyRotatedMatrix(rotated);
    if (typeof guideActive !== 'undefined' && guideActive) { guideRotated = true; guideCheckProgress(); }
}

// Rotate Piece Matrix (90 deg counter-clockwise / Reverse Rotation)
function rotatePieceReverse() {
    const matrix = currentPiece.matrix;
    const N = matrix.length;
    const rotated = Array(N).fill(null).map(() => Array(N).fill(null));
    
    for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
            rotated[N - 1 - c][r] = matrix[r][c];
        }
    }
    
    applyRotatedMatrix(rotated);
}

function applyRotatedMatrix(rotated) {
    const originalMatrix = currentPiece.matrix;
    const originalX = currentPiece.x;
    currentPiece.matrix = rotated;
    
    // Wall kick
    let shift = 0;
    while (checkCollision(currentPiece, 0, 0) && Math.abs(shift) < 3) {
        shift = shift >= 0 ? -shift - 1 : -shift; // 0, -1, 1, -2, 2
        currentPiece.x = originalX + shift;
    }
    
    if (checkCollision(currentPiece, 0, 0)) {
        currentPiece.matrix = originalMatrix;
        currentPiece.x = originalX;
    }
}

// Check if piece matrix collides with grid or walls
function checkCollision(piece, offsetX, offsetY, matrix = piece.matrix) {
    for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
            if (matrix[r][c] !== null) {
                const boardX = piece.x + c + offsetX;
                const boardY = piece.y + r + offsetY;
                
                if (boardX < 0 || boardX >= COLS || boardY >= ROWS) {
                    return true;
                }
                
                if (boardY >= 0 && board[boardY][boardX] !== null) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Lock piece into board
function mergePiece() {
    for (let r = 0; r < currentPiece.matrix.length; r++) {
        for (let c = 0; c < currentPiece.matrix[r].length; c++) {
            const cell = currentPiece.matrix[r][c];
            if (cell !== null) {
                const boardX = currentPiece.x + c;
                const boardY = currentPiece.y + r;
                if (boardY >= 0) {
                    board[boardY][boardX] = {
                        val: cell.val,
                        wild: !!cell.wild,
                        dom: cell.dom,
                        color: cell.color,
                        match: false,
                        flash: false
                    };
                }
            }
        }
    }
}

// Identify completed lines and search for adjacent matching values
function checkCompletedLines() {
    rowsToClear = [];
    for (let r = ROWS - 1; r >= 0; r--) {
        let isFull = true;
        for (let c = 0; c < COLS; c++) {
            if (board[r][c] === null) {
                isFull = false;
                break;
            }
        }
        if (isFull) {
            rowsToClear.push(r);
        }
    }
    
    if (rowsToClear.length > 0) {
        findAdjacentMatches();

        // Chefão do embaralhamento final: linha completa sem elo fica
        // travada. Só limpam as linhas que participam de algum elo
        // (um elo vertical com linha cheia vizinha destrava as duas).
        if (currentShuffle === 2) {
            const linkedRows = new Set();
            for (const pair of matchingPairs) {
                if (rowsToClear.includes(pair.a.r)) linkedRows.add(pair.a.r);
                if (rowsToClear.includes(pair.b.r)) linkedRows.add(pair.b.r);
            }
            rowsToClear = rowsToClear.filter(r => linkedRows.has(r));
            if (rowsToClear.length === 0) {
                matchingCells = [];
                matchingPairs = [];
                spawnPiece();
                return;
            }
            findAdjacentMatches();
        }
        
        if (matchingCells.length > 0) {
            isClearingAnimation = true;
            clearAnimationTimer = CLEAR_ANIMATION_DURATION;
            screenShakeTime = SCREEN_SHAKE_DURATION;
        } else {
            clearRows();
            afterClear();
        }
    } else {
        spawnPiece();
    }
}

// Find adjacent cells with same values that touch completed lines
function findAdjacentMatches() {
    matchingCells = [];
    matchingPairs = [];
    const matchedKeys = new Set();
    const rowsSet = new Set(rowsToClear);
    
    const dirs = [
        [0, 1],  // right
        [1, 0]   // down
    ];

    if (runState.diagonalMatch) {
        dirs.push([1, 1]);   // down-right
        dirs.push([1, -1]);  // down-left
    }
    
    for (const r of rowsSet) {
        for (let c = 0; c < COLS; c++) {
            const cell = board[r][c];
            if (cell === null) continue;
            
            for (const [dr, dc] of dirs) {
                const nr = r + dr;
                const nc = c + dc;
                
                if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
                if (!rowsSet.has(nr) && !runState.diagonalMatch) continue; // standard checks touching rows only
                
                const neighbor = board[nr][nc];
                if (neighbor === null) continue;
                
                if (cell.val === neighbor.val || cell.wild || neighbor.wild) {
                    const key = `${r},${c}-${nr},${nc}`;
                    if (!matchedKeys.has(key)) {
                        matchedKeys.add(key);
                        matchingPairs.push({ a: { r, c }, b: { r: nr, c: nc } });
                        
                        matchingCells.push({ r, c });
                        matchingCells.push({ r: nr, c: nc });
                        
                        board[r][c].match = true;
                        board[nr][nc].match = true;
                    }
                }
            }
        }
    }
    
    // Save unique pairs for stats
    if (runState.diagonalMatch && !(typeof guideActive !== 'undefined' && guideActive)) {
        playerStats.totalDiagonals += matchedKeys.size;
    }
}

// Clear completed lines and apply Roguelike Chips * Mult formula
function clearRows() {
    rowsToClear.sort((a,b) => b-a);
    
    let baseChips = 0;
    const seenCells = new Set();
    
    // Um bloco curinga pontua o maior valor com o qual combinou
    const wildValues = new Map();
    for (const pair of matchingPairs) {
        const cellA = board[pair.a.r][pair.a.c];
        const cellB = board[pair.b.r][pair.b.c];
        if (cellA && cellA.wild && cellB && !cellB.wild) {
            const key = `${pair.a.r},${pair.a.c}`;
            wildValues.set(key, Math.max(wildValues.get(key) || 0, cellB.val));
        }
        if (cellB && cellB.wild && cellA && !cellA.wild) {
            const key = `${pair.b.r},${pair.b.c}`;
            wildValues.set(key, Math.max(wildValues.get(key) || 0, cellA.val));
        }
    }

    // Filter duplicates and collect dice sum
    for (const cell of matchingCells) {
        const key = `${cell.r},${cell.c}`;
        if (!seenCells.has(key)) {
            seenCells.add(key);
            const boardCell = board[cell.r][cell.c];
            const val = boardCell.wild ? (wildValues.get(key) || 0) : boardCell.val;
            baseChips += val;
            
            // Stats check for 6-6 matches
            if (val === 6) {
                // If adjacent cell is also 6, count as a 6-6 pair
                // (approximation handled on cell scan)
            }
            
            spawnExplosion(cell.c, cell.r, val, true);
        }
    }

    // Recalculate actual 6-6 pairs for stats & jackpot
    let sixSixPairs = 0;
    const rowsSet = new Set(rowsToClear);
    const checkedKeys = new Set();
    
    for (const r of rowsSet) {
        for (let c = 0; c < COLS; c++) {
            const cell = board[r][c];
            if (cell && cell.val === 6) {
                // check right and down
                const checks = [[0,1],[1,0]];
                if (runState.diagonalMatch) checks.push([1,1],[1,-1]);
                for (const [dr, dc] of checks) {
                    const nr = r+dr, nc = c+dc;
                    if (nr>=0 && nr<ROWS && nc>=0 && nc<COLS) {
                        const neighbor = board[nr][nc];
                        if (neighbor && neighbor.val === 6) {
                            const key = `${r},${c}-${nr},${nc}`;
                            if (!checkedKeys.has(key)) {
                                checkedKeys.add(key);
                                sixSixPairs++;
                            }
                        }
                    }
                }
            }
        }
    }
    if (!(typeof guideActive !== 'undefined' && guideActive)) playerStats.total6Pairs += sixSixPairs;

    // Apply Upgrades Chips / Mult modifiers
    let jackpotBonus = (runState.jackpot6 && sixSixPairs > 0) ? (sixSixPairs * 10) : 0;
    let highValueDiceCount = 0;
    for (const cell of matchingCells) {
        const val = board[cell.r][cell.c].val;
        if (val >= 5) highValueDiceCount++;
    }
    let highValueBonusChips = highValueDiceCount * runState.highValueBonus;

    // Dominó Perfeito: as duas metades do mesmo dominó com valores
    // iguais dentro das linhas limpas valem o bônus cada uma.
    let perfectDominoPairs = 0;
    if (runState.perfectDominoBonus > 0) {
        for (const r of rowsSet) {
            for (let c = 0; c < COLS; c++) {
                const cell = board[r][c];
                if (!cell || cell.wild) continue;
                for (const [dr, dc] of [[0, 1], [1, 0]]) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr >= ROWS || nc >= COLS || !rowsSet.has(nr)) continue;
                    const neighbor = board[nr][nc];
                    if (neighbor && !neighbor.wild && neighbor.dom === cell.dom && neighbor.val === cell.val) {
                        perfectDominoPairs++;
                    }
                }
            }
        }
    }
    const perfectDominoChips = perfectDominoPairs * runState.perfectDominoBonus;

    // Chips x Mult formula
    // totalPairs conta TODOS os pares iguais adjacentes (antes usava
    // checkedKeys, que só contava pares 6-6, subestimando o Par Premiado).
    let totalPairs = matchingPairs.length;
    let chips = baseChips + (totalPairs * runState.pairBonusChips) + jackpotBonus + highValueBonusChips + perfectDominoChips + (runState.bonusChipsPerLine * rowsToClear.length);
    // Cascata: cada limpeza em cadeia soma +0.5 de Mult
    let totalMult = (1 + runState.addMult + (runState.multPerLine * rowsToClear.length) + (cascadeChain * 0.5)) * runState.multMult;
    
    let points = Math.floor(chips * totalMult);
    
    if (points > 0) {
        shuffleScore += points;
        runScore += points;
        
        // Spawn floating text chips x mult particle
        const centerCol = Math.floor(COLS / 2);
        const centerRow = rowsToClear[Math.floor(rowsToClear.length / 2)] || Math.floor(ROWS / 2);
        particles.push({
            type: 'text',
            x: centerCol * BLOCK_SIZE + BLOCK_SIZE / 2,
            y: centerRow * BLOCK_SIZE + BLOCK_SIZE / 2,
            vx: 0,
            vy: -1.5,
            text: `${chips} × ${totalMult.toFixed(1)} = +${points}`,
            life: 60,
            maxLife: 60,
            color: '#ffffff' // texto de pontuação em branco (preto e branco)
        });
    }

    if (!(typeof guideActive !== 'undefined' && guideActive)) {
        playerStats.totalLinesCleared += rowsToClear.length;
        if (rowsToClear.length > playerStats.maxComboInLine) {
            playerStats.maxComboInLine = rowsToClear.length;
        }
    }
    saveStats();
    
    // Speed increases with level (lines completed / 10)
    const level = Math.floor(playerStats.totalLinesCleared / 10) + 1;
    dropInterval = Math.max(100, (800 - (level - 1) * 70) / runState.speedMult);
    
    updateHUD();
    
    // Remove lines from board
    for (const r of rowsToClear) {
        board.splice(r, 1);
        const newRow = Array(COLS).fill(null);
        board.unshift(newRow);
        
        for (let i = 0; i < rowsToClear.length; i++) {
            if (rowsToClear[i] < r) {
                rowsToClear[i]++;
            }
        }
    }
    
    matchingCells = [];
    rowsToClear = [];
}

// Cascata: compacta cada coluna para baixo depois de limpar linhas,
// podendo formar novas linhas completas que pontuam em cadeia.
function applyCascadeGravity() {
    for (let c = 0; c < COLS; c++) {
        let writeRow = ROWS - 1;
        for (let r = ROWS - 1; r >= 0; r--) {
            if (board[r][c] !== null) {
                const cell = board[r][c];
                board[r][c] = null;
                board[writeRow][c] = cell;
                writeRow--;
            }
        }
    }
    for (let r = 0; r < ROWS; r++) {
        if (board[r].every(cell => cell !== null)) return true;
    }
    return false;
}

// Depois de limpar linhas: com Cascata, verifica novas combinações
// antes de spawnar a próxima peça.
function afterClear() {
    if (runState.cascadeEnabled && applyCascadeGravity()) {
        cascadeChain++;
        checkCompletedLines();
        return;
    }
    cascadeChain = 0;
    spawnPiece();
}

// Check if shuffle ends (either win or lose)
function checkShuffleEnd() {
    if (typeof guideActive !== 'undefined' && guideActive) return;
    isGameOver = true;
    const s = SHUFFLES[currentShuffle];
    
    if (shuffleScore >= s.target) {
        // Target met! Save stats.
        if (shuffleScore > playerStats.bestShuffleScore) {
            playerStats.bestShuffleScore = shuffleScore;
        }
        playerStats.totalScore += shuffleScore;
        saveStats();
        
        if (currentShuffle === 2) {
            // Passed Final Shuffle! Victory.
            endRun(true);
        } else {
            // Moedas da lojinha: base 4 + 1 a cada 20 pts acima da meta
            lastCoinsEarned = 4 + Math.floor((shuffleScore - s.target) / 20);
            runCoins += lastCoinsEarned;
            // Passed Small or Big. Show results screen.
            showScreen('shuffleResult');
        }
    } else if (canOfferRewarded()) {
        // Vida extra opt-in: oferta antes de encerrar a run
        // (estatísticas só contam se ele recusar ou falhar de novo).
        rewardedPending = true;
        try { rewardedAdReady = !!rewardedBridge().isReady(); } catch (e) { rewardedAdReady = false; }
        rewardedStatus = rewardedAdReady ? 'ready' : 'loading';
        showScreen('runFailed');
        updateRewardedOfferUI();
        if (!rewardedAdReady) requestRewardedLoad(); // preload/retry imediato ao ofertar
        startRewardedPolling(); // status mesmo se um callback se perder
    } else {
        // Failed target score. Run ended.
        endRun(false);
    }
}

function proceedAfterUpgrade() {
    // Depois da melhoria grátis, passa pela lojinha com moedas
    showScreen('shop');
}

function proceedAfterShop() {
    currentShuffle++;
    showScreen('shuffleIntro');
}

// Lojinha entre embaralhamentos: 3 ofertas, preço por tier,
// reroll por 1 moeda, pode comprar mais de uma com saldo.
function renderShop() {
    document.getElementById('shop-balance').innerText = `${t('coins')}: ${runCoins}`;
    document.getElementById('btn-shop-reroll').innerText = `${t('reroll')} (1)`;
    const container = document.getElementById('shop-cards-container');
    container.innerHTML = '';

    shopOffers.forEach(upgrade => {
        const price = SHOP_PRICES[upgrade.tier] || 3;
        const sold = shopSoldIds.has(upgrade.id);
        const affordable = runCoins >= price;
        const card = document.createElement('div');
        card.className = `upgrade-card tier-${upgrade.tier}` + (sold ? ' sold' : '') + (!sold && !affordable ? ' cant-afford' : '');
        const nameText = upgrade.name[currentLang] || upgrade.name['pt-BR'];
        const descText = upgrade.desc[currentLang] || upgrade.desc['pt-BR'];
        card.innerHTML = `
            <div class="card-tier-label">${upgrade.tier.toUpperCase()}</div>
            <div class="card-icon">${upgrade.icon}</div>
            <h3 class="card-name">${nameText}</h3>
            <p class="card-desc">${descText}</p>
            <div class="card-price">${sold ? t('sold') : (affordable ? `${price} ${t('coins')}` : t('notEnoughCoins'))}</div>
        `;
        card.addEventListener('click', () => {
            if (shopSoldIds.has(upgrade.id) || runCoins < price) return;
            runCoins -= price;
            shopSoldIds.add(upgrade.id);
            applyUpgrade(upgrade);
            renderShop();
        });
        container.appendChild(card);
    });
}

function endRun(victory) {
    if (typeof guideActive !== 'undefined' && guideActive) return;
    isGameOver = true;
    playerStats.runsPlayed++;
    
    if (runScore > playerStats.bestRunScore) {
        playerStats.bestRunScore = runScore;
    }
    playerStats.totalScore += shuffleScore;
    
    if (victory) {
        playerStats.runsWon++;
        playerStats.consecutiveWins++;
        if (playerStats.consecutiveWins > playerStats.maxConsecutiveWins) {
            playerStats.maxConsecutiveWins = playerStats.consecutiveWins;
        }
        showScreen('runComplete');
    } else {
        playerStats.consecutiveWins = 0;
        showScreen('runFailed');
    }
    saveStats();
}

// Render dynamic upgrade selection cards
function renderUpgradeCards(upgrades) {
    const container = document.getElementById('upgrade-cards-container');
    container.innerHTML = '';

    if (upgrades.length === 0) {
        // Fallback skip
        proceedAfterUpgrade();
        return;
    }
    
    upgrades.forEach(upgrade => {
        const card = document.createElement('div');
        card.className = `upgrade-card tier-${upgrade.tier}`;
        
        const nameText = upgrade.name[currentLang] || upgrade.name['pt-BR'];
        const descText = upgrade.desc[currentLang] || upgrade.desc['pt-BR'];
        
        card.innerHTML = `
            <div class="card-tier-label">${upgrade.tier.toUpperCase()}</div>
            <div class="card-icon">${upgrade.icon}</div>
            <h3 class="card-name">${nameText}</h3>
            <p class="card-desc">${descText}</p>
        `;
        
        card.addEventListener('click', () => {
            applyUpgrade(upgrade);
            proceedAfterUpgrade();
        });
        
        container.appendChild(card);
    });
}

function applyUpgrade(upgrade) {
    runState.activeUpgrades.push(upgrade.id);
    if (upgrade.effect) {
        upgrade.effect(runState);
    }
}

// Render locked / unlocked collection screen
function renderCollection() {
    const unlockedCount = getUnlockedUpgradesCount();
    const totalCount = ALL_UPGRADES.length;
    
    document.getElementById('collection-progress-text').innerText = t('unlockedCount', unlockedCount, totalCount);
    const pct = (unlockedCount / totalCount) * 100;
    document.getElementById('collection-progress-bar').style.width = `${pct}%`;
    
    const grid = document.getElementById('collection-grid');
    grid.innerHTML = '';
    
    ALL_UPGRADES.forEach(upgrade => {
        const card = document.createElement('div');
        const unlocked = isUpgradeUnlocked(upgrade);
        
        if (unlocked) {
            card.className = `collection-card tier-${upgrade.tier}`;
            const nameText = upgrade.name[currentLang] || upgrade.name['pt-BR'];
            const descText = upgrade.desc[currentLang] || upgrade.desc['pt-BR'];
            card.innerHTML = `
                <div class="card-tier-label">${upgrade.tier.toUpperCase()}</div>
                <div class="card-icon">${upgrade.icon}</div>
                <h4 class="card-name">${nameText}</h4>
                <p class="card-desc">${descText}</p>
            `;
        } else {
            card.className = 'collection-card locked-card';
            const reqText = upgrade.unlock.desc[currentLang] || upgrade.unlock.desc['pt-BR'];
            card.innerHTML = `
                <div class="card-icon">🔒</div>
                <h4 class="card-name">${t('locked')}</h4>
                <p class="card-desc">${t('unlockReq', reqText)}</p>
            `;
        }
        
        grid.appendChild(card);
    });
}

// Draw initial static menu background using Dicier characters (preserved)
function drawMenuBackground() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw simple retro borders on the gameplay canvas
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
    
    // Text loading state
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px "Silkscreen", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PRONTO PARA JOGAR', canvas.width / 2, canvas.height / 2 - 20);
    
    if (fontLoaded) {
        ctx.font = '24px Dicier';
        ctx.fillText('6_6', canvas.width / 2, canvas.height / 2 + 20);
        ctx.fillText('3_4', canvas.width / 2, canvas.height / 2 + 60);
    }
}

// Game loop update tick
function update(time = 0) {
    if (activeScreen !== 'game' || isGameOver) return;
    
    if (isPaused) {
        // Congelado: sem queda, sem animação de limpeza, sem partículas.
        // O overlay opaco cobre a tela; apagar o canvas é defesa extra.
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        lastTime = time;
        requestAnimationFrame(update);
        return;
    }
    
    const deltaTime = time - lastTime;
    lastTime = time;
    
    updateParticles();

    if (isClearingAnimation) {
        clearAnimationTimer--;
        
        // Toggle flash state every 5 frames
        if (clearAnimationTimer % 5 === 0) {
            const seenToggle = new Set();
            for (const cell of matchingCells) {
                const key = `${cell.r},${cell.c}`;
                if (!seenToggle.has(key)) {
                    seenToggle.add(key);
                    if (board[cell.r][cell.c]) {
                        board[cell.r][cell.c].flash = !board[cell.r][cell.c].flash;
                    }
                }
            }
        }
        
        // Spawn sparks during flash phase
        if (matchingCells.length > 0 && Math.random() < 0.4) {
            const randomCell = matchingCells[Math.floor(Math.random() * matchingCells.length)];
            if (board[randomCell.r][randomCell.c]) {
                spawnExplosion(randomCell.c, randomCell.r, board[randomCell.r][randomCell.c].val, false);
            }
        }
        
        if (clearAnimationTimer <= 0) {
            isClearingAnimation = false;
            clearRows();
            afterClear();
        }
    } else {
        // Normal game drop physics (modo calmo/guia: sem queda automática)
        if (!calmMode && !(typeof guideActive !== 'undefined' && guideActive)) {
            dropCounter += deltaTime;
            if (dropCounter > dropInterval) {
                movePieceDown();
                dropCounter = 0;
            }
        } else {
            dropCounter = 0;
        }
    }
    
    draw();
    requestAnimationFrame(update);
}

// ===== Menu de pausa in game (anti-trapaça) =====
// Ao pausar, um overlay preto 100% opaco cobre a tela inteira: tabuleiro,
// peça atual, próxima peça, HUD, melhorias e pad ficam escondidos para o
// jogador não pausar para pensar/estudar a partida.
function pauseGame() {
    if (activeScreen !== 'game' || isGameOver || isPaused) return;
    isPaused = true;
    const overlay = document.getElementById('pause-overlay');
    if (overlay) overlay.classList.add('active');
}

function resumeGame() {
    if (!isPaused) return;
    isPaused = false;
    if (typeof guideActive !== 'undefined' && guideActive && GUIDE_STEPS[guideStep].action === 'pause') {
        setTimeout(() => { if (guideActive) guideAdvance(); }, 350);
    }
    const overlay = document.getElementById('pause-overlay');
    if (overlay) overlay.classList.remove('active');
    // Retoma do mesmo estado, sem salto de tempo da queda automática.
    lastTime = performance.now();
}

function togglePause() {
    if (isPaused) resumeGame();
    else pauseGame();
}

// Botão voltar do Android (chamado pelo wrapper via OnBackInvokedCallback /
// onBackPressed). Retorna 'handled' quando o jogo tratou o voltar e o app
// NÃO deve fechar; retorna 'exit' só no menu principal, onde fechar é o
// comportamento esperado. Nunca fecha no meio de uma run/guia/escolha.
function handleAndroidBack() {
    // Modais abertos sobre o menu: voltar fecha o modal.
    for (const id of ['how-to-modal', 'privacy-modal']) {
        const modal = document.getElementById(id);
        if (modal && modal.classList.contains('active')) {
            modal.classList.remove('active');
            return 'handled';
        }
    }
    // Guia: pausado retoma; senão sai do guia para o menu.
    if (typeof guideActive !== 'undefined' && guideActive) {
        if (isPaused) resumeGame();
        else exitGuidedMode();
        return 'handled';
    }
    // Partida: voltar pausa (tela escondida); com a pausa aberta, retoma.
    if (activeScreen === 'game') {
        if (isPaused) resumeGame();
        else pauseGame();
        return 'handled';
    }
    // Telas de fim/coleção: voltar vai ao menu.
    if (activeScreen === 'collection' || activeScreen === 'runComplete') {
        showScreen('menu');
        return 'handled';
    }
    if (activeScreen === 'runFailed') {
        // Com a oferta de vida extra na tela, voltar não descarta a oferta
        // nem fecha: fica onde está. Sem oferta, volta ao menu.
        const offer = document.getElementById('rewarded-offer');
        if (offer && offer.style.display !== 'none') return 'handled';
        showScreen('menu');
        return 'handled';
    }
    // Intro/resultado de embaralhamento, escolha de melhoria e lojinha:
    // voltar não fecha nem perde progresso — fica na tela.
    if (activeScreen === 'shuffleIntro' || activeScreen === 'shuffleResult' ||
        activeScreen === 'upgradeSelect' || activeScreen === 'shop') {
        return 'handled';
    }
    // Menu principal: voltar fecha o app (comportamento padrão do Android).
    return 'exit';
}

// Limpa o estado de pausa sem retomar (reiniciar run / voltar ao menu).
function hidePauseOverlay() {
    isPaused = false;
    const overlay = document.getElementById('pause-overlay');
    if (overlay) overlay.classList.remove('active');
}

// Core drawing engine
function draw() {
    ctx.save();
    if (screenShakeTime > 0) {
        const dx = (Math.random() * 6 - 3) * (screenShakeTime / SCREEN_SHAKE_DURATION);
        const dy = (Math.random() * 6 - 3) * (screenShakeTime / SCREEN_SHAKE_DURATION);
        ctx.translate(dx, dy);
        
        canvas.style.transform = `translate(${dx * 0.5}px, ${dy * 0.5}px)`;
        screenShakeTime--;
    } else {
        canvas.style.transform = 'translate(0px, 0px)';
    }
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background grid lines
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * BLOCK_SIZE, 0);
        ctx.lineTo(x * BLOCK_SIZE, ROWS * BLOCK_SIZE);
        ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * BLOCK_SIZE);
        ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE);
        ctx.stroke();
    }
    
    // Draw board blocks
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = board[r][c];
            if (cell !== null) {
                drawCell(c, r, cell);
            }
        }
    }
    
    drawDominoOutlines();

    // Fantasma de pouso + aviso de linha sem elo
    if (currentPiece && !isClearingAnimation) {
        drawLandingGhost();
    }
    if (typeof guideActive !== 'undefined' && guideActive && !isClearingAnimation) {
        drawGuideTarget();
    }

    // Draw falling piece
    if (currentPiece && !isClearingAnimation) {
        for (let r = 0; r < currentPiece.matrix.length; r++) {
            for (let c = 0; c < currentPiece.matrix[r].length; c++) {
                const cell = currentPiece.matrix[r][c];
                if (cell !== null) {
                    drawCell(currentPiece.x + c, currentPiece.y + r, cell);
                }
            }
        }
        drawPieceDominoOutlines();
    }
    
    drawParticles();
    
    ctx.restore();
}

// Simula o pouso da peça atual: posição final, linhas que fecham e
// se existe pelo menos um elo (par igual ou curinga) nessas linhas.
function getLandingInfo() {
    if (!currentPiece) return null;
    let ghostY = currentPiece.y;
    while (!checkCollision(currentPiece, 0, ghostY - currentPiece.y + 1)) {
        ghostY++;
    }
    const sim = board.map(row => row.slice());
    for (let r = 0; r < currentPiece.matrix.length; r++) {
        for (let c = 0; c < currentPiece.matrix[r].length; c++) {
            const cell = currentPiece.matrix[r][c];
            if (cell !== null && ghostY + r >= 0 && ghostY + r < ROWS) {
                sim[ghostY + r][currentPiece.x + c] = cell;
            }
        }
    }
    const fullRows = [];
    for (let r = 0; r < ROWS; r++) {
        if (sim[r].every(cell => cell !== null)) fullRows.push(r);
    }
    let hasLink = false;
    if (fullRows.length > 0) {
        const rowsSet = new Set(fullRows);
        const dirs = [[0, 1], [1, 0]];
        if (runState.diagonalMatch) dirs.push([1, 1], [1, -1]);
        outer:
        for (const r of fullRows) {
            for (let c = 0; c < COLS; c++) {
                const cell = sim[r][c];
                if (!cell) continue;
                for (const [dr, dc] of dirs) {
                    const nr = r + dr;
                    const nc = c + dc;
                    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
                    if (!rowsSet.has(nr) && !runState.diagonalMatch) continue;
                    const neighbor = sim[nr][nc];
                    if (neighbor && (cell.val === neighbor.val || cell.wild || neighbor.wild)) {
                        hasLink = true;
                        break outer;
                    }
                }
            }
        }
    }
    return { ghostY, fullRows, hasLink };
}

function drawLandingGhost() {
    const info = getLandingInfo();
    if (!info) return;

    // Aviso: linhas que fecham sem nenhum elo ganham hachura
    if (info.fullRows.length > 0 && !info.hasLink) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 212, 15, 0.75)'; // amarelo de alerta #FFD40F
        ctx.lineWidth = 2;
        for (const r of info.fullRows) {
            const y = r * BLOCK_SIZE;
            ctx.beginPath();
            ctx.rect(0, y, COLS * BLOCK_SIZE, BLOCK_SIZE);
            ctx.clip();
            ctx.beginPath();
            for (let x = -BLOCK_SIZE; x < COLS * BLOCK_SIZE + BLOCK_SIZE; x += 10) {
                ctx.moveTo(x, y + BLOCK_SIZE);
                ctx.lineTo(x + BLOCK_SIZE, y);
            }
            ctx.stroke();
            ctx.restore();
            ctx.save();
        }
        ctx.restore();

        // Selo SEM ELO! no topo do tabuleiro
        const label = t('noLink');
        ctx.save();
        ctx.font = '12px "Silkscreen", sans-serif';
        const w = ctx.measureText(label).width + 16;
        const x = (COLS * BLOCK_SIZE - w) / 2;
        ctx.fillStyle = '#000000';
        ctx.fillRect(x, 6, w, 22);
        ctx.strokeStyle = '#FFD40F';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, 6, w, 22);
        ctx.fillStyle = '#FFD40F';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, COLS * BLOCK_SIZE / 2, 18);
        ctx.restore();
    }

    // Fantasma: só contorno tracejado e preenchimento leve
    if (info.ghostY === currentPiece.y) return;
    ctx.save();
    ctx.setLineDash([4, 4]);
    const guideGhost = typeof guideActive !== 'undefined' && guideActive && GUIDE_STEPS[guideStep] && GUIDE_STEPS[guideStep].id === 'ghostNext';
    const reducedG = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pulseG = reducedG ? 1 : 0.5 - 0.5 * Math.cos(performance.now() / 1200 * Math.PI * 2);
    // No guia, o fantasma amarelo também tem piso de visibilidade:
    // a forma nunca some no vale da cintilação.
    ctx.strokeStyle = guideGhost ? `rgba(255, 212, 15, ${0.70 + 0.30 * pulseG})` : 'rgba(255, 255, 255, 0.8)';
    if (guideGhost) ctx.lineWidth = 2.5;
    ctx.fillStyle = guideGhost ? `rgba(255, 212, 15, ${0.22 + 0.25 * pulseG})` : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = guideGhost ? 2.5 : 1.5;
    for (let r = 0; r < currentPiece.matrix.length; r++) {
        for (let c = 0; c < currentPiece.matrix[r].length; c++) {
            if (currentPiece.matrix[r][c] !== null) {
                const px = (currentPiece.x + c) * BLOCK_SIZE;
                const py = (info.ghostY + r) * BLOCK_SIZE;
                ctx.fillRect(px + 1, py + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
                ctx.strokeRect(px + 1, py + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
            }
        }
    }
    ctx.restore();
}

// Render individual block using Dicier font
function drawCell(x, y, cell) {
    const px = x * BLOCK_SIZE;
    const py = y * BLOCK_SIZE;
    
    if (cell.match && cell.flash) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px, py, BLOCK_SIZE, BLOCK_SIZE);
        
        ctx.fillStyle = '#080808';
        ctx.font = cell.wild ? `${BLOCK_SIZE - 8}px "Silkscreen", sans-serif` : `${BLOCK_SIZE - 2}px Dicier`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cell.wild ? '★' : cell.val.toString(), px + BLOCK_SIZE / 2, py + BLOCK_SIZE / 2);
    } else {
        ctx.fillStyle = '#ffffff';
        ctx.font = cell.wild ? `${BLOCK_SIZE - 8}px "Silkscreen", sans-serif` : `${BLOCK_SIZE - 2}px Dicier`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(cell.wild ? '★' : cell.val.toString(), px + BLOCK_SIZE / 2, py + BLOCK_SIZE / 2);
    }
}

// Draw single borders enclosing domino pairs
function drawDominoOutlines() {
    const drawnPairs = new Set();
    
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = board[r][c];
            if (cell === null || !cell.dom) continue;
            
            const neighbors = [
                { r: r, c: c + 1, type: 'H' },
                { r: r + 1, c: c, type: 'V' }
            ];
            
            for (const n of neighbors) {
                if (n.r < ROWS && n.c < COLS) {
                    const neighbor = board[n.r][n.c];
                    if (neighbor !== null && neighbor.dom === cell.dom) {
                        const pairKey = [r, c, n.r, n.c].join('-');
                        if (!drawnPairs.has(pairKey)) {
                            drawnPairs.add(pairKey);
                            
                            ctx.strokeStyle = '#ffffff';
                            ctx.lineWidth = 1;
                            
                            if (n.type === 'H') {
                                ctx.strokeRect(c * BLOCK_SIZE + 1, r * BLOCK_SIZE + 1, BLOCK_SIZE * 2 - 2, BLOCK_SIZE - 2);
                            } else {
                                ctx.strokeRect(c * BLOCK_SIZE + 1, r * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE * 2 - 2);
                            }
                        }
                    }
                }
            }
        }
    }
}

// Draw single borders enclosing active piece's domino blocks
function drawPieceDominoOutlines() {
    const p = currentPiece;
    const blocks = [];
    for (let r = 0; r < p.matrix.length; r++) {
        for (let c = 0; c < p.matrix[r].length; c++) {
            if (p.matrix[r][c] !== null) {
                blocks.push({ r, c, cell: p.matrix[r][c] });
            }
        }
    }
    
    for (let i = 0; i < blocks.length; i++) {
        for (let j = i + 1; j < blocks.length; j++) {
            const b1 = blocks[i];
            const b2 = blocks[j];
            
            if (b1.cell.dom === b2.cell.dom) {
                const bx1 = p.x + b1.c;
                const by1 = p.y + b1.r;
                const bx2 = p.x + b2.c;
                const by2 = p.y + b2.r;
                
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1.5;
                
                if (by1 === by2 && Math.abs(bx1 - bx2) === 1) {
                    const minX = Math.min(bx1, bx2);
                    ctx.strokeRect(minX * BLOCK_SIZE + 1, by1 * BLOCK_SIZE + 1, BLOCK_SIZE * 2 - 2, BLOCK_SIZE - 2);
                } else if (bx1 === bx2 && Math.abs(by1 - by2) === 1) {
                    const minY = Math.min(by1, by2);
                    ctx.strokeRect(bx1 * BLOCK_SIZE + 1, minY * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE * 2 - 2);
                }
            }
        }
    }
}

// Particle System for explosions
function spawnExplosion(c, r, val, isFinalClear) {
    const cx = c * BLOCK_SIZE + BLOCK_SIZE / 2;
    const cy = r * BLOCK_SIZE + BLOCK_SIZE / 2;
    
    if (isFinalClear) {
        // 1. Expanding Ring
        particles.push({
            type: 'ring',
            x: cx,
            y: cy,
            size: BLOCK_SIZE / 2,
            maxSize: BLOCK_SIZE * 2.2,
            life: 15,
            maxLife: 15,
            color: '#ffffff'
        });
        
        // 2. Cross Burst
        particles.push({
            type: 'cross',
            x: cx,
            y: cy,
            len: 0,
            maxLen: BLOCK_SIZE * 1.5,
            life: 12,
            maxLife: 12,
            color: '#ffffff'
        });
        
        // 3. Floating Score Text
        particles.push({
            type: 'text',
            x: cx,
            y: cy - 10,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1.2,
            text: `+${val}`,
            life: 45,
            maxLife: 45,
            color: '#ffffff'
        });
        
        // 4. Spark Particles
        const numSparks = 10 + Math.floor(Math.random() * 6);
        for (let i = 0; i < numSparks; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1.0 + Math.random() * 4.0;
            const colors = ['#ffffff', '#ffffff', '#e0e0e0', '#888888'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            particles.push({
                type: 'spark',
                x: cx,
                y: cy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.2,
                size: 2 + Math.floor(Math.random() * 3),
                life: 20 + Math.floor(Math.random() * 15),
                maxLife: 35,
                color: color
            });
        }
    } else {
        const numSparks = 1 + Math.floor(Math.random() * 2);
        for (let i = 0; i < numSparks; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.5 + Math.random() * 1.5;
            particles.push({
                type: 'spark',
                x: cx + (Math.random() - 0.5) * 16,
                y: cy + (Math.random() - 0.5) * 16,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 0.5,
                size: 2,
                life: 10 + Math.floor(Math.random() * 10),
                maxLife: 20,
                color: '#ffffff'
            });
        }
    }
}

function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life--;
        if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
        }
        
        if (p.type === 'spark') {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.12; // gravity
            p.vx *= 0.94; // air resistance
            p.vy *= 0.94;
        } else if (p.type === 'text') {
            p.x += p.vx;
            p.y += p.vy;
            p.vx *= 0.98;
            p.vy *= 0.95;
        } else if (p.type === 'ring') {
            p.size += (p.maxSize - p.size) * 0.18;
        } else if (p.type === 'cross') {
            p.len += (p.maxLen - p.len) * 0.22;
        }
    }
}

function drawParticles() {
    for (const p of particles) {
        ctx.save();
        const alpha = Math.max(0, p.life / p.maxLife);
        
        if (p.type === 'spark') {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.fillRect(Math.floor(p.x - p.size / 2), Math.floor(p.y - p.size / 2), p.size, p.size);
        } else if (p.type === 'ring') {
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 2;
            ctx.strokeRect(Math.floor(p.x - p.size / 2), Math.floor(p.y - p.size / 2), Math.floor(p.size), Math.floor(p.size));
        } else if (p.type === 'cross') {
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = 2;
            const len = Math.floor(p.len);
            
            ctx.beginPath();
            ctx.moveTo(Math.floor(p.x - len), Math.floor(p.y));
            ctx.lineTo(Math.floor(p.x + len), Math.floor(p.y));
            ctx.stroke();
            
            ctx.beginPath();
            ctx.moveTo(Math.floor(p.x), Math.floor(p.y - len));
            ctx.lineTo(Math.floor(p.x), Math.floor(p.y + len));
            ctx.stroke();
        } else if (p.type === 'text') {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.font = '10px "Silkscreen", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.text, Math.floor(p.x), Math.floor(p.y));
        }
        ctx.restore();
    }
}

// ==========================================
// MODO GUIADO (sugestão dos testers)
// Partida simulada determinística dentro do "Como jogar": peças
// fixas, passo a passo interativo com destaque animado, bloqueio
// gentil de jogada fora do passo e nenhum efeito em run real,
// estatísticas, moedas, upgrades ou progresso salvo.
// ==========================================
let guideActive = false;
let guideStep = 0;
let guidePendingClear = false;
let guideRotated = false;
let guideAdvancing = false;
let guideHintText = '';
let guideDomCounter = 0;

const GUIDE_STEPS = [
    { id: 'objective', setup: 'emptyO', action: 'next', hl: '.target-panel', score: 0, pieces: 6,
      pt: ['Objetivo', 'META de 85 pontos, 6 peças de treino. Bata a meta antes de as peças acabarem!'],
      en: ['Goal', 'TARGET: 85 points, 6 training pieces. Reach it before you run out of pieces!'] },
    { id: 'anatomy', setup: 'emptyO', action: 'next', hl: '#board-canvas', score: 0, pieces: 6,
      pt: ['A peça', 'Peça de Tetris feita de dois dominós (5|3 e 5|3). Cada bloco vale de 1 a 6.'],
      en: ['The piece', 'A Tetris piece made of two dominoes (5|3 and 5|3). Each block is worth 1 to 6.'] },
    { id: 'move', setup: 'emptyO', action: 'move', hl: '#board-canvas', score: 0, pieces: 6, targetX: 7, target: { x: 7, y: 18, w: 2, h: 2 },
      pt: ['Mover', 'Deslize para a DIREITA (ou ▶ do pad) até a peça ficar sobre o alvo amarelo. Sem pressa: aqui ela não cai sozinha.'],
      en: ['Move', 'Slide RIGHT (or pad ▶) until the piece is over the yellow target. No rush: it never falls on its own here.'] },
    { id: 'rotate', setup: 'rotate', action: 'rotate', hl: '#board-canvas', score: 0, pieces: 6, target: { x: 3, y: 2, w: 3, h: 3 },
      pt: ['Girar', 'Toque curto no tabuleiro gira a peça (ou ↷ do pad). Gire esta peça T uma vez e veja os números acompanharem o giro.'],
      en: ['Rotate', 'A short tap on the board rotates the piece (or the pad ↷). Rotate this T piece once and watch the numbers turn with it.'] },
    { id: 'ghostNext', setup: 'emptyO', action: 'next', hl: '.next-panel', score: 0, pieces: 6,
      pt: ['Fantasma e próxima', 'O destaque amarelo no fundo é o FANTASMA: onde a peça pousa se soltar agora. PRÓXIMA mostra a peça seguinte.'],
      en: ['Ghost and next', 'The yellow highlight at the bottom is the GHOST: where the piece lands if dropped now. NEXT shows the upcoming piece.'] },
    { id: 'dropLink', setup: 'link', action: 'drop', hl: '#board-canvas', score: 0, pieces: 5, targetX: 8, target: { x: 8, y: 18, w: 2, h: 2 },
      pt: ['Elo!', 'Linha de baixo: 6 6 5 5 4 4 3 3. Mova a peça 6|6 ao alvo e solte (DROP). Números iguais lado a lado = ELOS, e elo pontua.'],
      en: ['Link!', 'Bottom line: 6 6 5 5 4 4 3 3. Move the 6|6 piece to the target and drop it. Equal neighbors = LINKS, and links score.'] },
    { id: 'scoring', setup: 'scoring', action: 'next', hl: '.score-panel', score: 48, pieces: 4, formula: '48 CHIPS × 1.0 MULT = +48',
      pt: ['Pontuação', 'Elos somaram 48 CHIPS. Pontos = Chips × Mult: 48 × 1.0 = +48, e a linha limpou.'],
      en: ['Scoring', 'Links added up to 48 CHIPS. Points = Chips × Mult: 48 × 1.0 = +48, and the line cleared.'] },
    { id: 'noLink', setup: 'nolink', action: 'drop', hl: '#board-canvas', score: 48, pieces: 4, targetX: 8, target: { x: 8, y: 18, w: 2, h: 2 },
      pt: ['SEM ELO!', 'Linha 1 2 3 4 5 6 1 2, peça 3|4: nenhum igual encosta. Mova ao alvo, veja o aviso SEM ELO e solte mesmo assim.'],
      en: ['NO LINK!', 'Line 1 2 3 4 5 6 1 2, piece 3|4: no equals touch. Move to the target, notice NO LINK, and drop it anyway.'] },
    { id: 'noLinkResult', setup: 'scoring', action: 'next', hl: '.score-panel', score: 48, pieces: 3,
      pt: ['Zero pontos', 'Linha limpou valendo 0: sem elo, sem pontos. No chefão final, ela fica TRAVADA. Confira o fantasma antes de soltar!'],
      en: ['Zero points', 'The line cleared for 0: no link, no points. In the final boss it stays LOCKED. Check the ghost before dropping!'] },
    { id: 'dropLink2', setup: 'link', action: 'drop', hl: '#board-canvas', score: 48, pieces: 3, targetX: 8, target: { x: 8, y: 18, w: 2, h: 2 },
      pt: ['Bater a meta', 'Outra linha pronta para elo. Mova a peça 6|6 ao alvo e solte: +48 pontos e a meta de 85 é batida.'],
      en: ['Beat the target', 'Another line ready to link. Move the 6|6 piece to the target and drop it: +48 points and the 85 target is beaten.'] },
    { id: 'piecesMeta', setup: 'emptyO', action: 'next', hl: '.pieces-panel', score: 96, pieces: 2,
      pt: ['Meta batida!', '96 de 85! O contador de PEÇAS cai a cada peça nova. Se acabarem antes da meta, a run termina.'],
      en: ['Target beaten!', '96 of 85! The PIECES counter drops with each new piece. Run out before the target and the run ends.'] },
    { id: 'pause', setup: 'emptyO', action: 'pause', hl: '#btn-pause', score: 96, pieces: 2,
      pt: ['Pausa', 'Toque em ❚❚ PAUSAR: a tela fica escondida. Depois, CONTINUAR volta ao guia.'],
      en: ['Pause', 'Tap ❚❚ PAUSE: the screen hides completely. Then RESUME returns to the guide.'] },
    { id: 'upgrade', setup: 'emptyO', action: 'choice', hl: '#guide-bar', score: 96, pieces: 2, formula: '+4 MOEDAS',
      pt: ['Fim do embaralhamento', 'Meta batida rende moedas (+4 aqui) e 1 melhoria grátis. Escolha uma (simulação):'],
      en: ['End of shuffle', 'Beating the target earns coins (+4 here) and 1 free upgrade. Pick one (simulation):'] },
    { id: 'shop', setup: 'emptyO', action: 'choice', hl: '#guide-bar', score: 96, pieces: 2, formula: 'SALDO: 4 MOEDAS',
      pt: ['Lojinha', 'Na lojinha, compre melhorias com moedas ou guarde. Experimente:'],
      en: ['Shop', 'In the shop, buy upgrades with coins or save them. Try it:'] },
    { id: 'extraLife', setup: 'emptyO', action: 'choice', hl: '#guide-bar', score: 96, pieces: 2,
      pt: ['Vida extra (opcional)', 'Faltou pouco pra meta? Dá pra continuar com +5 peças vendo um anúncio, só se quiser, 1× por run. Aqui é simulação.'],
      en: ['Extra life (optional)', 'Just short of the target? Continue with +5 pieces by watching an ad, only if you want, once per run. Simulation only.'] },
    { id: 'finish', setup: 'emptyO', action: 'choice', hl: '#guide-bar', score: 96, pieces: 2,
      pt: ['Você já sabe jogar!', 'Meta, peças de dominó, mover, girar, fantasma, elo, SEM ELO, Chips × Mult, peças restantes, pausa, moedas, melhorias, lojinha e vida extra. Boa run!'],
      en: ['You know how to play!', 'Target, domino pieces, moving, rotating, ghost, links, NO LINK, Chips × Mult, remaining pieces, pause, coins, upgrades, shop and extra life. Good run!'] }
];

function guidePiece(type, values) {
    const shape = SHAPES[type];
    const domA = 'guideA' + (++guideDomCounter);
    const domB = 'guideB' + (++guideDomCounter);
    let n = 0;
    const matrix = shape.map(row => row.map(cell => {
        if (!cell) return null;
        const i = n++;
        return { val: values[i], wild: false, dom: i < 2 ? domA : domB, color: i < 2 ? '#ffffff' : '#e0e0e0', match: false, flash: false };
    }));
    return { matrix, x: 0, y: 0, type };
}

function guidePresetRow(values) {
    resetBoard();
    values.forEach((v, c) => {
        board[ROWS - 1][c] = { val: v, wild: false, dom: 'guideRow' + Math.floor(c / 2) + '_' + guideDomCounter, color: '#ffffff', match: false, flash: false };
    });
    guideDomCounter++;
}

function guideSetupStep(index) {
    guideStep = Math.max(0, Math.min(index, GUIDE_STEPS.length - 1));
    const step = GUIDE_STEPS[guideStep];
    guideRotated = false;
    guidePendingClear = false;
    guideAdvancing = false;
    guideHintText = '';
    currentShuffle = 0;
    resetRunState();
    runCoins = 0;
    shuffleScore = step.score;
    piecesRemaining = step.pieces;
    isGameOver = false;
    isPaused = false;
    hidePauseOverlay();
    isClearingAnimation = false;
    matchingCells = [];
    matchingPairs = [];
    rowsToClear = [];
    particles = [];
    cascadeChain = 0;
    dropCounter = 0;
    heldPiece = null;
    hasHeldThisTurn = false;
    rewardedPending = false;

    if (step.setup === 'link') {
        guidePresetRow([6, 6, 5, 5, 4, 4, 3, 3]);
        currentPiece = guidePiece('O', [6, 6, 6, 6]);
        nextPieces = [guidePiece('T', [4, 4, 2, 2]), guidePiece('O', [5, 3, 5, 3]), guidePiece('I', [2, 2, 6, 6])];
    } else if (step.setup === 'nolink') {
        guidePresetRow([1, 2, 3, 4, 5, 6, 1, 2]);
        currentPiece = guidePiece('O', [3, 4, 3, 4]);
        nextPieces = [guidePiece('O', [6, 6, 6, 6]), guidePiece('T', [4, 4, 2, 2]), guidePiece('I', [2, 2, 6, 6])];
    } else if (step.setup === 'rotate' || step.setup === 'scoring') {
        resetBoard();
        currentPiece = guidePiece('T', [4, 4, 2, 2]);
        nextPieces = [guidePiece('O', [5, 3, 5, 3]), guidePiece('I', [2, 2, 6, 6]), guidePiece('O', [6, 6, 6, 6])];
    } else {
        resetBoard();
        currentPiece = guidePiece('O', [5, 3, 5, 3]);
        nextPieces = [guidePiece('T', [4, 4, 2, 2]), guidePiece('I', [2, 2, 6, 6]), guidePiece('O', [6, 6, 6, 6])];
    }
    currentPiece.x = Math.floor((COLS - currentPiece.matrix[0].length) / 2);
    currentPiece.y = 2;
    updateNextPieceUI();
    updateHoldUI();
    updateRecycleButton();
    updateHUD();
    renderGuideBar();
}

function guideTexts(step) {
    return currentLang === 'en' ? step.en : step.pt;
}

function renderGuideBar() {
    const bar = document.getElementById('guide-bar');
    if (!bar) return;
    bar.style.display = guideActive ? '' : 'none';
    if (!guideActive) { document.body.classList.remove('guide-action'); document.body.classList.remove('guide-top-step'); }
    document.querySelectorAll('.guide-highlight').forEach(el => el.classList.remove('guide-highlight'));
    document.querySelectorAll('.guide-cta').forEach(el => el.classList.remove('guide-cta'));
    if (!guideActive) return;
    const step = GUIDE_STEPS[guideStep];
    const [title, instruction] = guideTexts(step);
    // Modal sobreposto: passos de ação usam barra fina (não cobre
    // tabuleiro/alvo); leitura expande. Em paisagem o modal fica na
    // coluna oposta ao elemento destacado, sem tocar o tabuleiro.
    const isAction = ['move', 'rotate', 'drop', 'pause'].includes(step.action);
    bar.classList.toggle('guide-compact', isAction);
    bar.classList.toggle('guide-expanded', !isAction);
    // v2.0: ação sobre o tabuleiro (mover/girar/soltar) -> instrução
    // no TOPO, sobre o HUD, longe da linha/alvo/peça; pad normal
    // embaixo. Pausa e leitura -> modal embaixo, sobre a faixa do pad.
    bar.classList.toggle('guide-top', ['move', 'rotate', 'drop'].includes(step.action));
    document.body.classList.toggle('guide-top-step', ['move', 'rotate', 'drop'].includes(step.action));
    const hlLeft = ['.target-panel', '.score-panel', '.pieces-panel', '.mult-panel'].includes(step.hl);
    bar.classList.toggle('guide-side-right', hlLeft);
    bar.classList.toggle('guide-side-left', !hlLeft);
    document.body.classList.toggle('guide-action', isAction);
    const en = currentLang === 'en';
    document.getElementById('guide-step-label').innerText =
        `${en ? 'STEP' : 'PASSO'} ${guideStep + 1}/${GUIDE_STEPS.length} · ${title}`;
    document.getElementById('guide-stats').innerText =
        `${en ? 'TARGET' : 'META'} 85 · ${en ? 'SCORE' : 'PONTOS'} ${shuffleScore} · ${en ? 'PIECES' : 'PEÇAS'} ${piecesRemaining}`;
    const instrEl = document.getElementById('guide-instruction');
    instrEl.innerText = guideHintText ? `${guideHintText} ${instruction}` : instruction;
    const formulaEl = document.getElementById('guide-formula');
    if (step.formula) {
        formulaEl.style.display = '';
        formulaEl.innerText = step.formula;
        formulaEl.classList.remove('guide-formula-anim');
        void formulaEl.offsetWidth; // reinicia a animação
        formulaEl.classList.add('guide-formula-anim');
    } else {
        formulaEl.style.display = 'none';
    }
    // Escolhas simuladas (melhoria / lojinha / vida extra / fim)
    const choicesEl = document.getElementById('guide-choices');
    choicesEl.innerHTML = '';
    const addChoice = (label, fn) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'btn-retro guide-choice';
        b.innerText = label;
        b.addEventListener('click', fn);
        choicesEl.appendChild(b);
    };
    if (step.id === 'upgrade') {
        addChoice(en ? 'Doubler: +1 Mult' : 'Dobrador: +1 Mult', () => guideAdvance());
        addChoice(en ? 'Extra Hand: +2 pieces' : 'Mão Extra: +2 peças', () => guideAdvance());
    } else if (step.id === 'shop') {
        addChoice(en ? 'Buy upgrade (3 coins)' : 'Comprar melhoria (3 moedas)', () => guideAdvance());
        addChoice(en ? 'Continue saving' : 'Continuar guardando', () => guideAdvance());
    } else if (step.id === 'extraLife') {
        addChoice(en ? 'Got it' : 'Entendi', () => guideAdvance());
    } else if (step.id === 'finish') {
        addChoice(en ? '▶ Play for real' : '▶ Jogar de verdade', () => { exitGuidedMode(); startNewRun(); });
        addChoice(en ? '↺ Repeat guide' : '↺ Repetir o guia', () => startGuidedMode());
        addChoice(en ? 'Menu' : 'Menu', () => exitGuidedMode());
    }
    document.getElementById('btn-guide-back').disabled = guideStep === 0;
    // Barra fina (ação): controles viram ícones no topo do modal;
    // expandido (leitura): rótulos completos.
    document.getElementById('btn-guide-back').innerText = isAction ? '◀' : (en ? '◀ BACK' : '◀ VOLTAR');
    document.getElementById('btn-guide-back').title = en ? 'Back' : 'Voltar';
    document.getElementById('btn-guide-skip').style.display = step.id === 'finish' ? 'none' : '';
    document.getElementById('btn-guide-skip').innerText = isAction ? '▶' : (en ? 'SKIP ▶' : 'PULAR ▶');
    document.getElementById('btn-guide-skip').title = en ? 'Skip' : 'Pular';
    document.getElementById('btn-guide-next').style.display = step.action === 'next' ? '' : 'none';
    document.getElementById('btn-guide-next').innerText = en ? 'CONTINUE ▶' : 'CONTINUAR ▶';
    document.getElementById('btn-guide-exit').innerText = isAction ? '✕' : (en ? 'EXIT ✕' : 'SAIR ✕');
    document.getElementById('btn-guide-exit').title = en ? 'Exit' : 'Sair';
    if (step.hl && step.hl !== '#guide-bar' && step.hl !== '#board-canvas') {
        const el = document.querySelector(step.hl);
        if (el) el.classList.add('guide-highlight');
    }
    // Botão que deve ser tocado cintila em amarelo junto do foco.
    // Nos passos de soltar, o destaque segue a jogada: seta na
    // direção do alvo até alinhar, DROP só quando já está sobre ele.
    const padHl = guidePadHighlight(step);
    if (padHl) { const el = document.querySelector(padHl); if (el) el.classList.add('guide-highlight'); }
    if (step.action === 'next') document.getElementById('btn-guide-next').classList.add('guide-cta');
    document.querySelectorAll('.guide-choice').forEach(el => el.classList.add('guide-cta'));
}

function guideAdvance() {
    if (!guideActive) return;
    if (guideStep < GUIDE_STEPS.length - 1) guideSetupStep(guideStep + 1);
}

function guideCanLock() {
    const step = GUIDE_STEPS[guideStep];
    return step.action === 'drop' && currentPiece && currentPiece.x === step.targetX;
}

function guideHint() {
    const step = GUIDE_STEPS[guideStep];
    const en = currentLang === 'en';
    guideHintText = step.action === 'drop'
        ? (en ? 'Almost! Move the piece over the yellow target first.' : 'Quase! Primeiro mova a peça até o alvo amarelo.')
        : (en ? 'Not yet — follow this step first.' : 'Ainda não — siga este passo primeiro.');
    renderGuideBar();
    const bar = document.getElementById('guide-bar');
    if (bar) {
        bar.classList.remove('guide-shake');
        void bar.offsetWidth;
        bar.classList.add('guide-shake');
    }
}

function guidePadHighlight(step) {
    if (step.action === 'move') return '#pad-right';
    if (step.action === 'rotate') return '#pad-rot-right';
    if (step.action === 'drop' && currentPiece) {
        if (currentPiece.x < step.targetX) return '#pad-right';
        if (currentPiece.x > step.targetX) return '#pad-left';
        return '#pad-drop';
    }
    return null;
}

function guideCheckProgress() {
    if (!guideActive || guideAdvancing) return;
    const step = GUIDE_STEPS[guideStep];
    // Destaque do pad acompanha a posição da peça (seta → DROP).
    if (step.action === 'drop') {
        ['#pad-left', '#pad-right', '#pad-drop'].forEach(sel => {
            const el = document.querySelector(sel);
            if (el) el.classList.toggle('guide-highlight', sel === guidePadHighlight(step));
        });
    }
    const done = (step.action === 'move' && currentPiece && currentPiece.x === step.targetX) ||
                 (step.action === 'rotate' && guideRotated);
    if (!done) return;
    guideAdvancing = true;
    const atStep = guideStep;
    setTimeout(() => {
        if (guideActive && guideStep === atStep) guideAdvance();
    }, 450);
}

function drawGuideTarget() {
    const step = GUIDE_STEPS[guideStep];
    if (!step) return;
    const reduced0 = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pulse0 = reduced0 ? 1 : 0.5 - 0.5 * Math.cos(performance.now() / 1200 * Math.PI * 2);
    if ((['move', 'rotate', 'drop'].includes(step.action) || step.id === 'anatomy') && currentPiece) {
        ctx.save();
        // Piso de visibilidade: o contorno da peça nunca some por
        // completo no vale da cintilação (feedback do passo 3).
        ctx.strokeStyle = `rgba(255, 212, 15, ${0.55 + 0.45 * pulse0})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(currentPiece.x * BLOCK_SIZE - 3, currentPiece.y * BLOCK_SIZE - 3,
            currentPiece.matrix[0].length * BLOCK_SIZE + 6, currentPiece.matrix.length * BLOCK_SIZE + 6);
        ctx.restore();
    }
    if (!step.target) return;
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Amarelo #FFD40F (pele do avatar do Mark) cintilando num ciclo
    // suave de 1,2s. A cintilação 0–100% vive no BRILHO externo;
    // a FORMA do alvo tem piso de visibilidade e nunca desaparece
    // (no aparelho, o tracejado fino sumia no vale — passo 3).
    const pulse = reduced ? 1 : 0.5 - 0.5 * Math.cos(performance.now() / 1200 * Math.PI * 2);
    const t = step.target;
    const tx = t.x * BLOCK_SIZE, ty = t.y * BLOCK_SIZE;
    const tw = t.w * BLOCK_SIZE, th = t.h * BLOCK_SIZE;
    ctx.save();
    // 1) Preenchimento amarelo translúcido das células do alvo,
    //    sempre perceptível (alfa mínimo 0,30 mesmo no vale). Células
    //    ocupadas pela peça/tabuleiro ficam sem preenchimento para
    //    não lavar os números (passo 4, alvo em volta da peça).
    ctx.fillStyle = `rgba(255, 212, 15, ${0.30 + 0.30 * pulse})`;
    for (let r = 0; r < t.h; r++) {
        for (let c = 0; c < t.w; c++) {
            const bx = t.x + c, by = t.y + r;
            const onBoard = board[by] && board[by][bx];
            const pr = currentPiece ? by - currentPiece.y : -1;
            const pc = currentPiece ? bx - currentPiece.x : -1;
            const onPiece = currentPiece && currentPiece.matrix[pr] && currentPiece.matrix[pr][pc];
            if (!onBoard && !onPiece) ctx.fillRect(bx * BLOCK_SIZE + 1, by * BLOCK_SIZE + 1, BLOCK_SIZE - 2, BLOCK_SIZE - 2);
        }
    }
    // Grade interna das células, para ler o tamanho da peça-alvo.
    ctx.strokeStyle = `rgba(255, 212, 15, ${0.45 + 0.40 * pulse})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 1; i < t.w; i++) { ctx.moveTo(tx + i * BLOCK_SIZE, ty + 2); ctx.lineTo(tx + i * BLOCK_SIZE, ty + th - 2); }
    for (let i = 1; i < t.h; i++) { ctx.moveTo(tx + 2, ty + i * BLOCK_SIZE); ctx.lineTo(tx + tw - 2, ty + i * BLOCK_SIZE); }
    ctx.stroke();
    // 2) Brilho externo cintilando de 0 a 100% (o espírito do pedido).
    ctx.strokeStyle = `rgba(255, 212, 15, ${pulse})`;
    ctx.lineWidth = 9;
    ctx.shadowColor = `rgba(255, 212, 15, ${pulse})`;
    ctx.shadowBlur = 14 * pulse;
    ctx.strokeRect(tx + 2, ty + 2, tw - 4, th - 4);
    ctx.shadowBlur = 0;
    // 3) Contorno grosso CONTÍNUO com piso alto de visibilidade.
    ctx.strokeStyle = `rgba(255, 212, 15, ${0.85 + 0.15 * pulse})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([]);
    ctx.strokeRect(tx + 2, ty + 2, tw - 4, th - 4);
    // 4) Seta maior e sólida apontando para o alvo, também com piso.
    const bounce = reduced ? 0 : Math.sin(performance.now() / 1200 * Math.PI * 2) * 5;
    const cx = (t.x + t.w / 2) * BLOCK_SIZE;
    const ay = Math.max(24, t.y * BLOCK_SIZE - 8 + bounce);
    ctx.fillStyle = `rgba(255, 212, 15, ${0.90 + 0.10 * pulse})`;
    ctx.beginPath();
    ctx.moveTo(cx - 14, ay - 20);
    ctx.lineTo(cx + 14, ay - 20);
    ctx.lineTo(cx, ay + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

function startGuidedMode() {
    guideActive = true;
    if (document.body && document.body.classList) document.body.classList.add('guide-active');
    activeScreen = 'game';
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById('game-screen').classList.add('active');
    guideSetupStep(0);
    lastTime = performance.now();
    requestAnimationFrame(update);
}

function exitGuidedMode() {
    guideActive = false;
    guidePendingClear = false;
    if (document.body && document.body.classList) document.body.classList.remove('guide-active');
    if (document.body && document.body.classList) document.body.classList.remove('guide-action');
    document.body.classList.remove('guide-top-step');
    document.querySelectorAll('.guide-highlight').forEach(el => el.classList.remove('guide-highlight'));
    const bar = document.getElementById('guide-bar');
    if (bar) bar.style.display = 'none';
    hidePauseOverlay();
    resetBoard();
    showScreen('menu');
}

function initGuideControls() {
    const back = document.getElementById('btn-guide-back');
    const skip = document.getElementById('btn-guide-skip');
    const next = document.getElementById('btn-guide-next');
    const exit = document.getElementById('btn-guide-exit');
    if (back) back.addEventListener('click', () => { if (guideActive && guideStep > 0) guideSetupStep(guideStep - 1); });
    if (skip) skip.addEventListener('click', () => { if (guideActive) guideAdvance(); });
    if (next) next.addEventListener('click', () => { if (guideActive) guideAdvance(); });
    if (exit) exit.addEventListener('click', () => { if (guideActive) exitGuidedMode(); });
}
