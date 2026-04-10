const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const CANVAS_WIDTH = canvas.width;
const CANVAS_HEIGHT = canvas.height;
const SCORE_AREA_HEIGHT = 64;
const BOARD_SIZE = 8;
const CELL_SIZE = 60;
const BOARD_LEFT = 0;
const BOARD_TOP = SCORE_AREA_HEIGHT;
const BOARD_WIDTH = CELL_SIZE * BOARD_SIZE;
const BOARD_HEIGHT = CELL_SIZE * BOARD_SIZE;
const QUEUE_HEIGHT = CANVAS_HEIGHT - BOARD_TOP - BOARD_HEIGHT;

const board = Array.from({ length: BOARD_SIZE }, () => Array(BOARD_SIZE).fill(0));

const BLOCK_SHAPES = {
  I1: [[1]],
  I2: [[1, 1]],
  I3: [[1, 1, 1]],
  I4: [[1, 1, 1, 1]],
  I5: [[1, 1, 1, 1, 1]],
  O2: [[1, 1], [1, 1]],
  R23: [[1, 1, 1], [1, 1, 1]],
  R33: [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  L3: [[1, 0], [1, 0], [1, 1]],
  J3: [[0, 1], [0, 1], [1, 1]],
  T3: [[1, 1, 1], [0, 1, 0]],
  S3: [[0, 1, 1], [1, 1, 0]],
  Z3: [[1, 1, 0], [0, 1, 1]],
};

const BLOCK_COLORS = {
  I1: '#f2c94c',
  I2: '#56ccf2',
  I3: '#6fcf97',
  I4: '#bb6bd9',
  I5: '#f2994a',
  O2: '#eb5757',
  R23: '#f5a623',
  R33: '#2d9cdb',
  L3: '#2d9cdb',
  J3: '#27ae60',
  T3: '#9b51e0',
  S3: '#219653',
  Z3: '#eb5757',
};

const BLOCK_DISTRIBUTION = [
  'I1', 'I2', 'I2', 'I2',
  'I3', 'I3', 'I3',
  'I4', 'I4',
  'I5',
  'O2', 'O2', 'O2',
  'R23', 'R23', 'R23',
  'R33', 'R33',
  'L3', 'J3', 'T3', 'S3', 'Z3',
];

let currentScore = 0;
let bestScore = 0;
let comboStage = 0;
let placementsSinceLastClear = 0;
let gameOver = false;
let lastLineHighlight = null;
const BASE_LINE_SCORE = 100;
const queue = [];
let dragState = {
  active: false,
  index: null,
  blockKey: null,
  offsetX: 0,
  offsetY: 0,
  x: 0,
  y: 0,
};

function loadBestScore() {
  const saved = window.localStorage.getItem('blockBlastBest');
  bestScore = saved ? Number(saved) : 0;
}

function getRandomBlockKey() {
  return BLOCK_DISTRIBUTION[Math.floor(Math.random() * BLOCK_DISTRIBUTION.length)];
}

function fillQueue() {
  if (queue.length === 0) {
    for (let i = 0; i < 3; i += 1) {
      queue.push(getRandomBlockKey());
    }
  }
  updateGameOverStatus();
}

function hasAnyValidPlacement() {
  return queue.some((blockKey) => {
    const shape = BLOCK_SHAPES[blockKey];
    const maxRow = BOARD_SIZE - shape.length;
    const maxCol = BOARD_SIZE - shape[0].length;

    for (let row = 0; row <= maxRow; row++) {
      for (let col = 0; col <= maxCol; col++) {
        if (canPlaceBlockAt(blockKey, row, col)) {
          return true;
        }
      }
    }
    return false;
  });
}

function updateGameOverStatus() {
  gameOver = !hasAnyValidPlacement();
}

function getQueueSlotGeometry(index) {
  const slotWidth = 160;
  const slotHeight = QUEUE_HEIGHT - 24;
  const totalWidth = slotWidth * 3 + 24 * 2;
  const startX = (CANVAS_WIDTH - totalWidth) / 2;
  const startY = BOARD_TOP + BOARD_HEIGHT + 12;

  return {
    x: startX + index * (slotWidth + 24),
    y: startY,
    width: slotWidth,
    height: slotHeight,
  };
}

function isInsideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

function drawBackground() {
  ctx.fillStyle = '#0f0f0f';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function drawScorePanel() {
  ctx.fillStyle = '#161616';
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCORE_AREA_HEIGHT);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.font = '700 26px Inter, system-ui, sans-serif';
  ctx.fillText(`Score: ${currentScore}`, 24, 32);
  ctx.font = '500 18px Inter, system-ui, sans-serif';
  ctx.fillText(`Best: ${bestScore}`, 24, 56);

  if (comboStage > 0) {
    ctx.fillStyle = '#f2994a';
    ctx.font = '600 18px Inter, system-ui, sans-serif';
    ctx.fillText(`Combo x${(comboStage * 1.5).toFixed(2)}`, CANVAS_WIDTH - 200, 40);
  }
}

function drawBoardCells() {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const blockKey = board[row][col];
      if (!blockKey) {
        continue;
      }

      ctx.fillStyle = BLOCK_COLORS[blockKey] || '#ffffff';
      ctx.fillRect(
        BOARD_LEFT + col * CELL_SIZE + 2,
        BOARD_TOP + row * CELL_SIZE + 2,
        CELL_SIZE - 4,
        CELL_SIZE - 4
      );
    }
  }
}

