import React, { useState, useEffect, useRef } from 'react';

// --- DATA: TỪ VỰNG, NGỮ CẢNH & CÂU ĐỐ ---
const VOCABULARY = {
  castle: {
    id: 'castle',
    word: 'Castle',
    phonetic: '/ˈkɑːsl/',
    vi: 'Lâu đài',
    color: 0x808080,
    sentence: 'A sign is on the castle wall.',
    viSentence: 'Có một tấm biển trên bức tường lâu đài.',
    quiz: {
      q: 'Chiếc biển báo được treo ở đâu?',
      options: ['Trên bức tường (Wall)', 'Trên cái cây (Tree)'],
      answer: 0,
    },
  },
  sign: {
    id: 'sign',
    word: 'Sign',
    phonetic: '/saɪn/',
    vi: 'Tấm biển',
    color: 0xd2b48c,
    sentence: 'The gold knight reads the sign.',
    viSentence: 'Hiệp sĩ vàng đọc tấm biển.',
    quiz: {
      q: 'Tấm biển này thông báo về điều gì?',
      options: ['Bữa tiệc (Feast)', 'Giải đấu (Jousting)'],
      answer: 1,
    },
  },
  knight: {
    id: 'knight',
    word: 'Knight',
    phonetic: '/naɪt/',
    vi: 'Hiệp sĩ',
    color: 0xc0c0c0,
    sentence: 'The silver knight lets out a sigh.',
    viSentence: 'Hiệp sĩ bạc khẽ thở dài.',
    quiz: {
      q: 'Từ "Knight" có chữ cái nào bị câm (không phát âm)?',
      options: ['Chữ K', 'Chữ N'],
      answer: 0,
    },
  },
  tent: {
    id: 'tent',
    word: 'Tent',
    phonetic: '/tent/',
    vi: 'Cái lều',
    color: 0xcd5c5c,
    sentence: 'He stands in front of the red tent.',
    viSentence: 'Chàng đứng trước chiếc lều màu đỏ.',
    quiz: {
      q: 'Chiếc lều trong truyện có màu gì?',
      options: ['Màu đỏ (Red)', 'Màu xanh (Blue)'],
      answer: 0,
    },
  },
  horse: {
    id: 'horse',
    word: 'Horse',
    phonetic: '/hɔːrs/',
    vi: 'Con ngựa',
    color: 0x8b4513,
    sentence: 'His horse just stops.',
    viSentence: 'Con ngựa của hắn đột ngột dừng lại.',
    quiz: {
      q: 'Hiệp sĩ vàng cưỡi con vật gì?',
      options: ['Ngựa (Horse)', 'Tê giác (Rhino)'],
      answer: 0,
    },
  },
  cup: {
    id: 'cup',
    word: 'Cup',
    phonetic: '/kʌp/',
    vi: 'Cúp vàng',
    color: 0xffd700,
    sentence: 'The silver knight deserves the cup!',
    viSentence: 'Hiệp sĩ bạc xứng đáng nhận chiếc cúp!',
    quiz: {
      q: 'Ai là người xứng đáng nhận cúp?',
      options: ['Hiệp sĩ Bạc (Silver)', 'Hiệp sĩ Vàng (Gold)'],
      answer: 0,
    },
  },
};

const LEVELS = [
  {
    id: 'level1',
    name: 'Ải 1: Cổng Lâu Đài',
    items: ['castle', 'sign'],
    env: 'exterior',
  },
  {
    id: 'level2',
    name: 'Ải 2: Lều Chuẩn Bị',
    items: ['knight', 'tent'],
    env: 'camp',
  },
  {
    id: 'level3',
    name: 'Ải 3: Trường Đua',
    items: ['horse', 'cup'],
    env: 'track',
  },
];

// --- TIỆN ÍCH ÂM THANH ---
const playSound = (type) => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'success') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } else if (type === 'error') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    }
  } catch (e) {}
};

const playVictory = () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.value = 0.1;

    const playTone = (freq, startTime, duration) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(ctx.currentTime + startTime);
      osc.stop(ctx.currentTime + startTime + duration);
    };

    playTone(523.25, 0, 0.15);
    playTone(659.25, 0.15, 0.15);
    playTone(783.99, 0.3, 0.15);
    playTone(1046.5, 0.45, 0.4);
  } catch (e) {}
};

const speak = (text) => {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.95;
  const voices = window.speechSynthesis.getVoices();
  const femaleVoice = voices.find(
    (v) =>
      v.name.includes('Female') ||
      v.name.includes('Samantha') ||
      v.name.includes('Google US English')
  );
  if (femaleVoice) utterance.voice = femaleVoice;
  window.speechSynthesis.speak(utterance);
};

