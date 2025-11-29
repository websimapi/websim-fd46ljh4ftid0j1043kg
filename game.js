import { factions } from './units.js';
import { BattleEngine } from './battle.js';

// Campaign levels data
const campaignLevels = {
  prehistoric: [
    {
      name: 'Level 1: First Hunt',
      description: 'Face a small group of cavemen',
      playerGold: 100,
      enemyArmy: [
        { ...factions.prehistoric.units[0] },
        { ...factions.prehistoric.units[0] },
        { ...factions.prehistoric.units[1] }
      ]
    },
    {
      name: 'Level 2: Sabertooth Pack',
      description: 'Defend against predators',
      playerGold: 150,
      enemyArmy: [
        { ...factions.prehistoric.units[2] },
        { ...factions.prehistoric.units[2] },
        { ...factions.prehistoric.units[0] },
        { ...factions.prehistoric.units[0] }
      ]
    },
    {
      name: 'Level 3: Mammoth Stampede',
      description: 'Stop the stampede',
      playerGold: 180,
      enemyArmy: [
        { ...factions.prehistoric.units[3] },
        { ...factions.prehistoric.units[1] },
        { ...factions.prehistoric.units[1] },
        { ...factions.prehistoric.units[0] }
      ]
    },
    {
      name: 'Level 4: Apex Challenge',
      description: 'Face mixed prehistoric forces',
      playerGold: 220,
      enemyArmy: [
        { ...factions.prehistoric.units[2] },
        { ...factions.prehistoric.units[2] },
        { ...factions.prehistoric.units[3] },
        { ...factions.prehistoric.units[1] },
        { ...factions.prehistoric.units[1] }
      ]
    },
    {
      name: 'Level 5: Rex Domination',
      description: 'Defeat the T-Rex',
      playerGold: 250,
      enemyArmy: [
        { ...factions.prehistoric.units[4] },
        { ...factions.prehistoric.units[2] },
        { ...factions.prehistoric.units[3] }
      ]
    }
  ],
  medieval: [
    {
      name: 'Level 1: Squire Training',
      description: 'Battle basic soldiers',
      playerGold: 100,
      enemyArmy: [
        { ...factions.medieval.units[2] },
        { ...factions.medieval.units[2] },
        { ...factions.medieval.units[1] }
      ]
    },
    {
      name: 'Level 2: Archer Assault',
      description: 'Survive the arrow rain',
      playerGold: 150,
      enemyArmy: [
        { ...factions.medieval.units[1] },
        { ...factions.medieval.units[1] },
        { ...factions.medieval.units[1] },
        { ...factions.medieval.units[2] },
        { ...factions.medieval.units[2] }
      ]
    },
    {
      name: 'Level 3: Knight\'s Honor',
      description: 'Face the knights',
      playerGold: 180,
      enemyArmy: [
        { ...factions.medieval.units[0] },
        { ...factions.medieval.units[0] },
        { ...factions.medieval.units[3] },
        { ...factions.medieval.units[1] }
      ]
    },
    {
      name: 'Level 4: Pike Formation',
      description: 'Break the phalanx',
      playerGold: 220,
      enemyArmy: [
        { ...factions.medieval.units[3] },
        { ...factions.medieval.units[3] },
        { ...factions.medieval.units[0] },
        { ...factions.medieval.units[0] },
        { ...factions.medieval.units[2] }
      ]
    },
    {
      name: 'Level 5: Siege Defense',
      description: 'Destroy the catapult',
      playerGold: 250,
      enemyArmy: [
        { ...factions.medieval.units[4] },
        { ...factions.medieval.units[0] },
        { ...factions.medieval.units[0] },
        { ...factions.medieval.units[3] }
      ]
    }
  ],
  dynasty: [
    {
      name: 'Level 1: Warrior\'s Path',
      description: 'Begin your journey',
      playerGold: 100,
      enemyArmy: [
        { ...factions.dynasty.units[0] },
        { ...factions.dynasty.units[0] },
        { ...factions.dynasty.units[0] }
      ]
    },
    {
      name: 'Level 2: Crossbow Defense',
      description: 'Face the bolts',
      playerGold: 150,
      enemyArmy: [
        { ...factions.dynasty.units[1] },
        { ...factions.dynasty.units[1] },
        { ...factions.dynasty.units[0] },
        { ...factions.dynasty.units[0] }
      ]
    },
    {
      name: 'Level 3: Monk\'s Trial',
      description: 'Test your discipline',
      playerGold: 180,
      enemyArmy: [
        { ...factions.dynasty.units[2] },
        { ...factions.dynasty.units[2] },
        { ...factions.dynasty.units[0] },
        { ...factions.dynasty.units[0] },
        { ...factions.dynasty.units[1] }
      ]
    },
    {
      name: 'Level 4: Elephant Charge',
      description: 'Stop the war elephants',
      playerGold: 220,
      enemyArmy: [
        { ...factions.dynasty.units[3] },
        { ...factions.dynasty.units[1] },
        { ...factions.dynasty.units[1] },
        { ...factions.dynasty.units[0] },
        { ...factions.dynasty.units[0] }
      ]
    },
    {
      name: 'Level 5: Dragon\'s Wrath',
      description: 'Face the dragon',
      playerGold: 250,
      enemyArmy: [
        { ...factions.dynasty.units[4] },
        { ...factions.dynasty.units[3] },
        { ...factions.dynasty.units[2] }
      ]
    }
  ],
  modern: [
    {
      name: 'Level 1: Boot Camp',
      description: 'Basic infantry training',
      playerGold: 100,
      enemyArmy: [
        { ...factions.modern.units[0] },
        { ...factions.modern.units[0] },
        { ...factions.modern.units[0] }
      ]
    },
    {
      name: 'Level 2: Sniper Nest',
      description: 'Eliminate the marksmen',
      playerGold: 150,
      enemyArmy: [
        { ...factions.modern.units[1] },
        { ...factions.modern.units[1] },
        { ...factions.modern.units[0] },
        { ...factions.modern.units[0] }
      ]
    },
    {
      name: 'Level 3: Special Ops',
      description: 'Face elite commandos',
      playerGold: 180,
      enemyArmy: [
        { ...factions.modern.units[2] },
        { ...factions.modern.units[2] },
        { ...factions.modern.units[0] },
        { ...factions.modern.units[0] },
        { ...factions.modern.units[1] }
      ]
    },
    {
      name: 'Level 4: Armored Assault',
      description: 'Destroy the tanks',
      playerGold: 220,
      enemyArmy: [
        { ...factions.modern.units[3] },
        { ...factions.modern.units[2] },
        { ...factions.modern.units[2] },
        { ...factions.modern.units[0] }
      ]
    },
    {
      name: 'Level 5: Air Strike',
      description: 'Down the helicopter',
      playerGold: 250,
      enemyArmy: [
        { ...factions.modern.units[4] },
        { ...factions.modern.units[3] },
        { ...factions.modern.units[2] }
      ]
    }
  ],
  pirate: [
    {
      name: 'Level 1: First Raid',
      description: 'Plunder the coastal village',
      playerGold: 100,
      enemyArmy: [
        { ...factions.pirate.units[0] },
        { ...factions.pirate.units[0] },
        { ...factions.pirate.units[0] }
      ]
    },
    {
      name: 'Level 2: Musket Fire',
      description: 'Face the musketeers',
      playerGold: 150,
      enemyArmy: [
        { ...factions.pirate.units[1] },
        { ...factions.pirate.units[1] },
        { ...factions.pirate.units[0] },
        { ...factions.pirate.units[0] }
      ]
    },
    {
      name: 'Level 3: Boarding Party',
      description: 'Repel the buccaneers',
      playerGold: 180,
      enemyArmy: [
        { ...factions.pirate.units[2] },
        { ...factions.pirate.units[2] },
        { ...factions.pirate.units[0] },
        { ...factions.pirate.units[1] },
        { ...factions.pirate.units[1] }
      ]
    },
    {
      name: 'Level 4: Cannon Bombardment',
      description: 'Silence the cannons',
      playerGold: 220,
      enemyArmy: [
        { ...factions.pirate.units[3] },
        { ...factions.pirate.units[2] },
        { ...factions.pirate.units[1] },
        { ...factions.pirate.units[1] }
      ]
    },
    {
      name: 'Level 5: Naval Battle',
      description: 'Sink the pirate ship',
      playerGold: 250,
      enemyArmy: [
        { ...factions.pirate.units[4] },
        { ...factions.pirate.units[3] },
        { ...factions.pirate.units[2] }
      ]
    }
  ],
  myth: [
    {
      name: 'Level 1: Labyrinth Entry',
      description: 'Face the Minotaur guardians',
      playerGold: 100,
      enemyArmy: [
        { ...factions.myth.units[0] },
        { ...factions.myth.units[0] },
        { ...factions.myth.units[0] }
      ]
    },
    {
      name: 'Level 2: Forest Centaurs',
      description: 'Battle the swift archers',
      playerGold: 150,
      enemyArmy: [
        { ...factions.myth.units[1] },
        { ...factions.myth.units[1] },
        { ...factions.myth.units[0] },
        { ...factions.myth.units[0] }
      ]
    },
    {
      name: 'Level 3: Harpy Swarm',
      description: 'Survive the aerial assault',
      playerGold: 180,
      enemyArmy: [
        { ...factions.myth.units[2] },
        { ...factions.myth.units[2] },
        { ...factions.myth.units[2] },
        { ...factions.myth.units[1] },
        { ...factions.myth.units[1] }
      ]
    },
    {
      name: 'Level 4: Cyclops Cave',
      description: 'Defeat the one-eyed giants',
      playerGold: 220,
      enemyArmy: [
        { ...factions.myth.units[3] },
        { ...factions.myth.units[2] },
        { ...factions.myth.units[0] },
        { ...factions.myth.units[0] }
      ]
    },
    {
      name: 'Level 5: Hydra\'s Lair',
      description: 'Slay the legendary beast',
      playerGold: 250,
      enemyArmy: [
        { ...factions.myth.units[4] },
        { ...factions.myth.units[3] },
        { ...factions.myth.units[2] }
      ]
    }
  ]
};

class Game {
  constructor() {
    this.gold = Math.floor(Math.random() * 101) + 100; // 100-200 gold
    this.playerArmy = [];
    this.enemyArmy = [];
    this.battleEngine = null;
    this.selectedFaction = 'prehistoric';
    this.placementMode = false;
    this.placementIndex = 0;
    this.placedUnits = [];
    this.placementCanvas = null;
    this.placementCtx = null;
    this.campaignMode = false;
    this.currentCampaignFaction = null;
    this.currentCampaignLevel = null;
    this.sandboxMode = false;
    this.currentTeam = 'blue';

    this.init();
  }

