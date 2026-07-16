// Enjin Permainan Dam Haji - Logik, AI Pintar (Minimax), dan Audio Sintesis
// Dibina khas mengikut peraturan tradisional Dam Haji Malaysia.

// --- 1. KESAN BUNYI DISINTESIS (WEB AUDIO API) ---
class SoundEffects {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  playClick() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.05);
    
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.05);
  }

  playMove() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(350, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, this.ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.18);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.18);
  }

  playCapture() {
    this.init();
    if (!this.ctx) return;
    // Bunyi impak rendah
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc1.frequency.linearRampToValueAtTime(40, this.ctx.currentTime + 0.2);
    gain1.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);
    
    // Bunyi serpihan tinggi
    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1000, this.ctx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(2000, this.ctx.currentTime + 0.08);
    gain2.gain.setValueAtTime(0.05, this.ctx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

    osc1.start();
    osc1.stop(this.ctx.currentTime + 0.22);
    osc2.start();
    osc2.stop(this.ctx.currentTime + 0.08);
  }

  playHaji() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Arpeggio kemenangan diraja (C5 -> E5 -> G5 -> C6)
    const notes = [523.25, 659.25, 783.99, 1046.50]; 
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      
      gain.gain.setValueAtTime(0, now);
      gain.gain.setValueAtTime(0.1, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.25);
      
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.25);
    });
  }

  playSaman() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    // Siren denda mini
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.setValueAtTime(160, now + 0.15);
    osc.frequency.setValueAtTime(220, now + 0.3);
    
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.setValueAtTime(0.12, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    
    osc.start(now);
    osc.stop(now + 0.45);
  }

  playWarning() {
    this.init();
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, this.ctx.currentTime);
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
    
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }
}

const sounds = new SoundEffects();

// --- 2. STATE & CONFIGURATION PERMAINAN ---
let boardSize = 12; // 12 atau 8
let gameMode = 'ai'; // 'ai' atau 'local'
let aiDifficulty = 'medium'; // 'easy', 'medium', 'hard'
let jumpRule = 'saman'; // 'saman' (denda) atau 'forced' (lompat paksa)

let board = []; // Array 2D merepresentasikan papan permainan
let currentTurn = 1; // 1: Player 1 (Biru), 2: Player 2 (Merah/AI)
let selectedPiece = null; // { r, c } piece yang sedang dipilih
let validMoves = []; // Array pergerakan sah bagi piece yang dipilih
let isMultiJumping = false; // Flag jika sedang dalam siri lompatan berturut-turut
let activeJumper = null; // { r, c } piece yang mesti terus melompat

// Saman State
let samanAvailable = false; 
let samanablePieces = []; // Senarai {r, c} buah lawan yang patut makan tapi tak makan
let boardStateBeforeTurn = null; // Simpan state asal sebelum satu pusingan bermula

// --- 3. PEMASANGAN LOGIK ASAS & INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
  // Event listeners untuk screen lobby
  setupLobbyControls();
  
  // Event listeners untuk papan/gameplay
  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-reset').addEventListener('click', resetGame);
  document.getElementById('btn-lobby').addEventListener('click', backToLobby);
  document.getElementById('btn-saman').addEventListener('click', executeSamanAction);
  document.getElementById('btn-victory-reset').addEventListener('click', resetGame);
  
  // Modal Rules
  document.getElementById('btn-open-rules').addEventListener('click', () => toggleModal('rules-modal', true));
  document.getElementById('btn-close-rules').addEventListener('click', () => toggleModal('rules-modal', false));
});

function toggleModal(id, show) {
  sounds.playClick();
  const modal = document.getElementById(id);
  if (show) {
    modal.classList.add('active');
  } else {
    modal.classList.remove('active');
  }
}

function setupLobbyControls() {
  // Board Size Selection
  const sizeBtns = document.querySelectorAll('#setting-board-size button');
  sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playClick();
      sizeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      boardSize = parseInt(btn.getAttribute('data-value'));
    });
  });

  // Game Mode Selection
  const modeBtns = document.querySelectorAll('#setting-mode button');
  const aiGroup = document.getElementById('ai-difficulty-group');
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playClick();
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      gameMode = btn.getAttribute('data-value');
      
      if (gameMode === 'local') {
        aiGroup.classList.add('hidden');
      } else {
        aiGroup.classList.remove('hidden');
      }
    });
  });

  // AI Difficulty Selection
  const aiBtns = document.querySelectorAll('#setting-ai-diff button');
  aiBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playClick();
      aiBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      aiDifficulty = btn.getAttribute('data-value');
    });
  });

  // Jump Rule Selection
  const ruleBtns = document.querySelectorAll('#setting-rule button');
  ruleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sounds.playClick();
      ruleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      jumpRule = btn.getAttribute('data-value');
    });
  });
}