// --- HÀM TẠO MÔ HÌNH VẬT THỂ ---
const createProceduralModel = (THREE, itemId) => {
  const group = new THREE.Group();
  group.userData = { isInteractive: true, id: itemId };

  const matPlastic = (color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.3, metalness: 0.1 });
  const matMetal = (color) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.2, metalness: 0.8 });

  switch (itemId) {
    case 'castle':
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(2, 1.5, 1),
        matPlastic(0xaaaaaa)
      );
      wall.position.y = 0.75;
      const towerGeo = new THREE.CylinderGeometry(0.4, 0.4, 2.5, 16);
      const roofGeo = new THREE.ConeGeometry(0.5, 0.8, 16);
      [
        [-1, 0],
        [1, 0],
      ].forEach((pos) => {
        const tower = new THREE.Mesh(towerGeo, matPlastic(0x999999));
        tower.position.set(pos[0], 1.25, pos[1]);
        const roof = new THREE.Mesh(roofGeo, matPlastic(0x8b0000));
        roof.position.set(pos[0], 2.9, pos[1]);
        group.add(tower, roof);
      });
      const door = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 1, 1.1),
        matPlastic(0x4a3018)
      );
      door.position.set(0, 0.5, 0);
      group.add(wall, door);
      break;
    case 'sign':
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 2),
        matPlastic(0x5c4033)
      );
      post.position.y = 1;
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.8, 0.1),
        matPlastic(0xd2b48c)
      );
      board.position.set(0, 1.5, 0.05);
      const textLine1 = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.05, 0.12),
        matPlastic(0x333333)
      );
      textLine1.position.set(0, 1.6, 0.05);
      const textLine2 = new THREE.Mesh(
        new THREE.BoxGeometry(0.6, 0.05, 0.12),
        matPlastic(0x333333)
      );
      textLine2.position.set(0, 1.4, 0.05);
      group.add(post, board, textLine1, textLine2);
      break;
    case 'knight':
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 1, 16),
        matMetal(0xc0c0c0)
      );
      body.position.y = 0.5;
      const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.35, 16, 16),
        matMetal(0xc0c0c0)
      );
      head.position.y = 1.3;
      const visor = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.15, 0.35),
        matMetal(0x333333)
      );
      visor.position.set(0, 1.3, 0.2);
      const shield = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.1, 32),
        matPlastic(0x1e90ff)
      );
      shield.rotation.x = Math.PI / 2;
      shield.position.set(-0.5, 0.6, 0.3);
      group.add(body, head, visor, shield);
      break;
    case 'tent':
      const tentBase = new THREE.Mesh(
        new THREE.CylinderGeometry(1.5, 1.5, 1.5, 8),
        matPlastic(0xcd5c5c)
      );
      tentBase.position.y = 0.75;
      const tentRoof = new THREE.Mesh(
        new THREE.ConeGeometry(1.6, 1.5, 8),
        matPlastic(0xffd700)
      );
      tentRoof.position.y = 2.25;
      const flagPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.8),
        matPlastic(0xffffff)
      );
      flagPost.position.y = 3.2;
      const flag = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.3, 0.02),
        matPlastic(0x1e90ff)
      );
      flag.position.set(0.2, 3.4, 0);
      group.add(tentBase, tentRoof, flagPost, flag);
      break;
    case 'horse':
      const hBody = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.6, 1.6),
        matPlastic(0x8b4513)
      );
      hBody.position.y = 1;
      const hNeck = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.8, 0.4),
        matPlastic(0x8b4513)
      );
      hNeck.position.set(0, 1.5, 0.6);
      hNeck.rotation.x = Math.PI / 6;
      const hHead = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.4, 0.8),
        matPlastic(0x8b4513)
      );
      hHead.position.set(0, 1.9, 0.8);
      const saddle = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.1, 0.6),
        matPlastic(0xb22222)
      );
      saddle.position.set(0, 1.35, 0);
      [
        [-0.3, 0.6],
        [0.3, 0.6],
        [-0.3, -0.6],
        [0.3, -0.6],
      ].forEach((pos) => {
        const leg = new THREE.Mesh(
          new THREE.BoxGeometry(0.2, 0.8, 0.2),
          matPlastic(0x5c4033)
        );
        leg.position.set(pos[0], 0.4, pos[1]);
        group.add(leg);
      });
      group.add(hBody, hNeck, hHead, saddle);
      break;
    case 'cup':
      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.6, 0.2, 32),
        matMetal(0xffd700)
      );
      base.position.y = 0.1;
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.15, 0.8, 16),
        matMetal(0xffd700)
      );
      stem.position.y = 0.6;
      const bowl = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
        matMetal(0xffd700)
      );
      bowl.rotation.x = Math.PI;
      bowl.position.y = 1.7;
      const handleMat = matMetal(0xffd700);
      const h1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.08, 16, 32),
        handleMat
      );
      h1.position.set(-0.7, 1.3, 0);
      h1.rotation.z = Math.PI / 4;
      const h2 = new THREE.Mesh(
        new THREE.TorusGeometry(0.3, 0.08, 16, 32),
        handleMat
      );
      h2.position.set(0.7, 1.3, 0);
      h2.rotation.z = -Math.PI / 4;
      group.add(base, stem, bowl, h1, h2);
      break;
  }

  const wrapper = new THREE.Group();
  wrapper.add(group);
  return wrapper;
};

// --- CÔNG CỤ XÂY DỰNG CẢNH QUAN ---
const createDecorTree = (THREE) => {
  const tree = new THREE.Group();
  const matWood = new THREE.MeshStandardMaterial({
    color: 0x5c4033,
    roughness: 0.9,
  });
  const matLeaf = new THREE.MeshStandardMaterial({
    color: 0x228b22,
    roughness: 0.8,
  });
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.8, 3, 8),
    matWood
  );
  trunk.position.y = 1.5;
  const leaves1 = new THREE.Mesh(new THREE.ConeGeometry(3.5, 5, 8), matLeaf);
  leaves1.position.y = 4;
  const leaves2 = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4, 8), matLeaf);
  leaves2.position.y = 6.5;
  const leaves3 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3, 8), matLeaf);
  leaves3.position.y = 8.5;
  tree.add(trunk, leaves1, leaves2, leaves3);
  return tree;
};