  init() {
    // Fullscreen button for menu screen
    document.getElementById('fullscreen-btn-menu').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log('Fullscreen request failed:', err);
        });
      } else {
        document.exitFullscreen();
      }
    });

    // Menu phase handlers
    document.getElementById('start-game-btn').addEventListener('click', () => {
      this.campaignMode = false;
      this.sandboxMode = false;
      this.startGame();
    });

    document.getElementById('sandbox-btn').addEventListener('click', () => {
      this.campaignMode = false;
      this.sandboxMode = true;
      this.startSandbox();
    });

    document.getElementById('campaign-btn').addEventListener('click', () => {
      this.showCampaignScreen();
    });

    document.getElementById('how-to-play-btn').addEventListener('click', () => {
      document.getElementById('menu-buttons').style.display = 'none';
      document.getElementById('instructions').style.display = 'block';
    });

    document.getElementById('back-to-menu-btn').addEventListener('click', () => {
      document.getElementById('menu-buttons').style.display = 'flex';
      document.getElementById('instructions').style.display = 'none';
    });

    document.getElementById('campaign-back-btn').addEventListener('click', () => {
      document.getElementById('campaign-phase').style.display = 'none';
      document.getElementById('menu-phase').style.display = 'flex';
    });

    document.getElementById('levels-back-btn').addEventListener('click', () => {
      document.getElementById('campaign-levels').style.display = 'none';
      document.getElementById('campaign-content').style.display = 'block';
    });

    // Campaign faction selection
    document.querySelectorAll('.campaign-faction-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const faction = btn.dataset.faction;
        this.showCampaignLevels(faction);
      });
    });
  }

  showCampaignScreen() {
    document.getElementById('menu-phase').style.display = 'none';
    document.getElementById('campaign-phase').style.display = 'flex';
    document.getElementById('campaign-content').style.display = 'block';
    document.getElementById('campaign-levels').style.display = 'none';
  }

  getUnlockedLevels(faction) {
    const saved = localStorage.getItem('campaignProgress');
    if (!saved) {
      return { prehistoric: [0], medieval: [0], dynasty: [0], modern: [0], pirate: [0], myth: [0] };
    }
    const progress = JSON.parse(saved);
    if (!progress[faction]) {
      progress[faction] = [0];
    }
    return progress;
  }

  unlockLevel(faction, levelIndex) {
    const progress = this.getUnlockedLevels(faction);
    if (!progress[faction]) {
      progress[faction] = [0];
    }
    if (!progress[faction].includes(levelIndex)) {
      progress[faction].push(levelIndex);
      localStorage.setItem('campaignProgress', JSON.stringify(progress));
    }
  }

  showCampaignLevels(faction) {
    this.currentCampaignFaction = faction;
    document.getElementById('campaign-content').style.display = 'none';
    document.getElementById('campaign-levels').style.display = 'block';
    
    const title = document.getElementById('campaign-faction-title');
    title.textContent = `${factions[faction].name} Campaign`;
    
    const levelList = document.getElementById('campaign-level-list');
    levelList.innerHTML = '';
    
    const levels = campaignLevels[faction];
    const progress = this.getUnlockedLevels(faction);
    const unlockedLevels = progress[faction] || [0];
    
    levels.forEach((level, index) => {
      const btn = document.createElement('button');
      const isUnlocked = unlockedLevels.includes(index);
      btn.className = 'campaign-level-btn' + (isUnlocked ? '' : ' locked');
      btn.innerHTML = `
        ${level.name}
        <span class="level-reward">${level.description}</span>
      `;
      
      if (isUnlocked) {
        btn.addEventListener('click', () => {
          this.startCampaignLevel(faction, index);
        });
      }
      
      levelList.appendChild(btn);
    });
  }

  startCampaignLevel(faction, levelIndex) {
    this.campaignMode = true;
    this.selectedFaction = faction;
    this.currentCampaignLevel = levelIndex;
    
    const level = campaignLevels[faction][levelIndex];
    this.gold = level.playerGold;
    this.enemyArmy = level.enemyArmy.map(u => ({...u}));
    
    document.getElementById('campaign-phase').style.display = 'none';
    document.getElementById('setup-phase').style.display = 'flex';

    document.getElementById('gold-amount').textContent = this.gold;

    // Draw faction icon
    this.drawFactionIcon();

    // Fullscreen button for setup screen
    document.getElementById('fullscreen-btn-setup').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log('Fullscreen request failed:', err);
        });
      } else {
        document.exitFullscreen();
      }
    });

    // Faction selection - disabled in campaign mode
    document.querySelectorAll('.faction-btn').forEach(btn => {
      if (this.campaignMode) {
        btn.disabled = true;
        btn.style.opacity = '0.5';
        btn.style.cursor = 'not-allowed';
        if (btn.dataset.faction === faction) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      } else {
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
        btn.addEventListener('click', () => {
          document.querySelectorAll('.faction-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedFaction = btn.dataset.faction;
          this.renderShop();
          this.renderArmy();
          this.updateStartButton();
          this.drawFactionIcon();
          document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
        });
      }
    });

    // Swipe detection disabled in campaign mode
    if (!this.campaignMode) {
      let touchStartX = 0;
      let touchEndX = 0;
      const factionKeys = Object.keys(factions);
      const setupPhase = document.getElementById('setup-phase');

      setupPhase.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });

      setupPhase.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const swipeDistance = touchStartX - touchEndX;
        const minSwipeDistance = 50;

        if (Math.abs(swipeDistance) > minSwipeDistance) {
          const currentIndex = factionKeys.indexOf(this.selectedFaction);
          let newIndex;

          if (swipeDistance > 0) {
            // Swipe left - next faction
            newIndex = (currentIndex + 1) % factionKeys.length;
          } else {
            // Swipe right - previous faction
            newIndex = (currentIndex - 1 + factionKeys.length) % factionKeys.length;
          }

          this.selectedFaction = factionKeys[newIndex];
          
          // Update UI
          document.querySelectorAll('.faction-btn').forEach(b => b.classList.remove('active'));
          const targetBtn = document.querySelector(`[data-faction="${this.selectedFaction}"]`);
          if (targetBtn) {
            targetBtn.classList.add('active');
            // Scroll button into view
            targetBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          }
          
          this.renderShop();
          this.renderArmy();
          this.updateStartButton();
          this.drawFactionIcon();
          document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
        }
      }, { passive: true });
    }

    // Start battle button (now starts placement)
    document.getElementById('start-battle').addEventListener('click', () => {
      this.startPlacement();
    });

    // Start actual battle button
    document.getElementById('start-actual-battle').addEventListener('click', () => {
      this.startBattle();
    });

    this.renderShop();
    this.renderArmy();
    this.updateStartButton();
    document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
  }

  drawFactionIcon() {
    const canvas = document.getElementById('faction-icon');
    const ctx = canvas.getContext('2d');
    canvas.width = 48;
    canvas.height = 48;
    
    ctx.save();
    ctx.translate(24, 24);
    ctx.scale(1.5, 1.5);
    
    if (this.selectedFaction === 'prehistoric') {
      // Dinosaur skull icon
      ctx.fillStyle = '#d4a574';
      
      // Skull
      ctx.fillRect(-10, -8, 20, 12);
      
      // Snout
      ctx.fillRect(-12, 0, 24, 6);
      
      // Eye sockets
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-5, -3, 3, 0, Math.PI * 2);
      ctx.arc(5, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Teeth
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(-10 + i * 4, 4, 2, 4);
      }
      
      // Horns/fangs
      ctx.strokeStyle = '#d4a574';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(-12, -12);
      ctx.moveTo(10, -8);
      ctx.lineTo(12, -12);
      ctx.stroke();
    } else if (this.selectedFaction === 'medieval') {
      // Shield and sword icon
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(8, -8);
      ctx.lineTo(8, 6);
      ctx.lineTo(0, 12);
      ctx.lineTo(-8, 6);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#aaa';
      ctx.beginPath();
      ctx.moveTo(0, -11);
      ctx.lineTo(-6, -7);
      ctx.lineTo(-6, 2);
      ctx.lineTo(0, 6);
      ctx.closePath();
      ctx.fill();
      
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(5, -10);
      ctx.lineTo(10, 8);
      ctx.stroke();
      
      ctx.fillStyle = '#666';
      ctx.fillRect(9, -12, 2, 4);
      ctx.fillRect(8, -10, 4, 2);
    } else if (this.selectedFaction === 'dynasty') {
      // Dragon head icon
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      
      // Horns
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.moveTo(-4, -7);
      ctx.lineTo(-6, -12);
      ctx.lineTo(-2, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.lineTo(6, -12);
      ctx.lineTo(2, -8);
      ctx.closePath();
      ctx.fill();
      
      // Eyes
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(-3, -2, 2, 0, Math.PI * 2);
      ctx.arc(3, -2, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-3, -2, 1, 0, Math.PI * 2);
      ctx.arc(3, -2, 1, 0, Math.PI * 2);
      ctx.fill();
      
      // Whiskers
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(12, -1);
      ctx.moveTo(8, 2);
      ctx.lineTo(12, 2);
      ctx.moveTo(-8, 0);
      ctx.lineTo(-12, -1);
      ctx.moveTo(-8, 2);
      ctx.lineTo(-12, 2);
      ctx.stroke();
      
      // Mouth
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 2, 4, 0, Math.PI);
      ctx.stroke();
    } else if (this.selectedFaction === 'modern') {
      // Military star icon
      ctx.fillStyle = '#4a9eff';
      
      // Star shape
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Center circle
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Crosshair
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.lineTo(2, 0);
      ctx.moveTo(0, -2);
      ctx.lineTo(0, 2);
      ctx.stroke();
    } else if (this.selectedFaction === 'pirate') {
      // Skull and crossbones icon
      ctx.fillStyle = '#f5f5dc';
      
      // Skull
      ctx.beginPath();
      ctx.arc(0, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Eye sockets
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-2, -3, 2, 0, Math.PI * 2);
      ctx.arc(2, -3, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Nose
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-1, 1);
      ctx.lineTo(1, 1);
      ctx.closePath();
      ctx.fill();
      
      // Crossbones
      ctx.fillStyle = '#f5f5dc';
      ctx.strokeStyle = '#f5f5dc';
      ctx.lineWidth = 2;
      
      ctx.save();
      ctx.translate(0, 6);
      ctx.rotate(Math.PI / 6);
      ctx.fillRect(-8, -1, 16, 2);
      ctx.restore();
      
      ctx.save();
      ctx.translate(0, 6);
      ctx.rotate(-Math.PI / 6);
      ctx.fillRect(-8, -1, 16, 2);
      ctx.restore();
      
      // Bone ends
      ctx.fillStyle = '#f5f5dc';
      const boneEnds = [
        [-7, 3], [7, 3],
        [-7, 9], [7, 9]
      ];
      boneEnds.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (this.selectedFaction === 'wildwest') {
      // Sheriff star icon
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 12;
      
      // Star badge
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Center
      ctx.fillStyle = '#c0c0c0';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Crossed revolvers
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#333';
      
      ctx.save();
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-1, -8, 2, 6);
      ctx.fillRect(-2, -9, 4, 2);
      ctx.restore();
      
      ctx.save();
      ctx.rotate(-Math.PI / 4);
      ctx.fillRect(-1, -8, 2, 6);
      ctx.fillRect(-2, -9, 4, 2);
      ctx.restore();
    } else if (this.selectedFaction === 'viking') {
      // Viking shield and axe icon
      ctx.fillStyle = '#8b4513';
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      
      // Round shield
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Shield boss (center)
      ctx.fillStyle = '#888';
      ctx.strokeStyle = '#555';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Cross pattern on shield
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(7, 0);
      ctx.moveTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.stroke();
      
      // Axe blade behind shield
      ctx.fillStyle = '#aaa';
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1;
      
      ctx.save();
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(5, -2, 6, 4);
      ctx.strokeRect(5, -2, 6, 4);
      
      // Axe handle
      ctx.fillStyle = '#654321';
      ctx.fillRect(-10, -1, 6, 2);
      ctx.restore();
    } else if (this.selectedFaction === 'farmland') {
      // Barn with wheat icon
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-8, -4, 16, 10);
      
      // Roof
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(0, -10);
      ctx.lineTo(10, -4);
      ctx.closePath();
      ctx.fill();
      
      // Door
      ctx.fillStyle = '#654321';
      ctx.fillRect(-3, 0, 6, 6);
      
      // Wheat stalks
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 6);
      ctx.lineTo(-12, -2);
      ctx.moveTo(-10, 6);
      ctx.lineTo(-10, 0);
      ctx.moveTo(12, 6);
      ctx.lineTo(12, -2);
      ctx.moveTo(10, 6);
      ctx.lineTo(10, 0);
      ctx.stroke();
      
      // Wheat heads
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(-12, -3, 1.5, 0, Math.PI * 2);
      ctx.arc(-10, -1, 1.5, 0, Math.PI * 2);
      ctx.arc(12, -3, 1.5, 0, Math.PI * 2);
      ctx.arc(10, -1, 1.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.selectedFaction === 'myth') {
      // Mystical orb with mythological elements
      ctx.fillStyle = '#9370db';
      ctx.shadowColor = '#8a2be2';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      
      // Inner glow
      ctx.fillStyle = '#ba8fff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Mythical runes/symbols around the orb
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.9;
      
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
        const x = Math.cos(angle) * 11;
        const y = Math.sin(angle) * 11;
        
        // Wing-like symbols
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-2, -3, -4, -2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-2, 3, -4, 2);
        ctx.stroke();
        
        ctx.restore();
      }
      
      ctx.globalAlpha = 1;
      
      // Center mystical symbol
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(0, 3);
      ctx.moveTo(-3, 0);
      ctx.lineTo(3, 0);
      ctx.stroke();
      
      // Small circles at cardinal points
      ctx.fillStyle = '#ffd700';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 3;
        const y = Math.sin(angle) * 3;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    
    ctx.restore();
  }

  renderShop() {
    const shop = document.getElementById('unit-shop');
    shop.innerHTML = '';

    const faction = factions[this.selectedFaction];
    
    // In sandbox mode, add team selector
    if (this.sandboxMode) {
      const teamSelector = document.createElement('div');
      teamSelector.style.cssText = 'display: flex; gap: 12px; margin-bottom: 12px;';
      teamSelector.innerHTML = `
        <button id="team-blue-btn" class="menu-btn" style="flex: 1; padding: 12px; font-size: 14px; ${this.currentTeam === 'blue' ? 'background: linear-gradient(135deg, #4a9eff 0%, #3a8eef 100%);' : 'background: linear-gradient(135deg, #2a2a2a 0%, #333 100%);'}">Buy for Blue</button>
        <button id="team-red-btn" class="menu-btn" style="flex: 1; padding: 12px; font-size: 14px; ${this.currentTeam === 'red' ? 'background: linear-gradient(135deg, #ff4a4a 0%, #ee3a3a 100%);' : 'background: linear-gradient(135deg, #2a2a2a 0%, #333 100%);'}">Buy for Red</button>
      `;
      shop.appendChild(teamSelector);
      
      document.getElementById('team-blue-btn').addEventListener('click', () => {
        this.currentTeam = 'blue';
        this.renderShop();
      });
      
      document.getElementById('team-red-btn').addEventListener('click', () => {
        this.currentTeam = 'red';
        this.renderShop();
      });
    }

    faction.units.forEach(unit => {
      const card = document.createElement('div');
      card.className = 'unit-card';

      const canBuy = this.sandboxMode || this.gold >= unit.cost;
      
      const iconCanvas = this.createUnitIcon(unit.name);

      card.innerHTML = `
        <div class="unit-info">
          <div class="unit-name">${unit.name}</div>
          <div class="unit-stats">
            <span>HP: ${unit.health}</span>
            <span>DMG: ${unit.damage}</span>
            <span>RNG: ${unit.range}</span>
            <span>💰${unit.cost}</span>
          </div>
          <div class="unit-buff">${unit.buff.description}</div>
        </div>
        <button class="buy-btn" ${canBuy ? '' : 'disabled'}>${this.sandboxMode ? 'Add' : 'Buy'}</button>
      `;

      // Insert icon before unit name
      const unitName = card.querySelector('.unit-name');
      unitName.insertBefore(iconCanvas, unitName.firstChild);

      card.querySelector('.buy-btn').addEventListener('click', () => {
        this.buyUnit(unit);
      });

      shop.appendChild(card);
    });
  }

  createUnitIcon(name) {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    canvas.style.marginRight = '8px';
    canvas.style.verticalAlign = 'middle';
    const ctx = canvas.getContext('2d');

    const cx = 16;
    const cy = 16;

    ctx.save();
    ctx.translate(cx, cy);

    // Prehistoric units
    if (name === 'Caveman') {
      // Club icon
      ctx.fillStyle = '#654321';
      ctx.fillRect(-2, -8, 4, 12);
      ctx.beginPath();
      ctx.arc(0, -8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Hunter') {
      // Spear icon
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.stroke();
      
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-3, -6);
      ctx.lineTo(3, -6);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Sabertooth') {
      // Cat head with fangs
      ctx.fillStyle = '#f4a460';
      ctx.beginPath();
      ctx.arc(0, -2, 8, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#d2691e';
      ctx.beginPath();
      ctx.moveTo(-5, -8);
      ctx.lineTo(-7, -5);
      ctx.lineTo(-3, -5);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(5, -8);
      ctx.lineTo(7, -5);
      ctx.lineTo(3, -5);
      ctx.closePath();
      ctx.fill();
      
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, 1);
      ctx.lineTo(-3, 6);
      ctx.moveTo(2, 1);
      ctx.lineTo(3, 6);
      ctx.stroke();
    } else if (name === 'Mammoth') {
      // Mammoth silhouette
      ctx.fillStyle = '#8b7355';
      ctx.fillRect(-8, -4, 16, 10);
      
      ctx.beginPath();
      ctx.arc(8, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#f5f5dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(13, 2, 12, 6);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(13, -2, 12, -6);
      ctx.stroke();
    } else if (name === 'T-Rex') {
      // T-Rex head
      ctx.fillStyle = '#228b22';
      ctx.fillRect(2, -8, 8, 10);
      
      ctx.fillStyle = '#1e7a1e';
      ctx.fillRect(2, 2, 10, 5);
      
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(3 + i * 2, 0, 1, 2);
        ctx.fillRect(3 + i * 2, 3, 1, 2);
      }
      
      ctx.fillStyle = '#ff0';
      ctx.beginPath();
      ctx.arc(5, -5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Medieval units
    else if (name === 'Knight') {
      // Helmet
      ctx.fillStyle = '#888';
      ctx.fillRect(-6, -8, 12, 10);
      ctx.fillStyle = '#666';
      ctx.fillRect(-5, -2, 10, 4);
      
      // Visor slit
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -5, 8, 2);
    } else if (name === 'Archer') {
      // Bow
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, 0, 8, -Math.PI/2, Math.PI/2);
      ctx.stroke();
      
      // String
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2, -8);
      ctx.lineTo(-2, 8);
      ctx.stroke();
      
      // Arrow
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(6, -2);
      ctx.lineTo(6, 2);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Swordsman') {
      // Sword
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 6);
      ctx.stroke();
      
      // Crossguard
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, 6);
      ctx.lineTo(5, 6);
      ctx.stroke();
      
      // Pommel
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.arc(0, 9, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Pikeman') {
      // Pike shaft
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 10);
      ctx.stroke();
      
      // Pike head
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-2, -8);
      ctx.lineTo(2, -8);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Catapult') {
      // Base
      ctx.fillStyle = '#654321';
      ctx.fillRect(-8, 4, 16, 4);
      
      // Frame
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(-4, -4);
      ctx.moveTo(6, 4);
      ctx.lineTo(4, -4);
      ctx.stroke();
      
      // Arm
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-6, -8);
      ctx.stroke();
      
      // Projectile
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.arc(-6, -8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dynasty units
    else if (name === 'Warrior') {
      // Helmet with ornament
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-5, -10, 10, 4);
      ctx.fillRect(-1, -12, 2, 2);
      
      // Dao sword
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 6);
      ctx.stroke();
      
      // Curved tip
      ctx.strokeStyle = '#ccc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(3, -9, 2, -11);
      ctx.stroke();
    } else if (name === 'Crossbowman') {
      // Conical hat
      ctx.fillStyle = '#8b4513';
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(0, -12);
      ctx.lineTo(5, -6);
      ctx.closePath();
      ctx.fill();
      
      // Crossbow
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -5);
      ctx.lineTo(6, 5);
      ctx.stroke();
    } else if (name === 'Monk') {
      // Bald head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Enlightenment dots
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.arc(0, -6, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-2, -6, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(2, -6, 0.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Staff with ornament
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 10);
      ctx.stroke();
      
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(6, -10, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'War Elephant') {
      // Armored head
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(0, -6, 8, 6);
      
      // Tusks
      ctx.strokeStyle = '#f5f5dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(9, 2, 8, 6);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(9, -2, 8, -6);
      ctx.stroke();
      
      // Body with platform
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-4, -3, 8, 4);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1;
      ctx.strokeRect(-4, -3, 8, 4);
    } else if (name === 'Dragon') {
      // Dragon head
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      
      // Horns
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.moveTo(-3, -6);
      ctx.lineTo(-5, -10);
      ctx.lineTo(-1, -7);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(3, -6);
      ctx.lineTo(5, -10);
      ctx.lineTo(1, -7);
      ctx.closePath();
      ctx.fill();
      
      // Eye
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(0, -1, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Wing
      ctx.fillStyle = '#a00000';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-8, 3);
      ctx.closePath();
      ctx.fill();
    }

    // Modern units
    else if (name === 'Infantry') {
      // Soldier helmet
      ctx.fillStyle = '#4a9eff';
      ctx.fillRect(-5, -8, 10, 6);
      
      // Visor
      ctx.fillStyle = '#333';
      ctx.fillRect(-4, -5, 8, 2);
      
      // Rifle
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(5, -2);
      ctx.lineTo(10, -2);
      ctx.stroke();
      
      ctx.fillStyle = '#333';
      ctx.fillRect(9, -3, 2, 2);
    } else if (name === 'Sniper') {
      // Ghillie suit hood
      ctx.fillStyle = '#5a6b3a';
      ctx.beginPath();
      ctx.arc(0, -6, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Scope glint
      ctx.fillStyle = '#4af';
      ctx.beginPath();
      ctx.arc(2, -6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Sniper rifle
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      
      ctx.fillStyle = '#555';
      ctx.fillRect(6, -2, 3, 4);
    } else if (name === 'Commando') {
      // Tactical helmet
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-5, -9, 10, 7);
      
      // Night vision goggles
      ctx.fillStyle = '#0f0';
      ctx.beginPath();
      ctx.arc(-2, -6, 2, 0, Math.PI * 2);
      ctx.arc(2, -6, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // SMG
      ctx.fillStyle = '#444';
      ctx.fillRect(4, -2, 6, 3);
      ctx.fillRect(9, -1, 2, 1);
    } else if (name === 'Tank') {
      // Tank body
      ctx.fillStyle = '#3a5a3a';
      ctx.fillRect(-8, -2, 16, 6);
      
      // Turret
      ctx.fillStyle = '#4a6a4a';
      ctx.fillRect(-5, -6, 10, 5);
      
      // Cannon
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(5, -4, 8, 2);
      
      // Tracks
      ctx.fillStyle = '#222';
      ctx.fillRect(-8, 3, 16, 2);
    } else if (name === 'Helicopter') {
      // Cockpit
      ctx.fillStyle = '#4a9eff';
      ctx.fillRect(-5, -2, 10, 5);
      
      // Windshield
      ctx.fillStyle = '#8cf';
      ctx.fillRect(-4, -1, 8, 3);
      
      // Rotor blades
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(10, -8);
      ctx.moveTo(0, -13);
      ctx.lineTo(0, -3);
      ctx.stroke();
      
      // Tail
      ctx.fillStyle = '#3a8eef';
      ctx.fillRect(-5, 2, 2, 6);
      
      // Tail rotor
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, 8);
      ctx.lineTo(-3, 8);
      ctx.stroke();
    }
    // Pirate units
    else if (name === 'Pirate') {
      // Bandana
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-4, -10, 8, 3);
      
      // Knot
      ctx.fillRect(4, -9, 2, 2);
      
      // Head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -5, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Eye patch
      ctx.fillStyle = '#000';
      ctx.fillRect(1, -6, 3, 2);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -5, 4, -0.5, 0.5);
      ctx.stroke();
      
      // Cutlass
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -2);
      ctx.lineTo(6, 6);
      ctx.stroke();
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(5, 6);
      ctx.lineTo(7, 6);
      ctx.stroke();
    } else if (name === 'Musketeer') {
      // Tricorn hat
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(0, -12);
      ctx.lineTo(6, -8);
      ctx.lineTo(4, -7);
      ctx.lineTo(-4, -7);
      ctx.closePath();
      ctx.fill();
      
      // Head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Musket
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      
      ctx.fillStyle = '#444';
      ctx.fillRect(9, -1, 2, 2);
    } else if (name === 'Buccaneer') {
      // Bandana
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -10, 8, 3);
      
      // Head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -5, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Beard
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-3, -2, 6, 4);
      
      // Dual sabers
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -1);
      ctx.lineTo(-6, 7);
      ctx.moveTo(6, -1);
      ctx.lineTo(6, 7);
      ctx.stroke();
    } else if (name === 'Cannon') {
      // Cannon barrel
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, -3, 10, 6);
      
      // Cannon muzzle
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(9, -4, 2, 8);
      
      // Carriage
      ctx.fillStyle = '#654321';
      ctx.fillRect(-4, 2, 8, 3);
      
      // Wheels
      ctx.fillStyle = '#444';
      ctx.beginPath();
      ctx.arc(-2, 6, 2, 0, Math.PI * 2);
      ctx.arc(4, 6, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Ship') {
      // Hull
      ctx.fillStyle = '#654321';
      ctx.fillRect(-8, 0, 16, 6);
      
      // Deck
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-8, -1, 16, 2);
      
      // Mast
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -10);
      ctx.stroke();
      
      // Sail
      ctx.fillStyle = '#f5f5dc';
      ctx.fillRect(-5, -9, 5, 7);
      
      // Skull emblem
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-2.5, -5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Cannons
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-8, 2, 3, 1);
      ctx.fillRect(5, 2, 3, 1);
    }
    // Wild West units
    else if (name === 'Cowboy') {
      // Cowboy hat
      ctx.fillStyle = '#8b7355';
      ctx.beginPath();
      ctx.ellipse(0, -8, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.ellipse(0, -10, 3, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Bandana
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-2.5, -3, 5, 1.5);
      
      // Body
      ctx.fillStyle = '#654321';
      ctx.fillRect(-3, -1, 6, 6);
      
      // Lasso
      ctx.strokeStyle = '#d4a574';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(5, 0, 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (name === 'Gunslinger') {
      // Hat
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-5, -8, 10, 1.5);
      ctx.fillRect(-3, -10, 6, 2);
      
      // Head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Body
      ctx.fillStyle = '#654321';
      ctx.fillRect(-3.5, -1, 7, 6);
      
      // Dual revolvers
      ctx.fillStyle = '#444';
      ctx.fillRect(-6, 1, 2, 1.5);
      ctx.fillRect(4, 1, 2, 1.5);
    } else if (name === 'Sheriff') {
      // Sheriff hat
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.ellipse(0, -8, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#8b7355';
      ctx.beginPath();
      ctx.ellipse(0, -10, 3, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Head
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Body
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-3.5, -1, 7, 6);
      
      // Sheriff star
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const x = Math.cos(angle) * 2;
        const y = 1 + Math.sin(angle) * 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Outlaw') {
      // Bandana mask
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-3, -6, 6, 3);
      
      // Hat
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(-4, -8, 8, 1.5);
      ctx.fillRect(-2.5, -10, 5, 2);
      
      // Body
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-3.5, -2, 7, 6);
      
      // Shotgun
      ctx.fillStyle = '#333';
      ctx.fillRect(4, 0, 5, 1.5);
      
      ctx.fillStyle = '#654321';
      ctx.fillRect(4, -0.5, 2, 2.5);
    } else if (name === 'Train') {
      // Smoke stack
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-6, -6, 2, 4);
      
      // Smoke
      ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
      ctx.beginPath();
      ctx.arc(-5, -8, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Boiler
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-6, -2, 12, 5);
      
      // Cowcatcher
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(6, 2);
      ctx.lineTo(8, 4);
      ctx.lineTo(6, 4);
      ctx.closePath();
      ctx.fill();
      
      // Wheels
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.arc(-3, 4, 2, 0, Math.PI * 2);
      ctx.arc(3, 4, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Raider') {
      // Viking helmet with horns
      ctx.fillStyle = '#888';
      ctx.fillRect(-4, -8, 8, 5);
      
      // Horns
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.moveTo(-4, -7);
      ctx.lineTo(-6, -10);
      ctx.lineTo(-3, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.lineTo(6, -10);
      ctx.lineTo(3, -8);
      ctx.closePath();
      ctx.fill();
      
      // Axe
      ctx.fillStyle = '#aaa';
      ctx.fillRect(5, -2, 4, 3);
      ctx.fillStyle = '#654321';
      ctx.fillRect(4, -1, 3, 5);
    } else if (name === 'Berserker') {
      // Bare head with war paint
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // War paint
      ctx.strokeStyle = '#8b0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, -9);
      ctx.lineTo(-1, -7);
      ctx.moveTo(3, -9);
      ctx.lineTo(1, -7);
      ctx.stroke();
      
      // Dual axes
      ctx.fillStyle = '#aaa';
      ctx.fillRect(-8, 0, 3, 2);
      ctx.fillRect(5, 0, 3, 2);
    } else if (name === 'Shieldmaiden') {
      // Helmet
      ctx.fillStyle = '#888';
      ctx.fillRect(-4, -9, 8, 5);
      
      // Nose guard
      ctx.fillRect(-0.5, -7, 1, 3);
      
      // Shield
      ctx.fillStyle = '#8b4513';
      ctx.beginPath();
      ctx.arc(-5, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-5, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Sword
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.lineTo(4, 4);
      ctx.stroke();
    } else if (name === 'Longship') {
      // Dragon head prow
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-8, 0, 16, 4);
      
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(10, -2);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fill();
      
      // Sail
      ctx.fillStyle = '#f5f5dc';
      ctx.fillRect(-3, -8, 6, 7);
      
      // Mast
      ctx.fillStyle = '#654321';
      ctx.fillRect(-0.5, -8, 1, 10);
    } else if (name === 'Jarl') {
      // Ornate helmet
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-5, -10, 10, 6);
      
      // Horns (gold)
      ctx.beginPath();
      ctx.moveTo(-5, -9);
      ctx.lineTo(-7, -12);
      ctx.lineTo(-4, -10);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(5, -9);
      ctx.lineTo(7, -12);
      ctx.lineTo(4, -10);
      ctx.closePath();
      ctx.fill();
      
      // Sword
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#4af';
      ctx.shadowBlur = 6;
      ctx.fillRect(5, -8, 2, 10);
      ctx.shadowBlur = 0;
    } else if (name === 'Hoplite') {
      // Spartan helmet with spear
      ctx.fillStyle = '#8b6914';
      ctx.fillRect(-5, -9, 10, 7);
      
      // Crest
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1, -11, 2, 2);
      
      // Eye slit
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -6, 8, 1.5);
      
      // Spear
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 10);
      ctx.stroke();
      
      // Spear head
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(4, -7);
      ctx.lineTo(8, -7);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Peltast') {
      // Light helmet
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.arc(0, -8, 3, Math.PI, 0);
      ctx.fill();
      
      // Javelin
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 8);
      ctx.stroke();
      
      // Javelin head
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(4, -7);
      ctx.lineTo(8, -7);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Spartan Warrior') {
      // Helmet with crest
      ctx.fillStyle = '#8b6914';
      ctx.fillRect(-5, -10, 10, 8);
      
      // Red crest
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1, -12, 2, 2);
      
      // Eye slit
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -6, 8, 1.5);
      
      // Spear
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 10);
      ctx.stroke();
      
      // Spear head
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(4, -7);
      ctx.lineTo(8, -7);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Phalanx') {
      // Multiple shields
      ctx.fillStyle = '#8b6914';
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1;
      
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(-4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Multiple spears
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3, -8);
      ctx.lineTo(-3, 8);
      ctx.moveTo(3, -8);
      ctx.lineTo(3, 8);
      ctx.stroke();
    } else if (name === 'Leonidas') {
      // Golden helmet
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-5, -10, 10, 8);
      
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1.5, -13, 3, 3);
      ctx.beginPath();
      ctx.moveTo(-3, -13);
      ctx.lineTo(-4, -16);
      ctx.lineTo(4, -16);
      ctx.lineTo(3, -13);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#ff0000';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 6;
      ctx.fillRect(-4, -6, 8, 1.5);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(7, -10);
      ctx.lineTo(7, 10);
      ctx.stroke();
    } else if (name === 'Combine Harvester') {
      // Combine harvester icon
      ctx.fillStyle = '#3a5a3a';
      ctx.fillRect(-8, -2, 16, 6);
      
      ctx.fillStyle = '#4a6a4a';
      ctx.fillRect(-5, -6, 10, 5);
      
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(5, -4, 8, 2);
      
      ctx.fillStyle = '#222';
      ctx.fillRect(-8, 3, 16, 2);
    } else if (name === 'Minotaur') {
      // Bull head with horns
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-4, -8, 8, 6);
      
      // Horns
      ctx.fillStyle = '#f5f5dc';
      ctx.beginPath();
      ctx.moveTo(-4, -7);
      ctx.quadraticCurveTo(-6, -9, -7, -11);
      ctx.lineTo(-5, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.quadraticCurveTo(6, -9, 7, -11);
      ctx.lineTo(5, -8);
      ctx.closePath();
      ctx.fill();
      
      // Snout
      ctx.fillStyle = '#a0826d';
      ctx.fillRect(-3, -4, 6, 3);
      
      // Battle axe
      ctx.fillStyle = '#666';
      ctx.fillRect(5, -3, 5, 3);
      ctx.fillStyle = '#654321';
      ctx.fillRect(5, -1, 3, 6);
    } else if (name === 'Centaur') {
      // Human torso
      ctx.fillStyle = '#d4a574';
      ctx.fillRect(-2, -8, 4, 4);
      
      // Bow
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4, -5, 5, -Math.PI/2, Math.PI/2);
      ctx.stroke();
      
      // Horse body
      ctx.fillStyle = '#8b7355';
      ctx.fillRect(-5, -2, 10, 5);
      
      // Legs
      ctx.strokeStyle = '#8b7355';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, 3);
      ctx.lineTo(-3, 8);
      ctx.moveTo(3, 3);
      ctx.lineTo(3, 8);
      ctx.stroke();
    } else if (name === 'Harpy') {
      // Bird body with human head
      ctx.fillStyle = '#8a2be2';
      ctx.fillRect(-2, -2, 4, 4);
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -6, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Wings
      ctx.fillStyle = '#9370db';
      ctx.beginPath();
      ctx.moveTo(-2, -1);
      ctx.lineTo(-7, -4);
      ctx.lineTo(-5, 1);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.lineTo(7, -4);
      ctx.lineTo(5, 1);
      ctx.closePath();
      ctx.fill();
      
      // Talons
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 6);
      ctx.stroke();
    } else if (name === 'Cyclops') {
      // Large head
      ctx.fillStyle = '#a0826d';
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Single eye
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#ff6600';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(0, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Boulder
      ctx.fillStyle = '#888';
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(7, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (name === 'Hydra') {
      // Central body
      ctx.fillStyle = '#228b22';
      ctx.fillRect(-6, 0, 12, 5);
      
      // Three heads
      // Center head
      ctx.strokeStyle = '#228b22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -5);
      ctx.stroke();
      
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(0, -7, 2.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Left head
      ctx.strokeStyle = '#228b22';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.quadraticCurveTo(-3, -2, -3, -4);
      ctx.stroke();
      
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(-3, -5, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Right head
      ctx.strokeStyle = '#228b22';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(3, -2, 3, -4);
      ctx.stroke();
      
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(3, -5, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Eyes (glowing)
      ctx.fillStyle = '#ff0000';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(-0.5, -7, 0.6, 0, Math.PI * 2);
      ctx.arc(0.5, -7, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
    return canvas;
  }

  buyUnit(unit) {
    if (this.sandboxMode) {
      // In sandbox mode, add to the current team
      if (this.currentTeam === 'blue') {
        this.playerArmy.push({...unit});
      } else {
        this.enemyArmy.push({...unit});
      }
      this.renderShop();
      this.renderArmy();
      this.renderEnemyArmy();
      this.updateStartButton();
    } else {
      // Normal mode
      if (this.gold >= unit.cost) {
        this.gold -= unit.cost;
        this.playerArmy.push({...unit});
        document.getElementById('gold-amount').textContent = this.gold;
        this.renderShop();
        this.renderArmy();
        this.updateStartButton();
      }
    }
  }

  renderArmy() {
    const armyList = document.getElementById('army-list');
    armyList.innerHTML = '';

    this.playerArmy.forEach(unit => {
      const unitDiv = document.createElement('div');
      unitDiv.className = 'army-unit';
      const iconCanvas = this.createUnitIcon(unit.name);
      iconCanvas.width = 20;
      iconCanvas.height = 20;
      iconCanvas.style.marginRight = '6px';
      
      // Redraw at smaller size
      const ctx = iconCanvas.getContext('2d');
      ctx.save();
      ctx.translate(10, 10);
      ctx.scale(0.6, 0.6);
      
      if (unit.name === 'Caveman') {
        ctx.fillStyle = '#654321';
        ctx.fillRect(-2, -8, 4, 12);
        ctx.beginPath();
        ctx.arc(0, -8, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Hunter') {
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(0, 10);
        ctx.stroke();
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(-3, -6);
        ctx.lineTo(3, -6);
        ctx.closePath();
        ctx.fill();
      } else if (unit.name === 'Sabertooth') {
        ctx.fillStyle = '#f4a460';
        ctx.beginPath();
        ctx.arc(0, -2, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d2691e';
        ctx.beginPath();
        ctx.moveTo(-5, -8);
        ctx.lineTo(-7, -5);
        ctx.lineTo(-3, -5);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(5, -8);
        ctx.lineTo(7, -5);
        ctx.lineTo(3, -5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-2, 1);
        ctx.lineTo(-3, 6);
        ctx.moveTo(2, 1);
        ctx.lineTo(3, 6);
        ctx.stroke();
      } else if (unit.name === 'Mammoth') {
        ctx.fillStyle = '#8b7355';
        ctx.fillRect(-8, -4, 16, 10);
        ctx.beginPath();
        ctx.arc(8, -2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f5f5dc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.quadraticCurveTo(13, 2, 12, 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.quadraticCurveTo(13, -2, 12, -6);
        ctx.stroke();
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(-4, -3, 8, 4);
      } else if (unit.name === 'T-Rex') {
        ctx.fillStyle = '#228b22';
        ctx.fillRect(2, -8, 8, 10);
        ctx.fillStyle = '#1e7a1e';
        ctx.fillRect(2, 2, 10, 5);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(3 + i * 2, 0, 1, 2);
          ctx.fillRect(3 + i * 2, 3, 1, 2);
        }
        ctx.fillStyle = '#ff0';
        ctx.beginPath();
        ctx.arc(5, -5, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Warrior') {
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-5, -10, 10, 4);
        ctx.fillRect(-1, -12, 2, 2);
        ctx.strokeStyle = '#aaa';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 6);
        ctx.stroke();
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.quadraticCurveTo(3, -9, 2, -11);
        ctx.stroke();
      } else if (unit.name === 'Crossbowman') {
        ctx.fillStyle = '#8b4513';
        ctx.beginPath();
        ctx.moveTo(-5, -6);
        ctx.lineTo(0, -12);
        ctx.lineTo(5, -6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(6, 0);
        ctx.stroke();
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(6, -5);
        ctx.lineTo(6, 5);
        ctx.stroke();
      } else if (unit.name === 'Monk') {
        ctx.fillStyle = '#d4a574';
        ctx.beginPath();
        ctx.arc(0, -4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#8b0000';
        ctx.beginPath();
        ctx.arc(0, -6, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(6, -10);
        ctx.lineTo(6, 10);
        ctx.stroke();
        ctx.fillStyle = '#d4af37';
        ctx.beginPath();
        ctx.arc(6, -10, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'War Elephant') {
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(0, -6, 8, 6);
        ctx.strokeStyle = '#f5f5dc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.quadraticCurveTo(9, 2, 8, 6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.quadraticCurveTo(9, -2, 8, -6);
        ctx.stroke();
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(-4, -3, 8, 4);
      } else if (unit.name === 'Dragon') {
        ctx.fillStyle = '#8b0000';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d4af37';
        ctx.beginPath();
        ctx.moveTo(-3, -6);
        ctx.lineTo(-5, -10);
        ctx.lineTo(-1, -7);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(3, -6);
        ctx.lineTo(5, -10);
        ctx.lineTo(1, -7);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, -1, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Cowboy') {
        // Cowboy hat
        ctx.fillStyle = '#8b7355';
        ctx.beginPath();
        ctx.ellipse(0, -8, 5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.ellipse(0, -10, 3, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Lasso
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(5, 0, 3, 0, Math.PI * 2);
        ctx.stroke();
      } else if (unit.name === 'Gunslinger') {
        // Hat
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(-5, -8, 10, 1.5);
        // Dual revolvers
        ctx.fillStyle = '#444';
        ctx.fillRect(-6, 1, 2, 1.5);
        ctx.fillRect(4, 1, 2, 1.5);
      } else if (unit.name === 'Sheriff') {
        // Hat
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.ellipse(0, -8, 5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Sheriff star
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
          const x = Math.cos(angle) * 2;
          const y = 1 + Math.sin(angle) * 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
      } else if (unit.name === 'Outlaw') {
        // Bandana mask
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(-3, -6, 6, 3);
        // Hat
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(-4, -8, 8, 1.5);
        ctx.fillRect(-2.5, -10, 5, 2);
        // Shotgun
        ctx.fillStyle = '#333';
        ctx.fillRect(4, 0, 5, 1.5);
      } else if (unit.name === 'Train') {
        // Smoke stack
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(-6, -6, 2, 4);
        // Boiler
        ctx.fillStyle = '#8b0000';
        ctx.fillRect(-6, -2, 12, 5);
        // Wheels
        ctx.fillStyle = '#2a2a2a';
        ctx.beginPath();
        ctx.arc(-3, 4, 2, 0, Math.PI * 2);
        ctx.arc(3, 4, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Raider') {
        // Viking helmet
        ctx.fillStyle = '#888';
        ctx.fillRect(-4, -8, 8, 5);
        // Horns
        ctx.fillStyle = '#d4a574';
        ctx.beginPath();
        ctx.moveTo(-4, -7);
        ctx.lineTo(-6, -10);
        ctx.lineTo(-3, -8);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(4, -7);
        ctx.lineTo(6, -10);
        ctx.lineTo(3, -8);
        ctx.closePath();
        ctx.fill();
      } else if (unit.name === 'Berserker') {
        // War paint
        ctx.strokeStyle = '#8b0000';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-3, -9);
        ctx.lineTo(-1, -7);
        ctx.stroke();
      } else if (unit.name === 'Shieldmaiden') {
        // Helmet
        ctx.fillStyle = '#888';
        ctx.fillRect(-4, -9, 8, 5);
        // Shield
        ctx.fillStyle = '#8b4513';
        ctx.beginPath();
        ctx.arc(-5, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Longship') {
        // Dragon prow
        ctx.fillStyle = '#8b0000';
        ctx.beginPath();
        ctx.moveTo(8, 0);
        ctx.lineTo(10, -2);
        ctx.lineTo(10, 2);
        ctx.closePath();
        ctx.fill();
        // Sail
        ctx.fillStyle = '#f5f5dc';
        ctx.fillRect(-3, -8, 6, 7);
      } else if (unit.name === 'Jarl') {
        // Gold helmet
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-5, -10, 10, 6);
        // Horns
        ctx.beginPath();
        ctx.moveTo(-5, -9);
        ctx.lineTo(-7, -12);
        ctx.lineTo(-4, -10);
        ctx.closePath();
        ctx.fill();
      } else if (unit.name === 'Hoplite') {
        // Spartan helmet
        ctx.fillStyle = '#8b6914';
        ctx.fillRect(-5, -9, 10, 7);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(-1, -11, 2, 2);
      } else if (unit.name === 'Peltast') {
        // Light helmet and javelin
        ctx.fillStyle = '#654321';
        ctx.beginPath();
        ctx.arc(0, -8, 3, Math.PI, 0);
        ctx.fill();
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(6, -10);
        ctx.lineTo(6, 8);
        ctx.stroke();
      } else if (unit.name === 'Spartan Warrior') {
        // Helmet with crest
        ctx.fillStyle = '#8b6914';
        ctx.fillRect(-5, -10, 10, 8);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(-1, -12, 2, 2);
      } else if (unit.name === 'Phalanx') {
        // Multiple shields
        ctx.fillStyle = '#8b6914';
        ctx.beginPath();
        ctx.arc(-4, 0, 3, 0, Math.PI * 2);
        ctx.arc(4, 0, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Leonidas') {
        // Golden helmet
        ctx.fillStyle = '#d4af37';
        ctx.fillRect(-5, -10, 10, 8);
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(-1.5, -13, 3, 3);
      } else if (unit.name === 'Minotaur') {
        // Bull head
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(-4, -8, 8, 6);
        
        // Horns
        ctx.fillStyle = '#f5f5dc';
        ctx.beginPath();
        ctx.moveTo(-4, -7);
        ctx.quadraticCurveTo(-6, -9, -7, -11);
        ctx.lineTo(-5, -8);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(4, -7);
        ctx.quadraticCurveTo(6, -9, 7, -11);
        ctx.lineTo(5, -8);
        ctx.closePath();
        ctx.fill();
        
        // Snout
        ctx.fillStyle = '#a0826d';
        ctx.fillRect(-3, -4, 6, 3);
        
        // Battle axe
        ctx.fillStyle = '#666';
        ctx.fillRect(5, -3, 5, 3);
      } else if (unit.name === 'Centaur') {
        // Human torso
        ctx.fillStyle = '#d4a574';
        ctx.fillRect(-2, -8, 4, 4);
        
        // Bow
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(-4, -5, 5, -Math.PI/2, Math.PI/2);
        ctx.stroke();
        
        // Horse body
        ctx.fillStyle = '#8b7355';
        ctx.fillRect(-5, -2, 10, 5);
      } else if (unit.name === 'Harpy') {
        // Bird body
        ctx.fillStyle = '#8a2be2';
        ctx.fillRect(-2, -2, 4, 4);
        
        ctx.fillStyle = '#d4a574';
        ctx.beginPath();
        ctx.arc(0, -6, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Wings
        ctx.fillStyle = '#9370db';
        ctx.beginPath();
        ctx.moveTo(-2, -1);
        ctx.lineTo(-7, -4);
        ctx.lineTo(-5, 1);
        ctx.closePath();
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(2, -1);
        ctx.lineTo(7, -4);
        ctx.lineTo(5, 1);
        ctx.closePath();
        ctx.fill();
      } else if (unit.name === 'Cyclops') {
        // Large head
        ctx.fillStyle = '#a0826d';
        ctx.beginPath();
        ctx.arc(0, -4, 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Single eye
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, -4, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(0, -4, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Boulder
        ctx.fillStyle = '#888';
        ctx.beginPath();
        ctx.arc(7, -3, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (unit.name === 'Hydra') {
        // Body
        ctx.fillStyle = '#228b22';
        ctx.fillRect(-6, 0, 12, 5);
        
        // Three heads
        ctx.strokeStyle = '#228b22';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -5);
        ctx.stroke();
        
        ctx.fillStyle = '#228b22';
        ctx.beginPath();
        ctx.arc(0, -7, 2.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#228b22';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-2, 0);
        ctx.quadraticCurveTo(-3, -2, -3, -4);
        ctx.stroke();
        
        ctx.fillStyle = '#228b22';
        ctx.beginPath();
        ctx.arc(-3, -5, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.quadraticCurveTo(3, -2, 3, -4);
        ctx.stroke();
        
        ctx.fillStyle = '#228b22';
        ctx.beginPath();
        ctx.arc(3, -5, 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Default icon for other units
        ctx.fillStyle = '#888';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.restore();
      
      unitDiv.appendChild(iconCanvas);
      unitDiv.appendChild(document.createTextNode(unit.name));
      armyList.appendChild(unitDiv);
    });
  }

  renderEnemyArmy() {
    const enemyArmyList = document.getElementById('enemy-army-list');
    enemyArmyList.innerHTML = '';

    this.enemyArmy.forEach(unit => {
      const unitDiv = document.createElement('div');
      unitDiv.className = 'army-unit';
      unitDiv.style.background = 'linear-gradient(135deg, #5a2a2a 0%, #3a1a1a 100%)';
      unitDiv.style.borderColor = '#7a3a3a';
      
      const iconCanvas = this.createUnitIcon(unit.name);
      iconCanvas.width = 20;
      iconCanvas.height = 20;
      iconCanvas.style.marginRight = '6px';
      
      // Redraw at smaller size (reusing same logic as renderArmy)
      const ctx = iconCanvas.getContext('2d');
      ctx.save();
      ctx.translate(10, 10);
      ctx.scale(0.6, 0.6);
      
      // Draw the icon (simplified - just draw a basic representation)
      this.drawSmallUnitIcon(ctx, unit.name);
      
      ctx.restore();
      
      unitDiv.appendChild(iconCanvas);
      unitDiv.appendChild(document.createTextNode(unit.name));
      enemyArmyList.appendChild(unitDiv);
    });
  }

  drawSmallUnitIcon(ctx, name) {
    // Simplified version - just call the same drawing code as in renderArmy
    
    // Prehistoric units
    if (name === 'Caveman') {
      ctx.fillStyle = '#654321';
      ctx.fillRect(-2, -8, 4, 12);
      ctx.beginPath();
      ctx.arc(0, -8, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Hunter') {
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.stroke();
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-3, -6);
      ctx.lineTo(3, -6);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Sabertooth') {
      ctx.fillStyle = '#f4a460';
      ctx.beginPath();
      ctx.arc(0, -2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d2691e';
      ctx.beginPath();
      ctx.moveTo(-5, -8);
      ctx.lineTo(-7, -5);
      ctx.lineTo(-3, -5);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(5, -8);
      ctx.lineTo(7, -5);
      ctx.lineTo(3, -5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-2, 1);
      ctx.lineTo(-3, 6);
      ctx.moveTo(2, 1);
      ctx.lineTo(3, 6);
      ctx.stroke();
    } else if (name === 'Mammoth') {
      ctx.fillStyle = '#8b7355';
      ctx.fillRect(-8, -4, 16, 10);
      ctx.beginPath();
      ctx.arc(8, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f5f5dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(13, 2, 12, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.quadraticCurveTo(13, -2, 12, -6);
      ctx.stroke();
    } else if (name === 'T-Rex') {
      ctx.fillStyle = '#228b22';
      ctx.fillRect(2, -8, 8, 10);
      ctx.fillStyle = '#1e7a1e';
      ctx.fillRect(2, 2, 10, 5);
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(3 + i * 2, 0, 1, 2);
        ctx.fillRect(3 + i * 2, 3, 1, 2);
      }
      ctx.fillStyle = '#ff0';
      ctx.beginPath();
      ctx.arc(5, -5, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    // Medieval units
    else if (name === 'Knight') {
      ctx.fillStyle = '#888';
      ctx.fillRect(-6, -8, 12, 10);
      ctx.fillStyle = '#666';
      ctx.fillRect(-5, -2, 10, 4);
      
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -5, 8, 2);
    } else if (name === 'Archer') {
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, 0, 8, -Math.PI/2, Math.PI/2);
      ctx.stroke();
      
      ctx.strokeStyle = '#ddd';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2, -8);
      ctx.lineTo(-2, 8);
      ctx.stroke();
      
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();
      
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(6, -2);
      ctx.lineTo(6, 2);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Swordsman') {
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 6);
      ctx.stroke();
      
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-5, 6);
      ctx.lineTo(5, 6);
      ctx.stroke();
      
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.arc(0, 9, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Pikeman') {
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 10);
      ctx.stroke();
      
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(-2, -8);
      ctx.lineTo(2, -8);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Catapult') {
      ctx.fillStyle = '#654321';
      ctx.fillRect(-8, 4, 16, 4);
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(-4, -4);
      ctx.moveTo(6, 4);
      ctx.lineTo(4, -4);
      ctx.stroke();
      
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-6, -8);
      ctx.stroke();
      
      ctx.fillStyle = '#555';
      ctx.beginPath();
      ctx.arc(-6, -8, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    // Dynasty units
    else if (name === 'Warrior') {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-5, -10, 10, 4);
      ctx.fillRect(-1, -12, 2, 2);
      
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 6);
      ctx.stroke();
      
      ctx.strokeStyle = '#ccc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.quadraticCurveTo(3, -9, 2, -11);
      ctx.stroke();
    } else if (name === 'Crossbowman') {
      ctx.fillStyle = '#8b4513';
      ctx.beginPath();
      ctx.moveTo(-5, -6);
      ctx.lineTo(0, -12);
      ctx.lineTo(5, -6);
      ctx.closePath();
      ctx.fill();
      
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-4, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -5);
      ctx.lineTo(6, 5);
      ctx.stroke();
    } else if (name === 'Monk') {
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.arc(0, -6, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 10);
      ctx.stroke();
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.arc(6, -10, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'War Elephant') {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(0, -6, 8, 6);
      
      ctx.strokeStyle = '#f5f5dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(9, 2, 8, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.quadraticCurveTo(9, -2, 8, -6);
      ctx.stroke();
      
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-4, -3, 8, 4);
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1;
      ctx.strokeRect(-4, -3, 8, 4);
    } else if (name === 'Dragon') {
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.moveTo(-3, -6);
      ctx.lineTo(-5, -10);
      ctx.lineTo(-1, -7);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(3, -6);
      ctx.lineTo(5, -10);
      ctx.lineTo(1, -7);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(0, -1, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#a00000';
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.lineTo(-10, -4);
      ctx.lineTo(-8, 3);
      ctx.closePath();
      ctx.fill();
    }

    // Modern units
    else if (name === 'Infantry') {
      ctx.fillStyle = '#4a9eff';
      ctx.fillRect(-5, -8, 10, 6);
      
      ctx.fillStyle = '#333';
      ctx.fillRect(-4, -5, 8, 2);
      
      ctx.strokeStyle = '#555';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(5, -2);
      ctx.lineTo(10, -2);
      ctx.stroke();
      
      ctx.fillStyle = '#333';
      ctx.fillRect(9, -3, 2, 2);
    } else if (name === 'Sniper') {
      ctx.fillStyle = '#5a6b3a';
      ctx.beginPath();
      ctx.arc(0, -6, 5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#4af';
      ctx.beginPath();
      ctx.arc(2, -6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(12, 0);
      ctx.stroke();
      
      ctx.fillStyle = '#555';
      ctx.fillRect(6, -2, 3, 4);
    } else if (name === 'Commando') {
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-5, -9, 10, 7);
      
      ctx.fillStyle = '#0f0';
      ctx.beginPath();
      ctx.arc(-2, -6, 2, 0, Math.PI * 2);
      ctx.arc(2, -6, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#444';
      ctx.fillRect(4, -2, 6, 3);
      ctx.fillRect(9, -1, 2, 1);
    } else if (name === 'Tank') {
      ctx.fillStyle = '#3a5a3a';
      ctx.fillRect(-8, -2, 16, 6);
      
      ctx.fillStyle = '#4a6a4a';
      ctx.fillRect(-5, -6, 10, 5);
      
      ctx.fillStyle = '#2a4a2a';
      ctx.fillRect(5, -4, 8, 2);
      
      ctx.fillStyle = '#222';
      ctx.fillRect(-8, 3, 16, 2);
    } else if (name === 'Helicopter') {
      ctx.fillStyle = '#4a9eff';
      ctx.fillRect(-5, -2, 10, 5);
      
      ctx.fillStyle = '#8cf';
      ctx.fillRect(-4, -1, 8, 3);
      
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.lineTo(10, -8);
      ctx.moveTo(0, -13);
      ctx.lineTo(0, -3);
      ctx.stroke();
      
      ctx.fillStyle = '#3a8eef';
      ctx.fillRect(-5, 2, 2, 6);
      
      ctx.strokeStyle = '#666';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-7, 8);
      ctx.lineTo(-3, 8);
      ctx.stroke();
    }
    // Pirate units
    else if (name === 'Pirate') {
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-4, -10, 8, 3);
      
      ctx.fillRect(4, -9, 2, 2);
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -5, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#000';
      ctx.fillRect(1, -6, 3, 2);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, -5, 4, -0.5, 0.5);
      ctx.stroke();
      
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -2);
      ctx.lineTo(6, 6);
      ctx.stroke();
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(5, 6);
      ctx.lineTo(7, 6);
      ctx.stroke();
    } else if (name === 'Musketeer') {
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(0, -12);
      ctx.lineTo(6, -8);
      ctx.lineTo(4, -7);
      ctx.lineTo(-4, -7);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      
      ctx.fillStyle = '#444';
      ctx.fillRect(9, -1, 2, 2);
    } else if (name === 'Buccaneer') {
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -10, 8, 3);
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -5, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-3, -2, 6, 4);
      
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -1);
      ctx.lineTo(-6, 7);
      ctx.moveTo(6, -1);
      ctx.lineTo(6, 7);
      ctx.stroke();
    } else if (name === 'Cannon') {
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, -3, 10, 6);
      
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(9, -4, 2, 8);
      
      ctx.fillStyle = '#654321';
      ctx.fillRect(-4, 2, 8, 3);
      
      ctx.fillStyle = '#444';
      ctx.beginPath();
      ctx.arc(-2, 6, 2, 0, Math.PI * 2);
      ctx.arc(4, 6, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Ship') {
      ctx.fillStyle = '#654321';
      ctx.fillRect(-8, 0, 16, 6);
      
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-8, -1, 16, 2);
      
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, -10);
      ctx.stroke();
      
      ctx.fillStyle = '#f5f5dc';
      ctx.fillRect(-5, -9, 5, 7);
      
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(-2.5, -5, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-8, 2, 3, 1);
      ctx.fillRect(5, 2, 3, 1);
    }
    // Wild West units
    else if (name === 'Cowboy') {
      ctx.fillStyle = '#8b7355';
      ctx.beginPath();
      ctx.ellipse(0, -8, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.ellipse(0, -10, 3, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-2.5, -3, 5, 1.5);
      
      ctx.fillStyle = '#654321';
      ctx.fillRect(-3, -1, 6, 6);
      
      ctx.strokeStyle = '#d4a574';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(5, 0, 3, 0, Math.PI * 2);
      ctx.stroke();
    } else if (name === 'Gunslinger') {
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-5, -8, 10, 1.5);
      ctx.fillRect(-3, -10, 6, 2);
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 2.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#654321';
      ctx.fillRect(-3.5, -1, 7, 6);
      
      ctx.fillStyle = '#444';
      ctx.fillRect(-6, 1, 2, 1.5);
      ctx.fillRect(4, 1, 2, 1.5);
    } else if (name === 'Sheriff') {
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.ellipse(0, -8, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#8b7355';
      ctx.beginPath();
      ctx.ellipse(0, -10, 3, 1.5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-3.5, -1, 7, 6);
      
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const x = Math.cos(angle) * 2;
        const y = 1 + Math.sin(angle) * 2;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Outlaw') {
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-3, -6, 6, 3);
      
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(-4, -8, 8, 1.5);
      ctx.fillRect(-2.5, -10, 5, 2);
      
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-3.5, -2, 7, 6);
      
      ctx.fillStyle = '#333';
      ctx.fillRect(4, 0, 5, 1.5);
      
      ctx.fillStyle = '#654321';
      ctx.fillRect(4, -0.5, 2, 2.5);
    } else if (name === 'Train') {
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(-6, -6, 2, 4);
      
      ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
      ctx.beginPath();
      ctx.arc(-5, -8, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-6, -2, 12, 5);
      
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(6, 2);
      ctx.lineTo(8, 4);
      ctx.lineTo(6, 4);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.arc(-3, 4, 2, 0, Math.PI * 2);
      ctx.arc(3, 4, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Raider') {
      ctx.fillStyle = '#888';
      ctx.fillRect(-4, -8, 8, 5);
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.moveTo(-4, -7);
      ctx.lineTo(-6, -10);
      ctx.lineTo(-3, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.lineTo(6, -10);
      ctx.lineTo(3, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#aaa';
      ctx.fillRect(5, -2, 4, 3);
      ctx.fillStyle = '#654321';
      ctx.fillRect(4, -1, 3, 5);
    } else if (name === 'Berserker') {
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -8, 4, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#8b0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-3, -9);
      ctx.lineTo(-1, -7);
      ctx.moveTo(3, -9);
      ctx.lineTo(1, -7);
      ctx.stroke();
      
      ctx.fillStyle = '#aaa';
      ctx.fillRect(-8, 0, 3, 2);
      ctx.fillRect(5, 0, 3, 2);
    } else if (name === 'Shieldmaiden') {
      ctx.fillStyle = '#888';
      ctx.fillRect(-4, -9, 8, 5);
      
      ctx.fillRect(-0.5, -7, 1, 3);
      
      ctx.fillStyle = '#8b4513';
      ctx.beginPath();
      ctx.arc(-5, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-5, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#aaa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(4, -8);
      ctx.lineTo(4, 4);
      ctx.stroke();
    } else if (name === 'Longship') {
      ctx.fillStyle = '#654321';
      ctx.fillRect(-8, 0, 16, 4);
      
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(10, -2);
      ctx.lineTo(10, 2);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#f5f5dc';
      ctx.fillRect(-3, -8, 6, 7);
      
      ctx.fillStyle = '#654321';
      ctx.fillRect(-0.5, -8, 1, 10);
    } else if (name === 'Jarl') {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-5, -10, 10, 6);
      
      ctx.beginPath();
      ctx.moveTo(-5, -9);
      ctx.lineTo(-7, -12);
      ctx.lineTo(-4, -10);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(5, -9);
      ctx.lineTo(7, -12);
      ctx.lineTo(4, -10);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#fff';
      ctx.shadowColor = '#4af';
      ctx.shadowBlur = 6;
      ctx.fillRect(5, -8, 2, 10);
      ctx.shadowBlur = 0;
    } else if (name === 'Hoplite') {
      ctx.fillStyle = '#8b6914';
      ctx.fillRect(-5, -9, 10, 7);
      
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1, -11, 2, 2);
      
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -6, 8, 1.5);
    } else if (name === 'Peltast') {
      ctx.fillStyle = '#654321';
      ctx.beginPath();
      ctx.arc(0, -8, 3, Math.PI, 0);
      ctx.fill();
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 8);
      ctx.stroke();
    } else if (name === 'Spartan Warrior') {
      ctx.fillStyle = '#8b6914';
      ctx.fillRect(-5, -10, 10, 8);
      
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1, -12, 2, 2);
      
      ctx.fillStyle = '#000';
      ctx.fillRect(-4, -6, 8, 1.5);
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(6, 10);
      ctx.stroke();
      
      ctx.fillStyle = '#666';
      ctx.beginPath();
      ctx.moveTo(6, -10);
      ctx.lineTo(4, -7);
      ctx.lineTo(8, -7);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Phalanx') {
      ctx.fillStyle = '#8b6914';
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1;
      
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(-4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3, -8);
      ctx.lineTo(-3, 8);
      ctx.moveTo(3, -8);
      ctx.lineTo(3, 8);
      ctx.stroke();
    } else if (name === 'Leonidas') {
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(-5, -10, 10, 8);
      
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1.5, -13, 3, 3);
      ctx.beginPath();
      ctx.moveTo(-3, -13);
      ctx.lineTo(-4, -16);
      ctx.lineTo(4, -16);
      ctx.lineTo(3, -13);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#ff0000';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 6;
      ctx.fillRect(-4, -6, 8, 1.5);
      ctx.shadowBlur = 0;
      
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(7, -10);
      ctx.lineTo(7, 10);
      ctx.stroke();
    } else if (name === 'Minotaur') {
      // Bull head
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-4, -8, 8, 6);
      
      // Horns
      ctx.fillStyle = '#f5f5dc';
      ctx.beginPath();
      ctx.moveTo(-4, -7);
      ctx.quadraticCurveTo(-6, -9, -7, -11);
      ctx.lineTo(-5, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(4, -7);
      ctx.quadraticCurveTo(6, -9, 7, -11);
      ctx.lineTo(5, -8);
      ctx.closePath();
      ctx.fill();
      
      // Snout
      ctx.fillStyle = '#a0826d';
      ctx.fillRect(-3, -4, 6, 3);
      
      // Battle axe
      ctx.fillStyle = '#666';
      ctx.fillRect(5, -3, 5, 3);
    } else if (name === 'Centaur') {
      // Human torso
      ctx.fillStyle = '#d4a574';
      ctx.fillRect(-2, -8, 4, 4);
      
      // Bow
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-4, -5, 5, -Math.PI/2, Math.PI/2);
      ctx.stroke();
      
      // Horse body
      ctx.fillStyle = '#8b7355';
      ctx.fillRect(-5, -2, 10, 5);
    } else if (name === 'Harpy') {
      // Bird body
      ctx.fillStyle = '#8a2be2';
      ctx.fillRect(-2, -2, 4, 4);
      
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(0, -6, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Wings
      ctx.fillStyle = '#9370db';
      ctx.beginPath();
      ctx.moveTo(-2, -1);
      ctx.lineTo(-7, -4);
      ctx.lineTo(-5, 1);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(2, -1);
      ctx.lineTo(7, -4);
      ctx.lineTo(5, 1);
      ctx.closePath();
      ctx.fill();
    } else if (name === 'Cyclops') {
      // Large head
      ctx.fillStyle = '#a0826d';
      ctx.beginPath();
      ctx.arc(0, -4, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Single eye
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#ff6600';
      ctx.beginPath();
      ctx.arc(0, -4, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Boulder
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.arc(7, -3, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (name === 'Hydra') {
      // Body
      ctx.fillStyle = '#228b22';
      ctx.fillRect(-6, 0, 12, 5);
      
      // Three heads
      ctx.strokeStyle = '#228b22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -5);
      ctx.stroke();
      
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(0, -7, 2.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#228b22';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.quadraticCurveTo(-3, -2, -3, -4);
      ctx.stroke();
      
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(-3, -5, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(3, -2, 3, -4);
      ctx.stroke();
      
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(3, -5, 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Default icon for other units
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  updateStartButton() {
    const btn = document.getElementById('start-battle');
    if (this.sandboxMode) {
      btn.disabled = this.playerArmy.length === 0 && this.enemyArmy.length === 0;
    } else {
      btn.disabled = this.playerArmy.length === 0;
    }
  }

  generateEnemyArmy() {
    if (this.sandboxMode) {
      // Don't generate enemy army in sandbox mode
      return;
    }
    
    const enemyGold = Math.floor(Math.random() * 101) + 100;
    let spent = 0;

    // Enemy can select from all factions
    const allUnits = [];
    Object.values(factions).forEach(faction => {
      allUnits.push(...faction.units);
    });

    while (spent < enemyGold) {
      const affordable = allUnits.filter(u => u.cost <= enemyGold - spent);
      if (affordable.length === 0) break;

      const unit = affordable[Math.floor(Math.random() * affordable.length)];
      this.enemyArmy.push({...unit});
      spent += unit.cost;
    }
  }

  startPlacement() {
    document.getElementById('setup-phase').style.display = 'none';
    document.getElementById('placement-phase').style.display = 'flex';

    this.placementCanvas = document.getElementById('placement-canvas');
    this.placementCtx = this.placementCanvas.getContext('2d');
    this.placementCanvas.width = this.placementCanvas.offsetWidth;
    this.placementCanvas.height = this.placementCanvas.offsetHeight;

    this.placementMode = true;
    this.placementIndex = 0;
    this.placedUnits = [];

    if (!this.sandboxMode) {
      // Place enemy units on the right half in random formation
      this.enemyArmy.forEach((unitDef, i) => {
        const rightHalfStart = this.placementCanvas.width / 2;
        const rightHalfWidth = this.placementCanvas.width / 2;
        
        this.enemyArmy[i].x = rightHalfStart + 50 + Math.random() * (rightHalfWidth - 100);
        this.enemyArmy[i].y = 50 + Math.random() * (this.placementCanvas.height - 100);
      });
    }

    this.updatePlacementInstructions();
    this.drawPlacementCanvas();

    this.placementCanvas.addEventListener('click', (e) => this.handlePlacementClick(e));
  }

  handlePlacementClick(e) {
    if (!this.placementMode) return;
    
    const allUnits = this.sandboxMode 
      ? [...this.playerArmy.map(u => ({...u, team: 'blue'})), ...this.enemyArmy.map(u => ({...u, team: 'red'}))]
      : this.playerArmy;
    
    if (this.placementIndex >= allUnits.length) return;

    const rect = this.placementCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // In sandbox mode, allow placement anywhere. Otherwise, only left half for blue
    if (!this.sandboxMode && x > this.placementCanvas.width / 2) {
      return;
    }

    // Place the unit
    const currentUnit = allUnits[this.placementIndex];
    currentUnit.x = x;
    currentUnit.y = y;
    this.placedUnits.push(currentUnit);

    this.placementIndex++;
    this.updatePlacementInstructions();
    this.drawPlacementCanvas();

    if (this.placementIndex >= allUnits.length) {
      // All units placed
      this.placementMode = false;
      
      // Update the actual armies with placed positions
      if (this.sandboxMode) {
        let blueCount = 0;
        let redCount = 0;
        this.placedUnits.forEach(unit => {
          if (unit.team === 'blue') {
            this.playerArmy[blueCount].x = unit.x;
            this.playerArmy[blueCount].y = unit.y;
            blueCount++;
          } else {
            this.enemyArmy[redCount].x = unit.x;
            this.enemyArmy[redCount].y = unit.y;
            redCount++;
          }
        });
      }
      
      document.getElementById('start-actual-battle').style.display = 'block';
    }
  }

  updatePlacementInstructions() {
    const allUnits = this.sandboxMode 
      ? [...this.playerArmy.map(u => ({...u, team: 'blue'})), ...this.enemyArmy.map(u => ({...u, team: 'red'}))]
      : this.playerArmy;
      
    if (this.placementIndex < allUnits.length) {
      const currentUnit = allUnits[this.placementIndex];
      const teamText = this.sandboxMode ? ` (${currentUnit.team === 'blue' ? 'Blue' : 'Red'} Team)` : '';
      document.getElementById('current-unit-name').textContent = currentUnit.name + teamText;
      document.getElementById('units-remaining').textContent = 
        `Units remaining: ${allUnits.length - this.placementIndex}`;
    } else {
      document.getElementById('current-unit-name').textContent = 'All units placed!';
      document.getElementById('units-remaining').textContent = '';
    }
  }

  drawPlacementCanvas() {
    const ctx = this.placementCtx;
    const canvas = this.placementCanvas;

    // Draw background
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw dividing line only in normal mode
    if (!this.sandboxMode) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(canvas.width / 2, 0);
      ctx.lineTo(canvas.width / 2, canvas.height);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Draw placed units
    this.placedUnits.forEach(unit => {
      const unitColor = (this.sandboxMode && unit.team === 'red') ? '#ff4a4a' : '#4a9eff';
      ctx.fillStyle = unitColor;
      ctx.beginPath();
      ctx.arc(unit.x, unit.y, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff';
      ctx.font = '10px Noto Sans';
      ctx.textAlign = 'center';
      ctx.fillText(unit.name, unit.x, unit.y + 20);
    });

    // Draw enemy units (only in normal mode)
    if (!this.sandboxMode) {
      this.enemyArmy.forEach(unit => {
        ctx.fillStyle = '#ff4a4a';
        ctx.beginPath();
        ctx.arc(unit.x, unit.y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.font = '10px Noto Sans';
        ctx.textAlign = 'center';
        ctx.fillText(unit.name, unit.x, unit.y + 20);
      });
    }

    // Show placement preview only in normal mode
    if (!this.sandboxMode && this.placementMode) {
      const allUnits = this.playerArmy;
      if (this.placementIndex < allUnits.length) {
        ctx.fillStyle = 'rgba(74, 158, 255, 0.5)';
        ctx.strokeStyle = '#4a9eff';
        ctx.lineWidth = 2;
        ctx.fillRect(0, 0, canvas.width / 2, canvas.height);
        ctx.strokeRect(0, 0, canvas.width / 2, canvas.height);
      }
    }
  }

  startBattle() {
    document.getElementById('placement-phase').style.display = 'none';
    document.getElementById('battle-phase').style.display = 'flex';

    const canvas = document.getElementById('battle-canvas');
    this.battleEngine = new BattleEngine(canvas, this.playerArmy, this.enemyArmy);

    // Add fullscreen button handler
    document.getElementById('fullscreen-btn').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log('Fullscreen request failed:', err);
        });
      } else {
        document.exitFullscreen();
      }
    });

    this.gameLoop();
  }

  gameLoop(timestamp = 0) {
    if (!this.lastTime) this.lastTime = timestamp;
    const deltaTime = timestamp - this.lastTime;
    this.lastTime = timestamp;

    this.battleEngine.update(deltaTime);
    this.battleEngine.draw();

    const counts = this.battleEngine.getUnitCounts();
    document.getElementById('blue-count').textContent = counts.blue;
    document.getElementById('red-count').textContent = counts.red;

    if (this.battleEngine.gameOver) {
      const result = document.getElementById('battle-result');
      result.textContent = this.battleEngine.winner === 'blue' ? 'VICTORY!' : 'DEFEAT!';
      result.style.color = this.battleEngine.winner === 'blue' ? '#4a9eff' : '#ff4a4a';
      result.classList.add('show');

      // Unlock next level if campaign victory
      if (this.campaignMode && this.battleEngine.winner === 'blue') {
        const nextLevel = this.currentCampaignLevel + 1;
        if (nextLevel < campaignLevels[this.currentCampaignFaction].length) {
          this.unlockLevel(this.currentCampaignFaction, nextLevel);
        }
      }

      setTimeout(() => {
        location.reload();
      }, 3000);
    } else {
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  startGame() {
    this.campaignMode = false;
    this.startGameCommon();
  }

  startSandbox() {
    this.gold = 999999; // Infinite money
    this.playerArmy = [];
    this.enemyArmy = [];
    
    document.getElementById('menu-phase').style.display = 'none';
    document.getElementById('setup-phase').style.display = 'flex';

    document.getElementById('gold-amount').textContent = '∞';

    // Draw faction icon
    this.drawFactionIcon();

    // Fullscreen button for setup screen
    document.getElementById('fullscreen-btn-setup').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log('Fullscreen request failed:', err);
        });
      } else {
        document.exitFullscreen();
      }
    });

    // Faction selection
    document.querySelectorAll('.faction-btn').forEach(btn => {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', () => {
        document.querySelectorAll('.faction-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedFaction = btn.dataset.faction;
        this.renderShop();
        this.renderArmy();
        this.updateStartButton();
        this.drawFactionIcon();
        document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
      });
    });

    // Arrow buttons
    document.getElementById('prev-faction-btn').addEventListener('click', () => {
      const factionKeys = Object.keys(factions);
      const currentIndex = factionKeys.indexOf(this.selectedFaction);
      const newIndex = (currentIndex - 1 + factionKeys.length) % factionKeys.length;
      this.selectedFaction = factionKeys[newIndex];
      this.updateFactionUI();
    });

    document.getElementById('next-faction-btn').addEventListener('click', () => {
      const factionKeys = Object.keys(factions);
      const currentIndex = factionKeys.indexOf(this.selectedFaction);
      const newIndex = (currentIndex + 1) % factionKeys.length;
      this.selectedFaction = factionKeys[newIndex];
      this.updateFactionUI();
    });

    // Start battle button (now starts placement)
    document.getElementById('start-battle').addEventListener('click', () => {
      this.startPlacement();
    });

    // Start actual battle button
    document.getElementById('start-actual-battle').addEventListener('click', () => {
      this.startBattle();
    });

    this.renderShop();
    this.renderArmy();
    this.updateStartButton();
    document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
  }

  startGameCommon() {
    document.getElementById('menu-phase').style.display = 'none';
    document.getElementById('setup-phase').style.display = 'flex';

    document.getElementById('gold-amount').textContent = this.gold;

    // Draw faction icon
    this.drawFactionIcon();

    // Fullscreen button for setup screen
    document.getElementById('fullscreen-btn-setup').addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
          console.log('Fullscreen request failed:', err);
        });
      } else {
        document.exitFullscreen();
      }
    });

    // Faction selection
    document.querySelectorAll('.faction-btn').forEach(btn => {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.style.cursor = 'pointer';
      btn.addEventListener('click', () => {
        document.querySelectorAll('.faction-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.selectedFaction = btn.dataset.faction;
        this.renderShop();
        this.renderArmy();
        this.updateStartButton();
        this.drawFactionIcon();
        document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
      });
    });

    // Swipe detection for faction selection
    let touchStartX = 0;
    let touchEndX = 0;
    const factionKeys = Object.keys(factions);
    const setupPhase = document.getElementById('setup-phase');

    setupPhase.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    setupPhase.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const swipeDistance = touchStartX - touchEndX;
      const minSwipeDistance = 50;

      if (Math.abs(swipeDistance) > minSwipeDistance) {
        const currentIndex = factionKeys.indexOf(this.selectedFaction);
        let newIndex;

        if (swipeDistance > 0) {
          // Swipe left - next faction
          newIndex = (currentIndex + 1) % factionKeys.length;
        } else {
          // Swipe right - previous faction
          newIndex = (currentIndex - 1 + factionKeys.length) % factionKeys.length;
        }

        this.selectedFaction = factionKeys[newIndex];
        
        // Update UI
        document.querySelectorAll('.faction-btn').forEach(b => b.classList.remove('active'));
        const targetBtn = document.querySelector(`[data-faction="${this.selectedFaction}"]`);
        if (targetBtn) {
          targetBtn.classList.add('active');
          // Scroll button into view
          targetBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
        
        this.renderShop();
        this.renderArmy();
        this.updateStartButton();
        this.drawFactionIcon();
        document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
      }
    }, { passive: true });

    // Start battle button (now starts placement)
    document.getElementById('start-battle').addEventListener('click', () => {
      this.startPlacement();
    });

    // Start actual battle button
    document.getElementById('start-actual-battle').addEventListener('click', () => {
      this.startBattle();
    });

    // Faction arrow buttons
    document.getElementById('prev-faction-btn').addEventListener('click', () => {
      if (this.campaignMode) return;
      
      const factionKeys = Object.keys(factions);
      const currentIndex = factionKeys.indexOf(this.selectedFaction);
      const newIndex = (currentIndex - 1 + factionKeys.length) % factionKeys.length;
      
      this.selectedFaction = factionKeys[newIndex];
      this.updateFactionUI();
    });

    document.getElementById('next-faction-btn').addEventListener('click', () => {
      if (this.campaignMode) return;
      
      const factionKeys = Object.keys(factions);
      const currentIndex = factionKeys.indexOf(this.selectedFaction);
      const newIndex = (currentIndex + 1) % factionKeys.length;
      
      this.selectedFaction = factionKeys[newIndex];
      this.updateFactionUI();
    });

    this.renderShop();
    this.generateEnemyArmy();
    this.renderEnemyArmy();
  }

  updateFactionUI() {
    document.querySelectorAll('.faction-btn').forEach(b => b.classList.remove('active'));
    const targetBtn = document.querySelector(`[data-faction="${this.selectedFaction}"]`);
    if (targetBtn) {
      targetBtn.classList.add('active');
      targetBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
    
    this.renderShop();
    this.renderArmy();
    this.updateStartButton();
    this.drawFactionIcon();
    document.getElementById('faction-name').textContent = factions[this.selectedFaction].name + ' Faction';
  }
}

new Game();