function drawBoardGrid() {
  drawBoardCells();
  drawLineHighlights();

  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 2;

  for (let x = 0; x <= BOARD_SIZE; x++) {
    const px = BOARD_LEFT + x * CELL_SIZE;
    ctx.beginPath();
    ctx.moveTo(px, BOARD_TOP);
    ctx.lineTo(px, BOARD_TOP + BOARD_HEIGHT);
    ctx.stroke();
  }

  for (let y = 0; y <= BOARD_SIZE; y++) {
    const py = BOARD_TOP + y * CELL_SIZE;
    ctx.beginPath();
    ctx.moveTo(BOARD_LEFT, py);
    ctx.lineTo(BOARD_LEFT + BOARD_WIDTH, py);
    ctx.stroke();
  }
}

function getBoardCellCoordinates(x, y) {
  const relativeX = x - BOARD_LEFT;
  const relativeY = y - BOARD_TOP;
  const col = Math.floor(relativeX / CELL_SIZE);
  const row = Math.floor(relativeY / CELL_SIZE);
  return { row, col };
}

function canPlaceBlockAt(blockKey, row, col) {
  const shape = BLOCK_SHAPES[blockKey];

  for (let shapeRow = 0; shapeRow < shape.length; shapeRow++) {
    for (let shapeCol = 0; shapeCol < shape[shapeRow].length; shapeCol++) {
      if (shape[shapeRow][shapeCol] !== 1) {
        continue;
      }

      const boardRow = row + shapeRow;
      const boardCol = col + shapeCol;

      if (
        boardRow < 0 ||
        boardRow >= BOARD_SIZE ||
        boardCol < 0 ||
        boardCol >= BOARD_SIZE ||
        board[boardRow][boardCol]
      ) {
        return false;
      }
    }
  }

  return true;
}

function placeBlockAt(blockKey, row, col) {
  const shape = BLOCK_SHAPES[blockKey];

  for (let shapeRow = 0; shapeRow < shape.length; shapeRow++) {
    for (let shapeCol = 0; shapeCol < shape[shapeRow].length; shapeCol++) {
      if (shape[shapeRow][shapeCol] === 1) {
        board[row + shapeRow][col + shapeCol] = blockKey;
      }
    }
  }
}

function drawLineHighlights() {
  if (!lastLineHighlight || Date.now() > lastLineHighlight.expireAt) {
    lastLineHighlight = null;
    return;
  }

  ctx.globalAlpha = 0.35;
  ctx.fillStyle = lastLineHighlight.color;

  lastLineHighlight.rows.forEach((row) => {
    ctx.fillRect(BOARD_LEFT, BOARD_TOP + row * CELL_SIZE, BOARD_WIDTH, CELL_SIZE);
  });

  lastLineHighlight.cols.forEach((col) => {
    ctx.fillRect(BOARD_LEFT + col * CELL_SIZE, BOARD_TOP, CELL_SIZE, BOARD_HEIGHT);
  });

  ctx.globalAlpha = 1;
}