function startGame() {
  sounds.playClick();
  document.getElementById('lobby-screen').classList.add('hidden');
  document.getElementById('game-screen').classList.remove('hidden');
  
  // Set nama Player 2
  const p2Name = document.getElementById('p2-name');
  if (gameMode === 'ai') {
    p2Name.innerText = `AI (${aiDifficulty.toUpperCase()})`;
  } else {
    p2Name.innerText = 'Pemain 2';
  }

  // Set reka letak papan grid
  const boardEl = document.getElementById('board');
  boardEl.className = 'checker-board';
  boardEl.classList.add(boardSize === 12 ? 'board-12x12' : 'board-8x8');
  
  resetGame();
}

function backToLobby() {
  sounds.playClick();
  document.getElementById('game-screen').classList.add('hidden');
  document.getElementById('lobby-screen').classList.remove('hidden');
  document.getElementById('victory-overlay').classList.remove('active');
}

function resetGame() {
  sounds.playClick();
  board = initBoard(boardSize);
  currentTurn = 1;
  selectedPiece = null;
  validMoves = [];
  isMultiJumping = false;
  activeJumper = null;
  samanAvailable = false;
  samanablePieces = [];
  boardStateBeforeTurn = cloneBoard(board);
  
  document.getElementById('victory-overlay').classList.remove('active');
  updateSamanButtonUI();
  updateStatusAndScores();
  renderBoard();
  
  showNotification("Permainan bermula! Giliran Pemain 1.");
}

function initBoard(size) {
  let b = Array(size).fill(null).map(() => Array(size).fill(null));
  let rows = size === 12 ? 5 : 3;
  
  // Player 2 (Top) - Merah
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < size; c++) {
      if ((r + c) % 2 === 1) {
        b[r][c] = { player: 2, king: false };
      }
    }
  }
  
  // Player 1 (Bottom) - Biru
  for (let r = size - rows; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if ((r + c) % 2 === 1) {
        b[r][c] = { player: 1, king: false };
      }
    }
  }
  
  return b;
}

// --- 4. LOGIK PERGERAKAN DAM HAJI (BUAH BIASA & HAJI) ---

// Kloning board untuk simulasi AI
function cloneBoard(b) {
  return b.map(row => row.map(cell => cell ? { ...cell } : null));
}

// Semak koordinat dalam batas papan
function inBounds(r, c) {
  return r >= 0 && r < boardSize && c >= 0 && c < boardSize;
}

// Cari semua bidak milik player tertentu yang ada peluang memakan buah lawan
function getPiecesWithCaptures(b, player) {
  let list = [];
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (b[r][c] && b[r][c].player === player) {
        let jumps = getSingleJumpsForPiece(b, r, c, player);
        if (jumps.length > 0) {
          list.push({ r, c });
        }
      }
    }
  }
  return list;
}

// Cari lompatan 1 langkah untuk piece (r, c)
function getSingleJumpsForPiece(b, r, c, player, visitedCaptured = new Set()) {
  const piece = b[r][c];
  if (!piece) return [];
  
  let jumps = [];
  
  if (!piece.king) {
    // BUAH BIASA: Makan ke depan sahaja
    // Player 1 bergerak ke atas (r berkurangan), Player 2 bergerak ke bawah (r bertambah)
    const dr = player === 1 ? -1 : 1;
    const sideCols = [-1, 1];
    
    for (let dc of sideCols) {
      const midR = r + dr;
      const midC = c + dc;
      const endR = r + 2 * dr;
      const endC = c + 2 * dc;
      
      if (inBounds(endR, endC)) {
        const midPiece = b[midR][midC];
        const endPiece = b[endR][endC];
        
        if (midPiece && midPiece.player !== player && !endPiece) {
          const capId = `${midR},${midC}`;
          if (!visitedCaptured.has(capId)) {
            jumps.push({
              from: { r, c },
              to: { r: endR, c: endC },
              jumped: { r: midR, c: midC }
            });
          }
        }
      }
    }
  } else {
    // BUAH HAJI: Terbang bebas (diagonally) depan & belakang
    const dirs = [
      { dr: -1, dc: -1 },
      { dr: -1, dc: 1 },
      { dr: 1, dc: -1 },
      { dr: 1, dc: 1 }
    ];
    
    for (let dir of dirs) {
      let scanR = r + dir.dr;
      let scanC = c + dir.dc;
      let pathPieces = [];
      
      while (inBounds(scanR, scanC)) {
        const p = b[scanR][scanC];
        if (p) {
          pathPieces.push({ r: scanR, c: scanC, piece: p });
          // Sekiranya ada lebih daripada 1 buah di laluan diagonal sebelum lompat, dihalang
          if (pathPieces.length > 1) {
            break;
          }
        } else {
          // Petak kosong
          if (pathPieces.length === 1) {
            // Kita sudah melepasi tepat 1 buah
            const target = pathPieces[0];
            if (target.piece.player !== player) {
              const capId = `${target.r},${target.c}`;
              if (!visitedCaptured.has(capId)) {
                // Semua petak kosong selepas musuh adalah landing square yang sah!
                jumps.push({
                  from: { r, c },
                  to: { r: scanR, c: scanC },
                  jumped: { r: target.r, c: target.c }
                });
              }
            } else {
              // Jika buah kita sendiri, tak boleh lompat
              break;
            }
          }
        }
        scanR += dir.dr;
        scanC += dir.dc;
      }
    }
  }
  
  return jumps;
}

