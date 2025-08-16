/*
 * map.js — Dungeon map generation and navigation logic.
 *
 * This script builds a Slay‑the‑Spire style node map for the Frostbound Trials.
 * The player begins at the bottom row, chooses a path upward through
 * a branching set of encounters, and ultimately faces a single boss at
 * the top of the map. All state (map layout and current position) is
 * persisted via save.js so the player can return to the map after
 * combat or events.
 */

(function () {
  // Configuration constants
  const ROWS = 8;        // Total number of rows in the map (including boss row)
  const COLS = 3;        // Number of columns per row
  const BOSS_ROW = 0;    // Index of the topmost row (boss row)
  const START_ROW = ROWS - 1; // Index of the bottom row where the run begins

  // Weighted node type distribution for the intermediate rows
  const TYPE_WEIGHTS = [
    { type: 'elite', weight: 0.10 },
    { type: 'shop',  weight: 0.05 },
    { type: 'campfire', weight: 0.10 },
    { type: 'mystery', weight: 0.15 },
    { type: 'battle', weight: 0.60 }
  ];

  // A simple weighted random picker.  It iterates over the list of
  // weights, subtracting from the random accumulator until it finds
  // the bucket the number falls into.
  function randomType() {
    const r = Math.random();
    let accumulator = 0;
    for (const entry of TYPE_WEIGHTS) {
      accumulator += entry.weight;
      if (r <= accumulator) return entry.type;
    }
    // Fallback in case of floating point imprecision
    return TYPE_WEIGHTS[TYPE_WEIGHTS.length - 1].type;
  }

  // Generate a new map layout.  Returns a 2D array where each entry
  // represents a node.  Each node contains its type and row/col.
  function generateMap() {
    const map = [];
    for (let row = 0; row < ROWS; row++) {
      const rowNodes = [];
      for (let col = 0; col < COLS; col++) {
        let type;
        if (row === BOSS_ROW) {
          // Only place a single boss in the centre; other cells are empty
          type = col === 1 ? 'boss' : 'empty';
        } else if (row === START_ROW) {
          // The starting row is always comprised of battle encounters
          type = 'battle';
        } else {
          // Otherwise choose a weighted random type
          type = randomType();
        }
        rowNodes.push({ row, col, type });
      }
      map.push(rowNodes);
    }
    return map;
  }

  // Retrieve the saved run data from localStorage.  If the run data
  // includes a map, position and visited path, return it; otherwise
  // return null.
  function loadRun() {
    const data = loadGame();
    if (data && data.map && Array.isArray(data.map)) {
      return data;
    }
    return null;
  }

  // Persist the current run (map, position, visited path) using the
  // saveGame function from save.js.  Existing keys will be merged with
  // new ones so that other parts of the app can store additional data.
  function saveRun(partial) {
    const existing = loadGame() || {};
    const updated = { ...existing, ...partial };
    saveGame(updated);
  }

  // Determine whether the given node is currently available for
  // selection.  The player can always select any node in the starting
  // row if no position is recorded.  Otherwise, only nodes in the
  // immediate row above the last visited node and within ±1 column
  // distance are permitted.  Empty nodes are never selectable.
  function isNodeClickable(node, runState) {
    if (node.type === 'empty') return false;
    // No previous position: allow starting row
    if (!runState || !runState.position) {
      return node.row === START_ROW;
    }
    const { row: curRow, col: curCol } = runState.position;
    // Only allow nodes exactly one row above current
    if (node.row !== curRow - 1) return false;
    // Allow same column or adjacent columns
    return Math.abs(node.col - curCol) <= 1;
  }

  // Clear and rebuild the map container based on the provided layout and
  // run state.  Nodes which cannot be selected are marked as locked.
  function renderMap(map, runState) {
    const container = document.getElementById('map-container');
    container.innerHTML = '';
    map.forEach(rowNodes => {
      const rowEl = document.createElement('div');
      rowEl.classList.add('map-row');
      rowNodes.forEach(node => {
        const nodeEl = document.createElement('div');
        nodeEl.classList.add('map-node');
        nodeEl.dataset.row = node.row;
        nodeEl.dataset.col = node.col;
        nodeEl.dataset.type = node.type;

        // Assign a data attribute for visited nodes so we can style them
        const visitedKey = `${node.row}-${node.col}`;
        if (runState && runState.visited && runState.visited.includes(visitedKey)) {
          nodeEl.classList.add('visited');
        }

        // Handle empty placeholders in the boss row: hide them
        if (node.type === 'empty') {
          nodeEl.classList.add('empty');
          // No inner content or events for empty nodes
        } else {
          // Set an emoji for each type
          nodeEl.textContent = getEmojiForType(node.type);
        }

        // Determine if the node is selectable at this time
        if (isNodeClickable(node, runState)) {
          nodeEl.classList.add('clickable');
          nodeEl.addEventListener('click', () => handleNodeClick(node));
        } else {
          nodeEl.classList.add('locked');
        }
        // Tooltip behavior on hover
        nodeEl.addEventListener('mouseenter', evt => showTooltip(evt, getTooltipForType(node.type)));
        nodeEl.addEventListener('mouseleave', hideTooltip);
        rowEl.appendChild(nodeEl);
      });
      container.appendChild(rowEl);
    });
    // Once the DOM is built we can draw connecting lines.  Defer drawing
    // to the next animation frame so that the browser has completed
    // layout calculations.  Without this defer, some nodes (notably
    // those in the start row) may not yet have accurate bounding boxes,
    // causing their connections to be skipped.
    window.requestAnimationFrame(() => drawConnections(map));
  }

  // Returns an emoji representing the given node type.  These visuals
  // help the player identify the type of encounter quickly.
  function getEmojiForType(type) {
    switch (type) {
      case 'battle': return '⚔️';
      case 'elite': return '💀';
      case 'boss': return '👑';
      case 'shop': return '🛒';
      case 'campfire': return '🔥';
      case 'mystery': return '❓';
      default: return '';
    }
  }

  // Provide a tooltip description for each node type.  This text
  // appears when the user hovers over a node.
  function getTooltipForType(type) {
    switch (type) {
      case 'battle': return 'A standard enemy encounter';
      case 'elite': return 'A tough elite encounter with greater rewards';
      case 'boss': return 'The final boss battle!';
      case 'shop': return 'A shop where you can purchase items';
      case 'campfire': return 'Rest and recover your health';
      case 'mystery': return 'A mysterious event';
      default: return '';
    }
  }

  // Draw lines connecting each node to its possible successors in the row
  // above.  The lines are drawn over the SVG overlay.  We compute
  // relative coordinates so they remain aligned even when the page is
  // scrolled.
  function drawConnections(map) {
    const svg = document.getElementById('map-connections');
    const container = document.getElementById('map-container');
    if (!svg || !container) return;
    // Clear previous lines
    svg.innerHTML = '';
    // Size the SVG to match the container's dimensions.  This ensures the
    // coordinate system for lines aligns with the map nodes and prevents
    // lines from being clipped or hidden on the start row.
    const containerRect = container.getBoundingClientRect();
    svg.setAttribute('width', containerRect.width);
    svg.setAttribute('height', containerRect.height);
    /**
     * Get the centre coordinate and radius of a given node.  The radius is
     * half the width of the node element.  Coordinates are calculated
     * relative to the map container so the SVG lines align correctly.
     */
    function getNodeInfo(row, col) {
      const selector = `.map-node[data-row="${row}"][data-col="${col}"]`;
      const el = container.querySelector(selector);
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2 - containerRect.left;
      const cy = rect.top + rect.height / 2 - containerRect.top;
      const r = rect.width / 2;
      return { x: cx, y: cy, r };
    }
    // Iterate from the bottom row up to the second row
    for (let row = START_ROW; row > 0; row--) {
      for (let col = 0; col < COLS; col++) {
        const node = map[row][col];
        if (!node || node.type === 'empty') continue;
        const fromInfo = getNodeInfo(row, col);
        if (!fromInfo) continue;
        // Connect to possible successors in the row above (row-1)
        for (let offset = -1; offset <= 1; offset++) {
          const targetCol = col + offset;
          if (targetCol < 0 || targetCol >= COLS) continue;
          const targetNode = map[row - 1][targetCol];
          if (!targetNode || targetNode.type === 'empty') continue;
          const toInfo = getNodeInfo(row - 1, targetCol);
          if (!toInfo) continue;
          // Compute trimmed start/end points so the line does not cross inside the nodes
          const dx = toInfo.x - fromInfo.x;
          const dy = toInfo.y - fromInfo.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (!dist) continue;
          const pad = 4; // extra beyond the radius to fully hide the line inside the node
          const x1 = fromInfo.x + dx * ((fromInfo.r + pad) / dist);
          const y1 = fromInfo.y + dy * ((fromInfo.r + pad) / dist);
          const x2 = toInfo.x - dx * ((toInfo.r + pad) / dist);
          const y2 = toInfo.y - dy * ((toInfo.r + pad) / dist);
          const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
          line.setAttribute('x1', x1);
          line.setAttribute('y1', y1);
          line.setAttribute('x2', x2);
          line.setAttribute('y2', y2);
          // Set stroke styling on the line.  These attributes mirror the
          // default CSS but are specified here so that the lines are
          // correctly styled even if external styles are overridden.
          line.setAttribute('stroke', '#888');
          line.setAttribute('stroke-width', '2');
          line.setAttribute('stroke-dasharray', '4 6');
          line.setAttribute('stroke-linecap', 'round');
          svg.appendChild(line);
        }
      }
    }
    // Note: previously debugging code existed here to draw a test line and
    // update the document title.  That code has been removed for the final
    // implementation.
  }

  // Display a tooltip near the cursor with descriptive text
  function showTooltip(evt, text) {
    const tooltip = document.getElementById('tooltip');
    tooltip.textContent = text;
    tooltip.style.left = `${evt.clientX + 10}px`;
    tooltip.style.top = `${evt.clientY + 10}px`;
    tooltip.style.opacity = '1';
  }
  function hideTooltip() {
    const tooltip = document.getElementById('tooltip');
    tooltip.style.opacity = '0';
  }

  // Handle a click on a node.  Update the run state, persist it,
  // then route the player to the appropriate page based on the node type.
  function handleNodeClick(node) {
    let runState = loadRun();
    if (!runState) {
      runState = { map: null, position: null, visited: [] };
    }
    // Update the player's current position and mark this node as visited
    runState.position = { row: node.row, col: node.col };
    const key = `${node.row}-${node.col}`;
    if (!runState.visited) runState.visited = [];
    if (!runState.visited.includes(key)) {
      runState.visited.push(key);
    }
    // Persist the run state
    saveRun(runState);
    // Take an action based on the node type
    switch (node.type) {
      case 'battle':
      case 'elite':
      case 'boss':
        // Navigate to combat; elite/boss could be distinguished later
        window.location.href = 'combat.html';
        break;
      case 'shop':
        alert('Shop functionality not yet implemented.');
        break;
      case 'campfire':
        alert('Campfire functionality not yet implemented.');
        break;
      case 'mystery':
        alert('A mysterious event occurs...');
        break;
      default:
        break;
    }
  }

  // Initialize the map: load or generate the map, then render it
  function init() {
    let runState = loadRun();
    let map;
    if (!runState || !runState.map) {
      map = generateMap();
      runState = runState || {};
      runState.map = map;
      runState.position = null;
      runState.visited = [];
      saveRun(runState);
    } else {
      map = runState.map;
    }
    renderMap(map, runState);
  }

  // Defer initialization until DOM is fully ready
  document.addEventListener('DOMContentLoaded', init);
})();