function findFullRows() {
  const rows = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    if (board[row].every((cell) => cell)) {
      rows.push(row);
    }
  }
  return rows;
}

function findFullCols() {
  const cols = [];
  for (let col = 0; col < BOARD_SIZE; col++) {
    let full = true;
    for (let row = 0; row < BOARD_SIZE; row++) {
      if (!board[row][col]) {
        full = false;
        break;
      }
    }
    if (full) {
      cols.push(col);
    }
  }
  return cols;
}

function clearLines(rows, cols) {
  rows.forEach((row) => {
    for (let col = 0; col < BOARD_SIZE; col++) {
      board[row][col] = 0;
    }
  });

  cols.forEach((col) => {
    for (let row = 0; row < BOARD_SIZE; row++) {
      board[row][col] = 0;
    }
  });
}

function updateScore(removedRows, removedCols) {
  const totalRemoved = removedRows + removedCols;
  if (totalRemoved === 0) {
    return;
  }

  const multiplier = comboStage > 0 ? comboStage * 1.5 : 1;
  const scoreGain = Math.round(totalRemoved * BASE_LINE_SCORE * multiplier);
  currentScore += scoreGain;

  if (currentScore > bestScore) {
    bestScore = currentScore;
    window.localStorage.setItem('blockBlastBest', String(bestScore));
  }
}

function processBoardAfterPlacement(blockKey) {
  const removedRows = findFullRows();
  const removedCols = findFullCols();
  const totalRemoved = removedRows.length + removedCols.length;

  placementsSinceLastClear += 1;

  if (totalRemoved > 0) {
    lastLineHighlight = {
      rows: removedRows,
      cols: removedCols,
      color: BLOCK_COLORS[blockKey] || '#ffffff',
      expireAt: Date.now() + 360,
    };
    clearLines(removedRows, removedCols);

    if (placementsSinceLastClear <= 5) {
      comboStage += 1;
    } else {
      comboStage = 1;
    }
    placementsSinceLastClear = 0;
  }

  if (placementsSinceLastClear > 5) {
    comboStage = 0;
  }

  updateScore(removedRows.length, removedCols.length);
  updateGameOverStatus();
}

function drawGhostPreview() {
  if (!dragState.active || dragState.blockKey === null) {
    return;
  }

  const dropX = dragState.x - dragState.offsetX;
  const dropY = dragState.y - dragState.offsetY;
  const { row, col } = getBoardCellCoordinates(dropX, dropY);

  if (
    dropX >= BOARD_LEFT &&
    dropX < BOARD_LEFT + BOARD_WIDTH &&
    dropY >= BOARD_TOP &&
    dropY < BOARD_TOP + BOARD_HEIGHT &&
    canPlaceBlockAt(dragState.blockKey, row, col)
  ) {
    const snapX = BOARD_LEFT + col * CELL_SIZE;
    const snapY = BOARD_TOP + row * CELL_SIZE;
    drawBlockShape(dragState.blockKey, snapX + 2, snapY + 2, CELL_SIZE, 0.35);
  }
}

function drawBlockShape(blockKey, x, y, cellSize, alpha = 1) {
  const shape = BLOCK_SHAPES[blockKey];
  const blockColor = BLOCK_COLORS[blockKey] || '#ffffff';

  ctx.globalAlpha = alpha;
  ctx.fillStyle = blockColor;

  for (let row = 0; row < shape.length; row++) {
    for (let col = 0; col < shape[row].length; col++) {
      if (shape[row][col] === 1) {
        ctx.fillRect(x + col * cellSize, y + row * cellSize, cellSize - 4, cellSize - 4);
      }
    }
  }

  ctx.globalAlpha = 1;
}