// Cari pergerakan biasa 1 langkah untuk piece (r, c)
function getNormalMovesForPiece(b, r, c, player) {
  const piece = b[r][c];
  if (!piece) return [];
  
  let moves = [];
  
  if (!piece.king) {
    // BUAH BIASA: Gerak penjuru depan 1 petak
    const dr = player === 1 ? -1 : 1;
    const sideCols = [-1, 1];
    
    for (let dc of sideCols) {
      const targetR = r + dr;
      const targetC = c + dc;
      if (inBounds(targetR, targetC) && !b[targetR][targetC]) {
        moves.push({
          from: { r, c },
          to: { r: targetR, c: targetC }
        });
      }
    }
  } else {
    // BUAH HAJI: Gelongsor bebas di sepanjang laluan kosong diagonal
    const dirs = [
      { dr: -1, dc: -1 },
      { dr: -1, dc: 1 },
      { dr: 1, dc: -1 },
      { dr: 1, dc: 1 }
    ];
    
    for (let dir of dirs) {
      let scanR = r + dir.dr;
      let scanC = c + dir.dc;
      while (inBounds(scanR, scanC) && !b[scanR][scanC]) {
        moves.push({
          from: { r, c },
          to: { r: scanR, c: scanC }
        });
        scanR += dir.dr;
        scanC += dir.dc;
      }
    }
  }
  
  return moves;
}

// Mengembalikan senarai semua pergerakan yang sah mengikut mod peraturan yang dipilih
function getLegalMovesForPiece(b, r, c, player) {
  // Jika sedang dalam multi-jump, terhad kepada active jumper sahaja
  if (isMultiJumping) {
    if (activeJumper && (activeJumper.r !== r || activeJumper.c !== c)) {
      return [];
    }
    return getSingleJumpsForPiece(b, r, c, player);
  }

  // Cari jika ada mana-mana buah yang boleh makan di atas papan
  const boardHasCaptures = getPiecesWithCaptures(b, player).length > 0;
  
  // Mengira lompatan untuk piece ini
  const jumps = getSingleJumpsForPiece(b, r, c, player);
  
  if (boardHasCaptures) {
    if (jumpRule === 'forced') {
      // Peraturan Paksa: Hanya lompatan dibenarkan
      return jumps;
    } else {
      // Peraturan Saman: Boleh pilih makan atau jalan biasa
      const normalMoves = getNormalMovesForPiece(b, r, c, player);
      return [...jumps, ...normalMoves];
    }
  } else {
    // Tiada peluang makan di papan, hanya jalan biasa
    return getNormalMovesForPiece(b, r, c, player);
  }
}