const createDecorRock = (THREE) => {
  const matRock = new THREE.MeshStandardMaterial({
    color: 0x777777,
    roughness: 0.9,
    flatShading: true,
  });
  return new THREE.Mesh(new THREE.IcosahedronGeometry(2, 0), matRock);
};

const createDecorCampfire = (THREE) => {
  const fireGroup = new THREE.Group();
  const matWood = new THREE.MeshStandardMaterial({
    color: 0x4a3018,
    roughness: 0.9,
  });
  const matFire = new THREE.MeshStandardMaterial({
    color: 0xff4500,
    emissive: 0xff4500,
    emissiveIntensity: 0.5,
  });
  const matFireIn = new THREE.MeshStandardMaterial({
    color: 0xffd700,
    emissive: 0xffd700,
    emissiveIntensity: 0.8,
  });
  for (let i = 0; i < 4; i++) {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 2.5),
      matWood
    );
    log.position.y = 0.3;
    log.rotation.x = Math.PI / 4;
    log.rotation.y = (Math.PI / 4) * i;
    fireGroup.add(log);
  }
  const flame1 = new THREE.Mesh(new THREE.ConeGeometry(0.8, 2, 8), matFire);
  flame1.position.y = 1;
  const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 8), matFireIn);
  flame2.position.y = 1.2;
  fireGroup.add(flame1, flame2);
  return fireGroup;
};

const createDecorTarget = (THREE) => {
  const target = new THREE.Group();
  const matWood = new THREE.MeshStandardMaterial({ color: 0xd2b48c });
  const matWhite = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const matRed = new THREE.MeshStandardMaterial({ color: 0xb22222 });

  const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4), matWood);
  leg1.position.set(-0.8, 1.5, -0.5);
  leg1.rotation.x = 0.3;
  const leg2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4), matWood);
  leg2.position.set(0.8, 1.5, -0.5);
  leg2.rotation.x = 0.3;
  const leg3 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4), matWood);
  leg3.position.set(0, 1.5, 1);
  leg3.rotation.x = -0.4;

  const faceGroup = new THREE.Group();
  const board = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.5, 0.2, 16),
    matWood
  );
  board.rotation.x = Math.PI / 2;
  const ring1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.3, 1.3, 0.22, 16),
    matWhite
  );
  ring1.rotation.x = Math.PI / 2;
  const ring2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 0.9, 0.24, 16),
    matRed
  );
  ring2.rotation.x = Math.PI / 2;
  const ring3 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.5, 0.26, 16),
    matWhite
  );
  ring3.rotation.x = Math.PI / 2;
  const bullseye = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.28, 16),
    matRed
  );
  bullseye.rotation.x = Math.PI / 2;

  faceGroup.add(board, ring1, ring2, ring3, bullseye);
  faceGroup.position.set(0, 2.5, 0);
  faceGroup.rotation.x = -0.1;

  target.add(leg1, leg2, leg3, faceGroup);
  return target;
};

const createDecorStand = (THREE) => {
  const stand = new THREE.Group();
  const matWood = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
  for (let i = 0; i < 3; i++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(8, 0.5, 1.5), matWood);
    step.position.set(0, 0.25 + i * 1, i * -1.5);
    stand.add(step);
  }
  return stand;
};

const createDecorArch = (THREE) => {
  const arch = new THREE.Group();
  const matStone = new THREE.MeshStandardMaterial({
    color: 0x999999,
    roughness: 0.9,
  });
  const matFlag = new THREE.MeshStandardMaterial({ color: 0x1e90ff });

  const pillar1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8, 1.5), matStone);
  pillar1.position.set(-4, 4, 0);
  const pillar2 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 8, 1.5), matStone);
  pillar2.position.set(4, 4, 0);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(10, 1.5, 1.5), matStone);
  beam.position.set(0, 8.75, 0);

  for (let i = -3; i <= 3; i += 3) {
    const flag = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.5, 4), matFlag);
    flag.position.set(i, 10.5, 0);
    arch.add(flag);
  }
  arch.add(pillar1, pillar2, beam);
  return arch;
};