function drawQueue() {
  const slotWidth = 150;
  const slotHeight = QUEUE_HEIGHT - 24;
  const totalWidth = slotWidth * 3 + 24 * 2;
  const startX = (CANVAS_WIDTH - totalWidth) / 2;
  const startY = BOARD_TOP + BOARD_HEIGHT + 12;

  ctx.fillStyle = '#161616';
  ctx.fillRect(0, BOARD_TOP + BOARD_HEIGHT, CANVAS_WIDTH, QUEUE_HEIGHT);

  queue.forEach((blockKey, index) => {
    const slotX = startX + index * (slotWidth + 24);
    const slotY = startY;

    ctx.strokeStyle = '#2b2b2b';
    ctx.lineWidth = 2;
    ctx.fillStyle = '#1f1f1f';
    ctx.fillRect(slotX, slotY, slotWidth, slotHeight);
    ctx.strokeRect(slotX, slotY, slotWidth, slotHeight);

    if (dragState.active && dragState.index === index) {
      return;
    }

    const shape = BLOCK_SHAPES[blockKey];
    const cellSize = 18;
    const shapeWidth = shape[0].length * cellSize;
    const shapeHeight = shape.length * cellSize;
    const offsetX = slotX + (slotWidth - shapeWidth) / 2;
    const offsetY = slotY + (slotHeight - shapeHeight) / 2;

    drawBlockShape(blockKey, offsetX, offsetY, cellSize);
  });
}

function drawDraggedBlock() {
  if (!dragState.active || dragState.blockKey === null) {
    return;
  }

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 10;
  drawBlockShape(dragState.blockKey, dragState.x - dragState.offsetX, dragState.y - dragState.offsetY, 18, 0.95);
  ctx.restore();
}

function drawGameOverOverlay() {
  ctx.fillStyle = 'rgba(10, 10, 10, 0.85)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 36px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);

  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText(`Final Score: ${currentScore}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 32);
}

function render() {
  drawBackground();
  drawScorePanel();
  drawBoardGrid();
  drawGhostPreview();
  drawQueue();
  drawDraggedBlock();

  if (gameOver) {
    drawGameOverOverlay();
  }
}

function gameLoop() {
  render();
  requestAnimationFrame(gameLoop);
}

function getCanvasPosition(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: event.clientX - rect.left,
    y: event.clientY - rect.top,
  };
}

function handleMouseDown(event) {
  if (gameOver) {
    return;
  }

  const { x, y } = getCanvasPosition(event);

  queue.forEach((blockKey, index) => {
    const slot = getQueueSlotGeometry(index);
    if (isInsideRect(x, y, slot)) {
      dragState.active = true;
      dragState.index = index;
      dragState.blockKey = blockKey;
      dragState.offsetX = x - slot.x;
      dragState.offsetY = y - slot.y;
      dragState.x = x;
      dragState.y = y;
    }
  });
}

function handleMouseMove(event) {
  if (gameOver || !dragState.active) {
    return;
  }

  const { x, y } = getCanvasPosition(event);
  dragState.x = x;
  dragState.y = y;
}

function handleMouseUp() {
  if (!dragState.active) {
    return;
  }

  const dropX = dragState.x - dragState.offsetX;
  const dropY = dragState.y - dragState.offsetY;
  const { row, col } = getBoardCellCoordinates(dropX, dropY);

  if (
    dropX >= BOARD_LEFT &&
    dropX < BOARD_LEFT + BOARD_WIDTH &&
    dropY >= BOARD_TOP &&
    dropY < BOARD_TOP + BOARD_HEIGHT &&
    canPlaceBlockAt(dragState.blockKey, row, col)
  ) {
    placeBlockAt(dragState.blockKey, row, col);
    processBoardAfterPlacement(dragState.blockKey);
    queue.splice(dragState.index, 1);
    fillQueue();
  }

  dragState.active = false;
  dragState.index = null;
  dragState.blockKey = null;
  dragState.offsetX = 0;
  dragState.offsetY = 0;
}

window.addEventListener('load', () => {
  loadBestScore();
  fillQueue();
  gameLoop();
  canvas.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
});