// --- 5. LUKIS PAPAN DI UI ---
function renderBoard() {
  const boardEl = document.getElementById('board');
  
  // Kosongkan papan kecuali victory overlay
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach(c => c.remove());

  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const cellEl = document.createElement('div');
      cellEl.classList.add('cell');
      cellEl.classList.add((r + c) % 2 === 1 ? 'dark' : 'light');
      cellEl.setAttribute('data-row', r);
      cellEl.setAttribute('data-col', c);
      
      // Visual highlights
      if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
        cellEl.classList.add('selected');
      }
      
      const move = validMoves.find(m => m.to.r === r && m.to.c === c);
      if (move) {
        if (move.jumped) {
          cellEl.classList.add('valid-eat');
        } else {
          cellEl.classList.add('valid-move');
        }
        cellEl.addEventListener('click', () => handleCellClick(r, c));
      }

      // Render Piece
      const piece = board[r][c];
      if (piece) {
        const pieceEl = document.createElement('div');
        pieceEl.classList.add('piece');
        pieceEl.classList.add(`p${piece.player}`);
        if (piece.king) {
          pieceEl.classList.add('king');
        }
        
        // Bersinar jika gilirannya
        if (piece.player === currentTurn && (!isMultiJumping || (activeJumper && activeJumper.r === r && activeJumper.c === c))) {
          if (gameMode === 'local' || currentTurn === 1) {
            pieceEl.classList.add('active-turn');
          }
        }
        
        if (selectedPiece && selectedPiece.r === r && selectedPiece.c === c) {
          pieceEl.classList.add('selected');
        }
        
        pieceEl.addEventListener('click', (e) => {
          e.stopPropagation();
          handlePieceClick(r, c);
        });
        
        cellEl.appendChild(pieceEl);
      } else {
        // Klik petak kosong (bukan target gerakan) untuk hilangkan selection
        cellEl.addEventListener('click', () => {
          if (!isMultiJumping) {
            selectedPiece = null;
            validMoves = [];
            renderBoard();
          }
        });
      }

      // Masukkan sebelum Victory overlay
      boardEl.insertBefore(cellEl, document.getElementById('victory-overlay'));
    }
  }
}

// --- 6. INTERAKSI PEMAIN (CLICKS) ---
function handlePieceClick(r, c) {
  if (gameMode === 'ai' && currentTurn === 2) return; // Giliran AI, sekat input
  
  const piece = board[r][c];
  if (!piece || piece.player !== currentTurn) return;
  
  if (isMultiJumping) {
    if (activeJumper && (activeJumper.r !== r || activeJumper.c !== c)) {
      showNotification("Siri lompatan belum selesai. Anda wajib teruskan menggunakan buah yang sama!", "warning");
      sounds.playWarning();
      return;
    }
  }

  // Jika sistem Lompat Paksa aktif, periksa jika ada buah lain yang patut dipilih
  if (jumpRule === 'forced' && !isMultiJumping) {
    const capturingPieces = getPiecesWithCaptures(board, currentTurn);
    if (capturingPieces.length > 0) {
      const canThisCapture = capturingPieces.some(p => p.r === r && p.c === c);
      if (!canThisCapture) {
        showNotification("Lompat Paksa aktif! Pilih buah yang mempunyai peluang memakan musuh.", "warning");
        sounds.playWarning();
        return;
      }
    }
  }

  sounds.playClick();
  selectedPiece = { r, c };
  validMoves = getLegalMovesForPiece(board, r, c, currentTurn);
  renderBoard();
}

function handleCellClick(r, c) {
  if (gameMode === 'ai' && currentTurn === 2) return;
  if (!selectedPiece) return;
  
  const move = validMoves.find(m => m.to.r === r && m.to.c === c);
  if (!move) return;
  
  // Simpan state sebelum pusingan manusia mula (jika bukan multi-jump)
  if (!isMultiJumping) {
    boardStateBeforeTurn = cloneBoard(board);
  }
  
  executeMove(move);
}

