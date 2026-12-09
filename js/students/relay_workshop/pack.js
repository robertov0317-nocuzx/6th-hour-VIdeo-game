// Portable Home and custom level for the FVGD class engine.
(() => {
const pack = {
  "schemaVersion": 1,
  "manifest": {
    "id": "relay_workshop",
    "name": "Relay Workshop",
    "author": "Class starter",
    "description": "Restore power by pairing numbered cells.",
    "iconColor": "purple",
    "position": {
      "x": 672,
      "y": 448
    },
    "width": 32,
    "height": 32,
    "levelId": "relay_board",
    "rewardId": "relay_charge"
  },
  "home": {
    "tileSize": 32,
    "width": 20,
    "height": 12,
    "spawnTile": {
      "x": 5,
      "y": 8
    },
    "interactables": [
      {
        "type": "npc",
        "id": "coach",
        "name": "Switchkeeper",
        "dialogueKey": "mission",
        "tileX": 4,
        "tileY": 2
      },
      {
        "type": "portal",
        "id": "mission",
        "name": "Relay Board",
        "levelId": "relay_board",
        "tileX": 14,
        "tileY": 4,
        "width": 48,
        "height": 48
      },
      {
        "type": "savePoint",
        "id": "save",
        "name": "Save",
        "tileX": 12,
        "tileY": 8
      },
      {
        "type": "submitPoint",
        "id": "review",
        "name": "Review",
        "tileX": 16,
        "tileY": 8
      },
      {
        "type": "exit",
        "id": "exit",
        "name": "Exit",
        "tileX": 4,
        "tileY": 9,
        "width": 64,
        "height": 32
      }
    ]
  },
  "dialogue": {
    "mission": {
      "speaker": "Switchkeeper",
      "lines": [
        "The workshop is running on backup power. Take the purple portal to the relay board.",
        "Drop cells beside a neighbor so their numbers add to six. Try a 4 beside a 2.",
        "Clear twelve cells to restore power. Press Esc whenever you want to return Home."
      ]
    }
  },
  "level": {
    "id": "relay_board",
    "name": "Relay Board",
    "mode": "platformer",
    "width": 4160,
    "height": 640,
    "spawn": {
      "x": 84,
      "y": 548
    },
    "solids": [
      {
        "x": 0,
        "y": 580,
        "width": 4160,
        "height": 60
      }
    ],
    "goal": {
      "x": 56,
      "y": 516,
      "width": 44,
      "height": 64
    }
  }
};
registerStudentPack(pack);

// Student settings. The first drop demonstrates 4 + 2 at the center of the board.
const relayRules = { columns: 7, rows: 12, targetSum: 6, cellsToClear: 12, fallSeconds: 0.8 };
const cellColors = ['','#83d7ba','#eab765','#b3a2e7','#76bddf','#ed9485'];

function newPair() {
  return Array.from({length: 2}, () => 1 + Math.floor(Math.random() * 5));
}

// Columns are stored bottom first. Removing a cell lets the cells above it settle.
function findConnections(columns) {
  const marked = columns.map(() => new Set());
  columns.forEach((column, x) => column.forEach((value, y) => {
    for (const [nx, ny] of [[x + 1, y], [x, y + 1]]) {
      if (value + columns[nx]?.[ny] === relayRules.targetSum) {
        marked[x].add(y);
        marked[nx].add(ny);
      }
    }
  }));
  return marked;
}

const relayScene = {
  name: "level_relay_workshop",
  returnScene: "home_relay_workshop",
  create() {
    this.completed = false;
    this.level = getStudentLevel(pack.level.id);
    this.board = Array.from({length: relayRules.columns}, () => []);
    this.center = Math.floor(this.board.length / 2);
    this.board[this.center].push(2);
    this.next = [4, 1];
    this.cleared = 0;
    this.chain = 0;
    this.spawn();
  },
  spawn() {
    this.pair = this.next;
    this.next = newPair();
    this.x = this.center;
    this.y = relayRules.rows - 2;
    this.clock = 0;
    this.phase = this.board[this.x].length > this.y ? 'full' : 'falling';
  },
  lock() {
    this.board[this.x].push(...this.pair);
    this.chain = 0;
    this.scan();
  },
  scan() {
    this.marked = findConnections(this.board);
    if (this.marked.some(group => group.size)) {
      this.chain++;
      this.phase = 'flash';
      this.clock = 0;
    } else if (this.cleared >= relayRules.cellsToClear) {
      this.phase = 'powered';
    } else {
      this.spawn();
    }
  },
  update(ms) {
    if (this.phase === 'powered' && input.isPressed('Enter')) {
      platformerScene.completeLevel.call(this);
      return;
    }
    if (input.isPressed('Escape')) {
      sceneManager.changeScene(this.returnScene);
      return;
    }
    if (input.isPressed('KeyR')) { this.create(); return; }
    this.clock += Math.min(ms / 1000, 0.08);
    if (this.phase === 'flash' && this.clock >= 0.4) {
      this.board = this.board.map((col, x) => {
        this.cleared += this.marked[x].size;
        return col.filter((_, y) => !this.marked[x].has(y));
      });
      this.scan();
      return;
    }
    if (this.phase !== 'falling') return;
    const shift = Number(input.isPressed('ArrowRight')) - Number(input.isPressed('ArrowLeft'));
    const neighbor = this.board[this.x + shift];
    if (neighbor && neighbor.length <= this.y) this.x += shift;
    if (input.isPressed('ArrowUp')) this.pair.reverse();
    if (input.isPressed('Space')) { this.lock(); return; }
    const interval = input.isDown('ArrowDown') ? 0.075 : relayRules.fallSeconds;
    if (this.clock >= interval) {
      this.clock = 0;
      if (this.y === this.board[this.x].length) this.lock();
      else this.y--;
    }
  },
  draw(ctx) {
    const size = Math.min(42, Math.floor(510 / relayRules.rows), Math.floor(430 / relayRules.columns));
    const left = 90, bottom = 574;
    function text(words,x,y,px=18,color='#e6eff5') {
      ctx.font = px+'px monospace'; ctx.fillStyle=color; ctx.fillText(words,x,y);
    }
    function cell(x,y,n,lit=false) {
      ctx.fillStyle = lit ? '#fff' : cellColors[n];
      ctx.fillRect(x+2,y+2,size-4,size-4);
      text(String(n),x+size*0.32,y+size*0.69,22,'#182534');
    }
    ctx.save(); ctx.textAlign='left'; ctx.textBaseline='alphabetic';
    ctx.fillStyle='#101c28'; ctx.fillRect(0,0,960,640);
    text('Relay board',left,42,26);
    for (let x=0; x<this.board.length; x++) {
      for (let y=0; y<relayRules.rows; y++) {
        const px=left+x*size, py=bottom-(y+1)*size;
        ctx.fillStyle=(x===this.x && this.phase==='falling')?'#304b57':'#203341';
        ctx.fillRect(px+1,py+1,size-2,size-2);
        if (this.board[x][y]) cell(px,py,this.board[x][y],this.phase==='flash' && this.marked[x].has(y));
      }
    }
    if (this.phase==='falling') {
      const px=left+this.x*size;
      ctx.strokeStyle='#9bcdbf';
      ctx.strokeRect(px+3,bottom-(this.board[this.x].length+2)*size+3,size-6,2*size-6);
      this.pair.forEach((n,i)=>cell(px,bottom-(this.y+i+1)*size,n));
    }
    text('WORKSHOP POWER',530,97,20,'#83d7ba');
    text(Math.min(this.cleared,relayRules.cellsToClear)+' / '+relayRules.cellsToClear+' cells',530,144,30);
    text('Next drop',530,213);
    this.next.forEach((n,i)=>cell(530,274-i*size,n));
    text('Pair edge neighbors totaling '+relayRules.targetSum+'.',530,375,16);
    text('1 + 5     2 + 4     3 + 3',530,408,18,'#eab765');
    if (this.phase==='flash') text('Connection × '+this.chain,530,474,24);
    if (this.phase==='powered') {text('POWER RESTORED',530,474,25,'#83d7ba');text('Enter to return Home.',530,509);}
    if (this.phase==='full') {text('FEED BLOCKED',530,474,25,'#ed9485');text('R to retry or Esc for Home.',530,509);}
    ctx.restore();
  }
};


function connectHome(home) {
  const standardInteraction = home.handleInteract;
  home.handleInteract = function (item) {
    if (item.type === INTERACTABLE_TYPES.PORTAL && item.levelId === pack.level.id) {
      sceneManager.changeScene(relayScene.name);
      return;
    }
    return standardInteraction.call(this, item);
  };
}
function connectLevel() {
  sceneManager.register(relayScene);
  const home = sceneManager.scenes[relayScene.returnScene];
  if (home) {
    connectHome(home);
    return;
  }
  // The online engine can finish signing in after the document has loaded.
  const buildHome = createHomeScene;
  createHomeScene = function (studentPack) {
    const result = buildHome(studentPack);
    if (studentPack.manifest.id === pack.manifest.id) connectHome(result);
    return result;
  };
}
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', connectLevel, { once:true });
  else queueMicrotask(connectLevel);
}
})();