// --- COMPONENT CHÍNH ---
export default function App() {
  const [threeLoaded, setThreeLoaded] = useState(false);
  const [currentLevelId, setCurrentLevelId] = useState('level1');
  const [inventory, setInventory] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [popupStep, setPopupStep] = useState(1);
  const [showInventory, setShowInventory] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const moveState = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const handleKeyDown = (e) => {
    const k = e.key ? e.key.toLowerCase() : '';
    const c = e.code || '';
    if (k === 'w' || k === 'arrowup' || c === 'KeyW' || c === 'ArrowUp')
      moveState.current.forward = true;
    if (k === 's' || k === 'arrowdown' || c === 'KeyS' || c === 'ArrowDown')
      moveState.current.backward = true;
    if (k === 'a' || k === 'arrowleft' || c === 'KeyA' || c === 'ArrowLeft')
      moveState.current.left = true;
    if (k === 'd' || k === 'arrowright' || c === 'KeyD' || c === 'ArrowRight')
      moveState.current.right = true;
  };

  const handleKeyUp = (e) => {
    const k = e.key ? e.key.toLowerCase() : '';
    const c = e.code || '';
    if (k === 'w' || k === 'arrowup' || c === 'KeyW' || c === 'ArrowUp')
      moveState.current.forward = false;
    if (k === 's' || k === 'arrowdown' || c === 'KeyS' || c === 'ArrowDown')
      moveState.current.backward = false;
    if (k === 'a' || k === 'arrowleft' || c === 'KeyA' || c === 'ArrowLeft')
      moveState.current.left = false;
    if (k === 'd' || k === 'arrowright' || c === 'KeyD' || c === 'ArrowRight')
      moveState.current.right = false;
  };

  // KHOÁ CHỐNG TẢI KÉP & NẠP TAILWIND CSS
  useEffect(() => {
    // Tự động nhúng Tailwind CSS qua CDN nếu chưa có
    if (!document.getElementById('tailwind-cdn')) {
      const twScript = document.createElement('script');
      twScript.id = 'tailwind-cdn';
      twScript.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(twScript);
    }

    const checkAndSet = () => {
      if (window.THREE && window.THREE.OrbitControls) {
        setThreeLoaded(true);
      }
    };

    if (window.THREE && window.THREE.OrbitControls) {
      checkAndSet();
      return;
    }

    const loadOrbitControls = () => {
      if (document.getElementById('orbit-script')) return;
      const controlsScript = document.createElement('script');
      controlsScript.id = 'orbit-script';
      controlsScript.src =
        'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js';
      controlsScript.onload = checkAndSet;
      document.head.appendChild(controlsScript);
    };

    if (document.getElementById('three-script')) {
      if (window.THREE) loadOrbitControls();
      return;
    }

    const script = document.createElement('script');
    script.id = 'three-script';
    script.src =
      'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.onload = loadOrbitControls;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    window.focus();
    const handleGlobalPointer = () => window.focus();
    window.addEventListener('pointerdown', handleGlobalPointer);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('pointerdown', handleGlobalPointer);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    if (
      inventory.length === Object.keys(VOCABULARY).length &&
      !hasCompleted &&
      !selectedItem
    ) {
      setHasCompleted(true);
      playVictory();
      setShowCompletion(true);
    }
  }, [inventory.length, selectedItem, hasCompleted]);

  const currentLevel = LEVELS.find((l) => l.id === currentLevelId);
  const activeItems = currentLevel.items.filter(
    (id) => !inventory.includes(id)
  );
  const progress = Math.round(
    (inventory.length / Object.keys(VOCABULARY).length) * 100
  );
  const currentScore = inventory.length * 10;

  const handleItemSelect = (itemId) => {
    setSelectedItem(itemId);
    setPopupStep(1);
    speak(VOCABULARY[itemId].word);
    moveState.current = {
      forward: false,
      backward: false,
      left: false,
      right: false,
    };
  };

  const handleAnswerQuiz = (idx) => {
    const itemData = VOCABULARY[selectedItem];
    if (idx === itemData.quiz.answer) {
      playSound('success');
      setInventory([...inventory, selectedItem]);
      setSelectedItem(null);
      speak('Excellent!');
    } else {
      playSound('error');
      speak('Try again!');
    }
  };

  const handleTouchControl = (dir, isDown) => {
    moveState.current[dir] = isDown;
  };

  if (!threeLoaded) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-100 to-indigo-200 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-6 text-xl font-black text-indigo-700 animate-pulse tracking-wide">
          ĐANG TẠO KHÔNG GIAN 3D...
        </p>
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      autoFocus
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      className="fixed inset-0 bg-gray-900 overflow-hidden font-sans select-none touch-none outline-none"
    >
      <Room3DScene
        levelData={currentLevel}
        activeItems={activeItems}
        onSelect={handleItemSelect}
        moveState={moveState}
      />

      {/* HUD Giao Diện */}
      <div className="absolute top-0 left-0 right-0 p-4 md:p-6 pointer-events-none flex justify-between items-start z-10">
        <div className="pointer-events-auto flex flex-col gap-3">
          <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-2 flex flex-col border border-white/50">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-2">
              Bản Đồ Hành Trình
            </p>
            {LEVELS.map((level, idx) => {
              const isActive = currentLevelId === level.id;
              const isCompleted = level.items.every((item) =>
                inventory.includes(item)
              );
              return (
                <button
                  key={level.id}
                  onClick={() => setCurrentLevelId(level.id)}
                  className={`relative px-4 py-3 rounded-xl font-bold text-left transition-all duration-300 flex items-center gap-3 ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/30 transform scale-105'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border-2 ${
                      isActive
                        ? 'border-white bg-blue-400'
                        : isCompleted
                        ? 'border-green-500 bg-green-500 text-white'
                        : 'border-gray-300'
                    }`}
                  >
                    {isCompleted ? '✓' : idx + 1}
                  </div>
                  {level.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pointer-events-auto flex flex-col items-end gap-3">
          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-5 py-2.5 rounded-2xl shadow-xl font-black text-xl border-2 border-white flex items-center gap-2 transform hover:scale-105 transition-all">
            <span className="text-2xl drop-shadow-md">⭐</span>
            <span className="drop-shadow-md">{currentScore} ĐIỂM</span>
          </div>
          <button
            onClick={() => setShowInventory(true)}
            className="group relative bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-2xl border-2 border-yellow-400 transform hover:scale-110 transition-all duration-300 mt-2"
          >
            <span className="text-4xl drop-shadow-md group-hover:animate-bounce block">
              🎒
            </span>
            <span className="absolute -top-3 -right-3 bg-gradient-to-br from-red-500 to-pink-600 text-white text-sm font-black w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white">
              {inventory.length}
            </span>
          </button>
          <div className="bg-white/90 backdrop-blur-md px-4 py-3 rounded-2xl shadow-xl border border-white/50 min-w-[150px]">
            <p className="text-xs font-black text-gray-500 uppercase mb-2 text-right">
              Mức độ hoàn thành
            </p>
            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden shadow-inner">
              <div
                className="h-full bg-gradient-to-r from-green-400 to-emerald-500 transition-all duration-700 ease-out relative"
                style={{ width: `${progress}%` }}
              >
                <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* D-PAD */}
      {!selectedItem && !showInventory && !showCompletion && (
        <div className="absolute bottom-6 left-6 flex flex-col items-center gap-2 z-20 pointer-events-auto">
          <button
            className="w-14 h-14 bg-white/60 backdrop-blur-md rounded-full shadow-lg border-2 border-white/50 text-2xl flex items-center justify-center active:bg-blue-200 active:scale-90 transition-all"
            onPointerDown={(e) => {
              e.preventDefault();
              handleTouchControl('forward', true);
            }}
            onPointerUp={(e) => {
              e.preventDefault();
              handleTouchControl('forward', false);
            }}
            onPointerLeave={(e) => handleTouchControl('forward', false)}
            onContextMenu={(e) => e.preventDefault()}
          >
            🔼
          </button>
          <div className="flex gap-2">
            <button
              className="w-14 h-14 bg-white/60 backdrop-blur-md rounded-full shadow-lg border-2 border-white/50 text-2xl flex items-center justify-center active:bg-blue-200 active:scale-90 transition-all"
              onPointerDown={(e) => {
                e.preventDefault();
                handleTouchControl('left', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                handleTouchControl('left', false);
              }}
              onPointerLeave={(e) => handleTouchControl('left', false)}
              onContextMenu={(e) => e.preventDefault()}
            >
              ◀️
            </button>
            <button
              className="w-14 h-14 bg-white/60 backdrop-blur-md rounded-full shadow-lg border-2 border-white/50 text-2xl flex items-center justify-center active:bg-blue-200 active:scale-90 transition-all"
              onPointerDown={(e) => {
                e.preventDefault();
                handleTouchControl('backward', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                handleTouchControl('backward', false);
              }}
              onPointerLeave={(e) => handleTouchControl('backward', false)}
              onContextMenu={(e) => e.preventDefault()}
            >
              🔽
            </button>
            <button
              className="w-14 h-14 bg-white/60 backdrop-blur-md rounded-full shadow-lg border-2 border-white/50 text-2xl flex items-center justify-center active:bg-blue-200 active:scale-90 transition-all"
              onPointerDown={(e) => {
                e.preventDefault();
                handleTouchControl('right', true);
              }}
              onPointerUp={(e) => {
                e.preventDefault();
                handleTouchControl('right', false);
              }}
              onPointerLeave={(e) => handleTouchControl('right', false)}
              onContextMenu={(e) => e.preventDefault()}
            >
              ▶️
            </button>
          </div>
        </div>
      )}

      {/* Gợi ý */}
      {!selectedItem && !showInventory && !showCompletion && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-black/50 backdrop-blur text-white px-6 py-3 rounded-full font-bold text-sm pointer-events-none flex flex-col items-center gap-1 shadow-lg">
          <span className="flex items-center gap-2">
            <svg
              className="w-5 h-5 text-blue-300"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
              ></path>
            </svg>{' '}
            Chạm & Vuốt để xoay góc nhìn
          </span>
          <span className="text-yellow-300 text-xs text-center">
            Dùng D-Pad hoặc phím W, A, S, D trên bàn phím để đi tìm đồ vật!
          </span>
        </div>
      )}

      {/* POPUP HỌC SÂU */}
      {selectedItem && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2rem] overflow-hidden shadow-2xl flex flex-col relative animate-in zoom-in-95 duration-300 border border-white/20">
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 z-10 w-10 h-10 bg-white/50 backdrop-blur rounded-full flex items-center justify-center font-black shadow transition-transform hover:scale-110"
            >
              ✕
            </button>
            <div className="h-56 bg-gradient-to-b from-indigo-50 to-blue-100 relative overflow-hidden flex flex-col items-center justify-center border-b border-indigo-100 shadow-inner">
              <SingleItem3D itemId={selectedItem} />
              <div className="absolute bottom-0 w-full flex bg-white/30 backdrop-blur p-1 gap-1">
                {[1, 2, 3].map((step) => (
                  <div
                    key={step}
                    className={`h-2 flex-1 rounded-full transition-colors ${
                      popupStep >= step ? 'bg-indigo-500' : 'bg-gray-300/50'
                    }`}
                  ></div>
                ))}
              </div>
            </div>
            <div className="p-8">
              {popupStep === 1 && (
                <div className="text-center animate-in slide-in-from-right-10 duration-300">
                  <p className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-2">
                    Bước 1: Nhận biết
                  </p>
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <h2 className="text-5xl font-black text-slate-800 tracking-tight">
                      {VOCABULARY[selectedItem].word}
                    </h2>
                    <button
                      onClick={() => speak(VOCABULARY[selectedItem].word)}
                      className="bg-indigo-100 text-indigo-600 p-3 rounded-2xl hover:bg-indigo-200 transition-colors shadow-sm active:scale-95"
                    >
                      <svg
                        className="w-6 h-6"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                  </div>
                  <p className="text-indigo-500 font-bold text-lg mb-2 bg-indigo-50 inline-block px-3 py-1 rounded-lg">
                    {VOCABULARY[selectedItem].phonetic}
                  </p>
                  <p className="text-2xl text-slate-600 font-black mb-8 border-t-2 border-dashed border-gray-200 pt-4 mt-2">
                    "{VOCABULARY[selectedItem].vi}"
                  </p>
                  <button
                    onClick={() => {
                      setPopupStep(2);
                      speak(VOCABULARY[selectedItem].sentence);
                    }}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xl font-black py-4 rounded-2xl shadow-[0_6px_0_0_#312e81] hover:translate-y-1 hover:shadow-[0_2px_0_0_#312e81] transition-all"
                  >
                    Tiếp tục học ➔
                  </button>
                </div>
              )}
              {popupStep === 2 && (
                <div className="text-center animate-in slide-in-from-right-10 duration-300">
                  <p className="text-sm font-black text-amber-500 uppercase tracking-widest mb-2">
                    Bước 2: Ngữ cảnh
                  </p>
                  <div className="bg-amber-50 p-6 rounded-2xl border-2 border-amber-100 mb-6 relative">
                    <button
                      onClick={() => speak(VOCABULARY[selectedItem].sentence)}
                      className="absolute -top-4 -right-4 bg-amber-400 text-white p-2 rounded-full shadow-lg hover:scale-110 transition-transform"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </button>
                    <p className="text-xl font-bold text-slate-800 leading-relaxed">
                      {VOCABULARY[selectedItem].sentence
                        .split(
                          new RegExp(`(${VOCABULARY[selectedItem].word})`, 'gi')
                        )
                        .map((part, i) =>
                          part.toLowerCase() ===
                          VOCABULARY[selectedItem].word.toLowerCase() ? (
                            <span
                              key={i}
                              className="text-amber-600 bg-amber-200/50 px-1 rounded"
                            >
                              {part}
                            </span>
                          ) : (
                            part
                          )
                        )}
                    </p>
                    <p className="text-sm text-slate-500 font-medium mt-3 italic border-t border-amber-200 pt-3">
                      "{VOCABULARY[selectedItem].viSentence}"
                    </p>
                  </div>
                  <button
                    onClick={() => setPopupStep(3)}
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xl font-black py-4 rounded-2xl shadow-[0_6px_0_0_#9a3412] hover:translate-y-1 hover:shadow-[0_2px_0_0_#9a3412] transition-all"
                  >
                    Vào giải đố ➔
                  </button>
                </div>
              )}
              {popupStep === 3 && (
                <div className="animate-in slide-in-from-right-10 duration-300">
                  <p className="text-sm font-black text-emerald-500 uppercase tracking-widest mb-2 text-center">
                    Bước 3: Mở khóa vật phẩm
                  </p>
                  <p className="text-xl font-bold text-slate-800 mb-6 text-center leading-snug">
                    {VOCABULARY[selectedItem].quiz.q}
                  </p>
                  <div className="flex flex-col gap-3">
                    {VOCABULARY[selectedItem].quiz.options.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAnswerQuiz(idx)}
                        className="w-full bg-slate-50 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 border-2 border-slate-200 text-lg font-bold py-4 px-6 rounded-2xl transition-all text-left flex items-center justify-between group"
                      >
                        {opt}{' '}
                        <span className="w-6 h-6 rounded-full border-2 border-slate-300 group-hover:border-emerald-500 group-hover:bg-emerald-100 flex items-center justify-center text-transparent group-hover:text-emerald-600">
                          ✓
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* POPUP TỔNG KẾT HOÀN THÀNH GAME */}
      {showCompletion && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 text-center shadow-2xl animate-in zoom-in-95 duration-500 border-4 border-yellow-400 relative overflow-hidden">
            <div className="text-7xl mb-4 animate-bounce drop-shadow-lg">
              🏆
            </div>
            <h2 className="text-4xl font-black text-amber-500 mb-3 uppercase tracking-wide">
              Tuyệt Vời!
            </h2>
            <p className="text-xl font-bold text-slate-700 mb-6">
              Bé đã xuất sắc hoàn thành tất cả các ải!
            </p>
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6 mb-8 inline-block w-full shadow-inner">
              <p className="text-slate-500 font-black uppercase text-sm tracking-widest mb-2">
                Tổng Điểm Của Bé
              </p>
              <div className="text-6xl font-black text-orange-500 drop-shadow-md">
                {currentScore}{' '}
                <span className="text-3xl text-orange-300">/ 60</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => {
                  setShowCompletion(false);
                  setShowInventory(true);
                }}
                className="flex-1 bg-slate-200 text-slate-700 text-xl font-black py-4 rounded-2xl hover:bg-slate-300 transition-colors"
              >
                🎒 Xem bộ sưu tập
              </button>
              <button
                onClick={() => {
                  setInventory([]);
                  setCurrentLevelId('level1');
                  setHasCompleted(false);
                  setShowCompletion(false);
                }}
                className="flex-1 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-xl font-black py-4 rounded-2xl shadow-[0_6px_0_0_#047857] hover:translate-y-1 hover:shadow-[0_0px_0_0_#047857] transition-all"
              >
                🔄 Chơi lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TÚI ĐỒ (INVENTORY) */}
      {showInventory && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-gradient-to-r from-amber-400 to-orange-500 p-6 text-center relative shadow-md">
              <h2 className="text-3xl font-black text-white drop-shadow-md">
                🎒 Bộ Sưu Tập Của Bé
              </h2>
              <button
                onClick={() => setShowInventory(false)}
                className="absolute top-1/2 -translate-y-1/2 right-6 text-white bg-white/20 w-10 h-10 rounded-full font-black hover:bg-white hover:text-orange-500 transition-all flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <div className="p-8 bg-slate-50">
              {inventory.length === 0 ? (
                <div className="text-center py-16 text-slate-400 font-medium">
                  <div className="text-6xl mb-4 animate-bounce">🔍</div>
                  <p className="text-xl">
                    Túi còn trống.
                    <br />
                    Hãy khám phá không gian để tìm từ vựng nhé!
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {inventory.map((id) => (
                    <div
                      key={id}
                      onClick={() => handleItemSelect(id)}
                      className="bg-white border-2 border-slate-100 rounded-3xl p-6 flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
                    >
                      <div className="w-20 h-20 mb-4 bg-gradient-to-br from-slate-50 to-slate-200 rounded-full shadow-inner flex items-center justify-center text-4xl border border-slate-200">
                        {id === 'castle'
                          ? '🏰'
                          : id === 'sign'
                          ? '📜'
                          : id === 'knight'
                          ? '🛡️'
                          : id === 'tent'
                          ? '🎪'
                          : id === 'horse'
                          ? '🐴'
                          : '🏆'}
                      </div>
                      <span className="font-black text-slate-800 text-lg uppercase tracking-wide">
                        {VOCABULARY[id].word}
                      </span>
                      <span className="text-slate-500 text-sm font-medium">
                        {VOCABULARY[id].vi}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// --- MODULE QUẢN LÝ KHÔNG GIAN 3D CỦA CĂN PHÒNG ---
function Room3DScene({ levelData, activeItems, onSelect, moveState }) {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!window.THREE || !window.THREE.OrbitControls) return;
    const THREE = window.THREE;

    const scene = new THREE.Scene();
    const isOutdoor = levelData.env !== 'camp';
    const bgColor = isOutdoor ? 0x87ceeb : 0x2b2b2b;
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.Fog(bgColor, 10, 45);

    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 3, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    // TRÁNH XUNG ĐỘT KHI TẢI LẠI TRÊN STACKBLITZ
    if (mountRef.current) {
      mountRef.current.innerHTML = '';
      mountRef.current.appendChild(renderer.domElement);
    }

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemiLight.position.set(0, 20, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff5b6, 0.8);
    dirLight.position.set(10, 15, 10);
    dirLight.castShadow = true;
    dirLight.shadow.camera.top = 25;
    dirLight.shadow.camera.bottom = -25;
    dirLight.shadow.camera.left = -25;
    dirLight.shadow.camera.right = 25;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    const envGroup = new THREE.Group();
    scene.add(envGroup);

    const floorGeo = new THREE.PlaneGeometry(80, 80);
    const floorMat = new THREE.MeshStandardMaterial({
      color: isOutdoor ? 0x7cb342 : 0x8b4513,
      roughness: 0.9,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    envGroup.add(floor);

    const addDecor = (mesh, x, y, z, rotY = 0, scale = 1) => {
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      mesh.scale.setScalar(scale);
      mesh.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      envGroup.add(mesh);
    };

    if (levelData.env === 'exterior') {
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0x999999,
        roughness: 1,
      });
      const bigWall = new THREE.Mesh(new THREE.BoxGeometry(60, 15, 2), wallMat);
      addDecor(bigWall, 0, 7.5, -25);

      addDecor(createDecorTree(THREE), -8, 0, -15, 0, 1.2);
      addDecor(createDecorTree(THREE), -18, 0, -12, 0.5, 1.5);
      addDecor(createDecorTree(THREE), 12, 0, -18, 1.2, 1.1);
      addDecor(createDecorTree(THREE), 15, 0, 10, 0, 1.3);

      addDecor(createDecorRock(THREE), -10, 1, 12, 0.5, 1.2);
      addDecor(createDecorRock(THREE), 12, 0.5, 15, 1.2, 0.8);
      addDecor(createDecorRock(THREE), 14, 0.8, 13, 0.2, 1.5);
    } else if (levelData.env === 'camp') {
      const fenceMat = new THREE.MeshStandardMaterial({ color: 0x5c4033 });
      for (let i = -20; i <= 20; i += 3) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.15, 0.15, 3),
          fenceMat
        );
        addDecor(post, i, 1.5, -15);
      }
      addDecor(createDecorCampfire(THREE), -12, 0, 10, 0, 1.5);
      addDecor(createDecorTarget(THREE), 15, 0, -12, -0.5, 1.2);
      addDecor(createDecorTarget(THREE), 12, 0, -14, -0.2, 1);
    } else if (levelData.env === 'track') {
      const fenceMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(50, 0.3, 0.3),
        fenceMat
      );
      addDecor(rail, 0, 1.5, -12);
      for (let i = -24; i <= 24; i += 4) {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.3, 2, 0.3),
          fenceMat
        );
        addDecor(post, i, 1, -12);
      }
      addDecor(createDecorStand(THREE), 12, 0, 12, -Math.PI / 4, 1.5);
      addDecor(createDecorArch(THREE), -15, 0, -10, Math.PI / 6, 1.2);
    }

    const interactables = [];
    if (levelData.id === 'level1') {
      interactables.push({ id: 'castle', pos: [-16, 0, -14] });
      interactables.push({ id: 'sign', pos: [13, 0, 15] });
    } else if (levelData.id === 'level2') {
      interactables.push({ id: 'tent', pos: [15, 0, -15] });
      interactables.push({ id: 'knight', pos: [-14, 0, 12] });
    } else if (levelData.id === 'level3') {
      interactables.push({ id: 'horse', pos: [-17, 0, -12] });
      interactables.push({ id: 'cup', pos: [16, 0, 16] });
    }

    const floatingObjects = [];
    interactables.forEach((itemInfo) => {
      if (!activeItems.includes(itemInfo.id)) return;
      const mesh = createProceduralModel(THREE, itemInfo.id);
      mesh.position.set(...itemInfo.pos);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.2, 0.05, 16, 32),
        new THREE.MeshBasicMaterial({
          color: 0x00ffcc,
          transparent: true,
          opacity: 0.8,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.05;
      mesh.add(ring);

      const particleGeo = new THREE.BufferGeometry();
      const particlePos = new Float32Array(3 * 3);
      for (let i = 0; i < 9; i++) particlePos[i] = (Math.random() - 0.5) * 2;
      particleGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(particlePos, 3)
      );
      const particleMat = new THREE.PointsMaterial({
        color: 0xffff00,
        size: 0.2,
        transparent: true,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      mesh.add(particles);

      scene.add(mesh);
      mesh.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      floatingObjects.push({
        group: mesh,
        startY: itemInfo.pos[1],
        ring: ring,
        particles: particles,
      });
    });

    const controls = new window.THREE.OrbitControls(
      camera,
      renderer.domElement
    );
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableKeys = false;
    controls.target.set(0, 3, -0.01);

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      if (e.target.tagName !== 'CANVAS') return;
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 10) return;

      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      for (let i = 0; i < intersects.length; i++) {
        let obj = intersects[i].object;
        while (obj) {
          if (obj.userData && obj.userData.isInteractive) {
            onSelect(obj.userData.id);
            return;
          }
          obj = obj.parent;
        }
      }
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const moveSpeed = 0.15;
    const directionVec = new THREE.Vector3();
    const rightVec = new THREE.Vector3();
    const nextPos = new THREE.Vector3();

    let animationId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      if (
        moveState.current.forward ||
        moveState.current.backward ||
        moveState.current.left ||
        moveState.current.right
      ) {
        camera.getWorldDirection(directionVec);
        directionVec.y = 0;
        directionVec.normalize();
        rightVec.crossVectors(camera.up, directionVec).normalize();

        const moveAmount = new THREE.Vector3(0, 0, 0);
        if (moveState.current.forward)
          moveAmount.addScaledVector(directionVec, moveSpeed);
        if (moveState.current.backward)
          moveAmount.addScaledVector(directionVec, -moveSpeed);
        if (moveState.current.left)
          moveAmount.addScaledVector(rightVec, moveSpeed);
        if (moveState.current.right)
          moveAmount.addScaledVector(rightVec, -moveSpeed);

        nextPos.copy(camera.position).add(moveAmount);
        nextPos.x = Math.max(-25, Math.min(25, nextPos.x));
        nextPos.z = Math.max(-25, Math.min(25, nextPos.z));

        const actualMove = nextPos.clone().sub(camera.position);
        camera.position.add(actualMove);
        controls.target.add(actualMove);
      }

      floatingObjects.forEach((obj) => {
        obj.group.position.y = obj.startY + Math.sin(time * 2) * 0.15;
        obj.ring.scale.setScalar(1 + Math.sin(time * 5) * 0.1);
        obj.particles.rotation.y = time;
        obj.particles.position.y = Math.sin(time) * 0.5 + 1;
      });

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
    };
  }, [levelData, activeItems, onSelect]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full cursor-grab active:cursor-grabbing"
    />
  );
}

// --- MODULE KHUNG VẼ 3D ĐỘC LẬP CHO POPUP ---
function SingleItem3D({ itemId }) {
  const mountRef = useRef(null);

  useEffect(() => {
    if (!window.THREE) return;
    const THREE = window.THREE;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 10);
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 1, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(400, 250);

    if (mountRef.current) {
      mountRef.current.innerHTML = '';
      mountRef.current.appendChild(renderer.domElement);
    }

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.8);
    hemiLight.position.set(0, 5, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(2, 5, 3);
    scene.add(dirLight);

    const itemMesh = createProceduralModel(THREE, itemId);

    const box = new THREE.Box3().setFromObject(itemMesh);
    const center = box.getCenter(new THREE.Vector3());

    itemMesh.position.x += itemMesh.position.x - center.x;
    itemMesh.position.y += itemMesh.position.y - center.y;
    itemMesh.position.z += itemMesh.position.z - center.z;

    const maxDim = Math.max(
      box.max.x - box.min.x,
      box.max.y - box.min.y,
      box.max.z - box.min.z
    );
    const fov = camera.fov * (Math.PI / 180);
    let cameraZ = Math.abs(maxDim / 2 / Math.tan(fov / 2));
    cameraZ *= 1.5;
    camera.position.set(0, center.y, cameraZ);
    camera.lookAt(0, center.y, 0);

    scene.add(itemMesh);

    let animationId;
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      itemMesh.rotation.y += 0.015;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animationId);
      renderer.dispose();
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }
    };
  }, [itemId]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full flex items-center justify-center pointer-events-none"
    />
  );
}