// Pelaksanaan pergerakan di atas papan untuk giliran manusia (step-by-step)
function executeMove(move) {
  const fromR = move.from.r;
  const fromC = move.from.c;
  const toR = move.to.r;
  const toC = move.to.c;
  
  const piece = board[fromR][fromC];
  if (!piece) return;

  // Gerakkan buah
  board[toR][toC] = piece;
  board[fromR][fromC] = null;
  
  let wasCapture = false;
  
  // Jika makan buah lawan
  if (move.jumped) {
    board[move.jumped.r][move.jumped.c] = null;
    wasCapture = true;
    sounds.playCapture();
  } else {
    sounds.playMove();
  }

  // Naik Haji (Promotion)
  let promoted = false;
  if (!piece.king) {
    if ((piece.player === 1 && toR === 0) || (piece.player === 2 && toR === boardSize - 1)) {
      board[toR][toC].king = true;
      promoted = true;
      sounds.playHaji();
      showNotification(`Buah Pemain ${piece.player} berjaya Naik Haji! 👑`);
    }
  }

  // Semak jika ada lompatan susulan
  if (wasCapture && !promoted) {
    // Siasat jika ada peluang lompat berturut-turut dari kedudukan baru
    const nextJumps = getSingleJumpsForPiece(board, toR, toC, piece.player);
    if (nextJumps.length > 0) {
      isMultiJumping = true;
      activeJumper = { r: toR, c: toC };
      selectedPiece = { r: toR, c: toC };
      validMoves = nextJumps;
      renderBoard();
      return; // Jangan tamatkan giliran lagi
    }
  }

  // Bersihkan state lompatan
  isMultiJumping = false;
  activeJumper = null;
  selectedPiece = null;
  validMoves = [];

  // Jika mod Saman aktif dan pemain membuat langkah biasa (bukan makan) sedangkan dia ada peluang memakan musuh
  if (jumpRule === 'saman' && !wasCapture) {
    const capturesBefore = getPiecesWithCaptures(boardStateBeforeTurn, piece.player);
    if (capturesBefore.length > 0) {
      samanAvailable = true;
      samanablePieces = capturesBefore.map(p => {
        // Cari ke mana piece asal pergi (jika ia yang digerakkan)
        const currentPos = findNewPositionOfPiece(p, boardStateBeforeTurn, board);
        return currentPos || p;
      });
    } else {
      samanAvailable = false;
      samanablePieces = [];
    }
  } else {
    samanAvailable = false;
    samanablePieces = [];
  }

  // Tukar giliran
  currentTurn = currentTurn === 1 ? 2 : 1;
  
  updateSamanButtonUI();
  updateStatusAndScores();
  renderBoard();
  
  // Semak penamat game
  if (checkGameOver()) return;

  // Trigger AI jika tiba giliran AI
  if (gameMode === 'ai' && currentTurn === 2) {
    triggerAIMove();
  }
}

// Cari lokasi terkini buah jika ia telah berpindah
function findNewPositionOfPiece(startPos, beforeB, afterB) {
  if (afterB[startPos.r][startPos.c] !== null) {
    return startPos; // Tidak bergerak
  }
  const player = beforeB[startPos.r][startPos.c].player;
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      if (beforeB[r][c] === null && afterB[r][c] !== null && afterB[r][c].player === player) {
        return { r, c };
      }
    }
  }
  return null;
}

// --- 7. LOGIK DENDA SAMAN! (CONFISCATION) ---
function updateSamanButtonUI() {
  const btn = document.getElementById('btn-saman');
  const info = document.getElementById('saman-info');
  
  if (samanAvailable && !isMultiJumping) {
    if (gameMode === 'ai' && currentTurn === 2) {
      btn.classList.remove('active'); // Ejen AI tidak memerlukan butang fizikal menyala
    } else {
      btn.classList.add('active');
    }
    info.innerText = `⚠️ SAMAN DISEDIAKAN! Rampas buah Pemain ${currentTurn === 1 ? '2' : '1'} yang cuai!`;
  } else {
    btn.classList.remove('active');
    info.innerText = "Lawan tak makan buah anda? Saman untuk rampas buah mereka!";
  }
}

function executeSamanAction() {
  if (!samanAvailable || isMultiJumping) return;
  if (gameMode === 'ai' && currentTurn === 2) return;
  
  performSaman();
}

function performSaman() {
  sounds.playSaman();
  
  if (samanablePieces.length > 0) {
    const target = samanablePieces[0]; // Rampas buah yang cuai
    if (board[target.r][target.c]) {
      const victimPlayer = board[target.r][target.c].player;
      board[target.r][target.c] = null;
      showNotification(`Saman Berjaya! Buah Pemain ${victimPlayer} telah dirampas. ⚠️`);
    }
  }
  
  samanAvailable = false;
  samanablePieces = [];
  
  updateSamanButtonUI();
  updateStatusAndScores();
  renderBoard();
  
  checkGameOver();
}

// --- 8. PEMUTAKHIRAN STATUS & KEPUTUSAN GAME ---
function updateStatusAndScores() {
  const turnDisplay = document.getElementById('turn-display');
  
  if (currentTurn === 1) {
    turnDisplay.innerText = "PEMAIN 1";
    turnDisplay.className = "status-value turn-p1";
  } else {
    turnDisplay.innerText = gameMode === 'ai' ? "AI (BERFIKIR...)" : "PEMAIN 2";
    turnDisplay.className = "status-value turn-p2";
  }

  let p1Pieces = 0, p2Pieces = 0;
  let p1Kings = 0, p2Kings = 0;
  
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const piece = board[r][c];
      if (piece) {
        if (piece.player === 1) {
          p1Pieces++;
          if (piece.king) p1Kings++;
        } else {
          p2Pieces++;
          if (piece.king) p2Kings++;
        }
      }
    }
  }

  document.getElementById('score-p1').innerText = p1Pieces;
  document.getElementById('kings-p1').innerText = `Haji: ${p1Kings}`;
  
  document.getElementById('score-p2').innerText = p2Pieces;
  document.getElementById('kings-p2').innerText = `Haji: ${p2Kings}`;
}

function checkGameOver() {
  let p1Moves = 0;
  let p2Moves = 0;
  let p1Count = 0;
  let p2Count = 0;

  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const p = board[r][c];
      if (p) {
        if (p.player === 1) {
          p1Count++;
          p1Moves += getLegalMovesForPiece(board, r, c, 1).length;
        } else {
          p2Count++;
          p2Moves += getLegalMovesForPiece(board, r, c, 2).length;
        }
      }
    }
  }

  if (p1Count === 0 || (currentTurn === 1 && p1Moves === 0)) {
    endGame(2);
    return true;
  }
  if (p2Count === 0 || (currentTurn === 2 && p2Moves === 0)) {
    endGame(1);
    return true;
  }
  return false;
}

function endGame(winner) {
  const overlay = document.getElementById('victory-overlay');
  const title = document.getElementById('victory-title');
  const subtitle = document.getElementById('victory-subtitle');
  
  overlay.classList.add('active');
  
  if (winner === 1) {
    title.innerText = "TAHNIAH!";
    title.className = "victory-title p1";
    subtitle.innerText = "Pemain 1 Menang Cemerlang!";
    spawnConfetti();
  } else {
    title.innerText = "PERMAINAN TAMAT";
    title.className = "victory-title p2";
    subtitle.innerText = gameMode === 'ai' ? "Kecerdasan AI Menewaskan Anda!" : "Pemain 2 Memenangi Perlawanan!";
  }
}

function showNotification(msg, type = "info") {
  const notif = document.getElementById('notification');
  notif.innerText = msg;
  notif.className = 'game-notification';
  if (type === "warning") {
    notif.classList.add('warning');
  }
  notif.classList.add('active');
  
  setTimeout(() => {
    notif.classList.remove('active');
  }, 3500);
}

function spawnConfetti() {
  const container = document.getElementById('confetti-holder');
  container.innerHTML = '';
  const colors = ['#00f0ff', '#ff007f', '#ffd700', '#00ff80', '#ffffff'];
  
  for (let i = 0; i < 80; i++) {
    const p = document.createElement('div');
    p.classList.add('confetti-particle');
    p.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    p.style.left = Math.random() * 100 + '%';
    p.style.top = Math.random() * -20 + 'px';
    p.style.width = Math.random() * 8 + 4 + 'px';
    p.style.height = Math.random() * 12 + 6 + 'px';
    p.style.animationDuration = Math.random() * 2 + 1.5 + 's';
    p.style.animationDelay = Math.random() * 1 + 's';
    container.appendChild(p);
  }
}

// --- 9. KECERDASAN BUATAN AI (MINIMAX + ALPHA BETA PRUNING) ---

// Menjana semua siri lompatan penuh (complete capture paths) untuk piece (r, c)
function getCompleteCapturePaths(b, r, c, player, visitedCaptured = new Set()) {
  const piece = b[r][c];
  if (!piece) return [];
  
  const jumps = getSingleJumpsForPiece(b, r, c, player, visitedCaptured);
  if (jumps.length === 0) {
    return [];
  }
  
  let paths = [];
  for (let jump of jumps) {
    let nextB = cloneBoard(b);
    nextB[jump.to.r][jump.to.c] = nextB[jump.from.r][jump.from.c];
    nextB[jump.from.r][jump.from.c] = null;
    nextB[jump.jumped.r][jump.jumped.c] = null;
    
    let promoted = false;
    if (!piece.king) {
      if ((player === 1 && jump.to.r === 0) || (player === 2 && jump.to.r === boardSize - 1)) {
        nextB[jump.to.r][jump.to.c].king = true;
        promoted = true;
      }
    }
    
    let nextVisited = new Set(visitedCaptured);
    nextVisited.add(`${jump.jumped.r},${jump.jumped.c}`);
    
    if (promoted) {
      // Naik Haji menamatkan giliran makan serta-merta
      paths.push({
        sequence: [jump],
        finalBoard: nextB
      });
    } else {
      let subPaths = getCompleteCapturePaths(nextB, jump.to.r, jump.to.c, player, nextVisited);
      if (subPaths.length === 0) {
        paths.push({
          sequence: [jump],
          finalBoard: nextB
        });
      } else {
        for (let subPath of subPaths) {
          paths.push({
            sequence: [jump, ...subPath.sequence],
            finalBoard: subPath.finalBoard
          });
        }
      }
    }
  }
  return paths;
}

// Menjana senarai penuh pergerakan turn lengkap untuk player (untuk pencarian AI)
function getAllCompleteMovesForPlayer(b, player) {
  const capturingPieces = getPiecesWithCaptures(b, player);
  let allMoves = [];
  
  if (capturingPieces.length > 0) {
    // Terdapat peluang makan
    for (let pos of capturingPieces) {
      const paths = getCompleteCapturePaths(b, pos.r, pos.c, player);
      allMoves.push(...paths);
    }
    
    // Jika peraturan saman, jalan biasa dibenarkan (cuma AI biasanya menolak denda)
    if (jumpRule === 'saman') {
      for (let r = 0; r < boardSize; r++) {
        for (let c = 0; c < boardSize; c++) {
          if (b[r][c] && b[r][c].player === player) {
            const normals = getNormalMovesForPiece(b, r, c, player);
            for (let m of normals) {
              let nextB = cloneBoard(b);
              nextB[m.to.r][m.to.c] = nextB[m.from.r][m.from.c];
              nextB[m.from.r][m.from.c] = null;
              
              if (!nextB[m.to.r][m.to.c].king) {
                if ((player === 1 && m.to.r === 0) || (player === 2 && m.to.r === boardSize - 1)) {
                  nextB[m.to.r][m.to.c].king = true;
                }
              }
              allMoves.push({
                sequence: [m],
                finalBoard: nextB
              });
            }
          }
        }
      }
    }
  } else {
    // Tiada lompatan, jana semua gerakan biasa
    for (let r = 0; r < boardSize; r++) {
      for (let c = 0; c < boardSize; c++) {
        if (b[r][c] && b[r][c].player === player) {
          const normals = getNormalMovesForPiece(b, r, c, player);
          for (let m of normals) {
            let nextB = cloneBoard(b);
            nextB[m.to.r][m.to.c] = nextB[m.from.r][m.from.c];
            nextB[m.from.r][m.from.c] = null;
            
            if (!nextB[m.to.r][m.to.c].king) {
              if ((player === 1 && m.to.r === 0) || (player === 2 && m.to.r === boardSize - 1)) {
                nextB[m.to.r][m.to.c].king = true;
              }
            }
            allMoves.push({
              sequence: [m],
              finalBoard: nextB
            });
          }
        }
      }
    }
  }
  
  return allMoves;
}

function triggerAIMove() {
  // Jika denda saman boleh dikenakan pada Player 1, AI wajib laksanakan serta merta!
  if (samanAvailable) {
    setTimeout(() => {
      showNotification("AI mengesan kesalahan: SAMAN DIKENAKAN! ⚠️", "warning");
      performSaman();
      setTimeout(makeAIMoveDecision, 1000);
    }, 800);
  } else {
    setTimeout(makeAIMoveDecision, 800);
  }
}

function makeAIMoveDecision() {
  let depth = 3;
  if (aiDifficulty === 'easy') depth = 1;
  else if (aiDifficulty === 'medium') depth = 3;
  else if (aiDifficulty === 'hard') depth = 4;

  // Rekod board asal sebelum AI menggerakkan buah (untuk pengiraan saman P1 nanti)
  boardStateBeforeTurn = cloneBoard(board);

  const startTime = performance.now();
  const bestMove = getBestMoveForAI(board, depth);
  const endTime = performance.now();
  
  console.log(`AI fikir mengambil masa: ${(endTime - startTime).toFixed(1)}ms pada kedalaman ${depth}`);

  if (bestMove) {
    animateAIMove(bestMove);
  } else {
    checkGameOver();
  }
}

function getBestMoveForAI(currentBoard, maxDepth) {
  const legalMoves = getAllCompleteMovesForPlayer(currentBoard, 2);
  if (legalMoves.length === 0) return null;
  if (legalMoves.length === 1) return legalMoves[0];

  let bestMove = null;
  let bestValue = -Infinity;
  let alpha = -Infinity;
  let beta = Infinity;

  // Letakkan pergerakan memakan di hadapan
  legalMoves.sort((a, b) => {
    const aIsCap = a.sequence[0].jumped ? 1 : 0;
    const bIsCap = b.sequence[0].jumped ? 1 : 0;
    return bIsCap - aIsCap;
  });

  for (let move of legalMoves) {
    const val = minimax(move.finalBoard, maxDepth - 1, alpha, beta, false);
    
    if (val > bestValue) {
      bestValue = val;
      bestMove = move;
    }
    alpha = Math.max(alpha, bestValue);
  }
  
  return bestMove;
}

function minimax(tempBoard, depth, alpha, beta, isMaximizing) {
  const score = evaluateBoard(tempBoard);
  if (depth === 0 || Math.abs(score) > 50000) {
    return score;
  }

  if (isMaximizing) {
    const moves = getAllCompleteMovesForPlayer(tempBoard, 2);
    if (moves.length === 0) return -100000 + (4 - depth);
    
    let maxEval = -Infinity;
    moves.sort((a, b) => (b.sequence[0].jumped ? 1 : 0) - (a.sequence[0].jumped ? 1 : 0));

    for (let move of moves) {
      const evalVal = minimax(move.finalBoard, depth - 1, alpha, beta, false);
      maxEval = Math.max(maxEval, evalVal);
      alpha = Math.max(alpha, evalVal);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    const moves = getAllCompleteMovesForPlayer(tempBoard, 1);
    if (moves.length === 0) return 100000 - (4 - depth);
    
    let minEval = Infinity;
    moves.sort((a, b) => (b.sequence[0].jumped ? 1 : 0) - (a.sequence[0].jumped ? 1 : 0));

    for (let move of moves) {
      const evalVal = minimax(move.finalBoard, depth - 1, alpha, beta, true);
      minEval = Math.min(minEval, evalVal);
      beta = Math.min(beta, evalVal);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

function evaluateBoard(b) {
  let score = 0;
  
  for (let r = 0; r < boardSize; r++) {
    for (let c = 0; c < boardSize; c++) {
      const piece = b[r][c];
      if (piece) {
        let pieceVal = 0;
        
        if (!piece.king) {
          pieceVal = 100;
          if (piece.player === 2) {
            pieceVal += r * 8; // Player 2 (AI) makin hampir ke bawah (row bertambah) makin bagus
          } else {
            pieceVal += (boardSize - 1 - r) * 8; // Player 1 makin tinggi makin bagus
          }
        } else {
          pieceVal = 280;
        }

        // Keselamatan tepi
        if (c === 0 || c === boardSize - 1) {
          pieceVal += 12;
        }

        if (piece.player === 2) {
          score += pieceVal;
        } else {
          score -= pieceVal;
        }
      }
    }
  }

  score += Math.random() * 4 - 2; // rawak kecil
  return score;
}

// Animasi langkah AI di papan secara berturutan (multi-step animation)
function animateAIMove(movePath, index = 0) {
  if (index < movePath.sequence.length) {
    const step = movePath.sequence[index];
    const fromR = step.from.r;
    const fromC = step.from.c;
    const toR = step.to.r;
    const toC = step.to.c;
    
    const piece = board[fromR][fromC];
    if (piece) {
      board[toR][toC] = piece;
      board[fromR][fromC] = null;
      
      if (step.jumped) {
        board[step.jumped.r][step.jumped.c] = null;
        sounds.playCapture();
      } else {
        sounds.playMove();
      }

      // Semak naik haji AI
      if (!piece.king && toR === boardSize - 1) {
        board[toR][toC].king = true;
        sounds.playHaji();
        showNotification("Buah AI (Pemain 2) Naik Haji! 👑");
      }
    }
    
    renderBoard();
    
    setTimeout(() => {
      animateAIMove(movePath, index + 1);
    }, 600);
  } else {
    // Selesai semua pergerakan AI
    const wasCapturePath = movePath.sequence[0].jumped ? true : false;
    
    if (jumpRule === 'saman' && !wasCapturePath) {
      const capturesBefore = getPiecesWithCaptures(boardStateBeforeTurn, 2);
      if (capturesBefore.length > 0) {
        samanAvailable = true;
        samanablePieces = capturesBefore.map(p => {
          const currentPos = findNewPositionOfPiece(p, boardStateBeforeTurn, board);
          return currentPos || p;
        });
      } else {
        samanAvailable = false;
        samanablePieces = [];
      }
    } else {
      samanAvailable = false;
      samanablePieces = [];
    }

    currentTurn = 1; // Kembali giliran pemain manusia
    
    updateSamanButtonUI();
    updateStatusAndScores();
    renderBoard();
    
    checkGameOver();
  }
}
