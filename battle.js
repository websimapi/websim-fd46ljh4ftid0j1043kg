export class BattleEngine {
  constructor(canvas, blueArmy, redArmy) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.blueArmy = blueArmy;
    this.redArmy = redArmy;
    this.allUnits = [];
    this.projectiles = [];
    this.attackEffects = [];
    this.impactEffects = [];
    this.buffEffects = [];
    this.gameOver = false;
    this.winner = null;
    this.trees = [];
    this.rocks = [];

    this.resize();
    this.generateEnvironment();
    this.initUnits();
  }

  resize() {
    this.canvas.width = this.canvas.offsetWidth;
    this.canvas.height = this.canvas.offsetHeight;
  }

  generateEnvironment() {
    // Generate trees
    const numTrees = 8 + Math.floor(Math.random() * 5);
    for (let i = 0; i < numTrees; i++) {
      this.trees.push({
        x: 100 + Math.random() * (this.canvas.width - 200),
        y: 80 + Math.random() * (this.canvas.height - 160),
        size: 0.8 + Math.random() * 0.6
      });
    }

    // Generate rocks
    const numRocks = 5 + Math.floor(Math.random() * 4);
    for (let i = 0; i < numRocks; i++) {
      this.rocks.push({
        x: 100 + Math.random() * (this.canvas.width - 200),
        y: 80 + Math.random() * (this.canvas.height - 160),
        size: 0.6 + Math.random() * 0.5,
        rotation: Math.random() * Math.PI * 2
      });
    }
  }

  initUnits() {
    // Use pre-placed positions if available
    // Spawn blue units
    this.blueArmy.forEach((unitDef, i) => {
      this.allUnits.push({
        ...unitDef,
        x: unitDef.x || 50, // Use placed position or default
        y: unitDef.y || (50 + (i * 40)),
        team: 'blue',
        currentHealth: unitDef.health,
        attackCooldown: 0,
        attackAnimation: 0,
        attackAnimationType: null,
        currentTarget: null,
        isRanged: unitDef.range >= 60 && unitDef.name !== 'T-Rex',
        furyTimer: 0,
        regenTimer: 0,
        burnDamage: 0,
        burnTimer: 0,
        piercingShot: false,
        strafeAngle: Math.random() * Math.PI * 2,
        strafeSpeed: 0.5 + Math.random() * 0.5,
        firstHit: true,
        plunderActive: false,
        plunderTimer: 0,
        pillageActive: false,
        pillageTimer: 0,
        sneakTargets: new Set(),
        jumpCooldown: 0,
        blackPowderUsed: false,
        jollyRogerTimer: 0,
        furyStacks: 0,
        lastDamageTime: 0,
        attackSlowTimer: 0,
        attackSlowFactor: 1
      });
    });

    // Spawn red units
    this.redArmy.forEach((unitDef, i) => {
      this.allUnits.push({
        ...unitDef,
        x: unitDef.x || (this.canvas.width - 50), // Use placed position or default
        y: unitDef.y || (50 + (i * 40)),
        team: 'red',
        currentHealth: unitDef.health,
        attackCooldown: 0,
        attackAnimation: 0,
        attackAnimationType: null,
        currentTarget: null,
        isRanged: unitDef.range >= 60 && unitDef.name !== 'T-Rex',
        furyTimer: 0,
        regenTimer: 0,
        burnDamage: 0,
        burnTimer: 0,
        piercingShot: false,
        strafeAngle: Math.random() * Math.PI * 2,
        strafeSpeed: 0.5 + Math.random() * 0.5,
        firstHit: true,
        plunderActive: false,
        plunderTimer: 0,
        pillageActive: false,
        pillageTimer: 0,
        sneakTargets: new Set(),
        jumpCooldown: 0,
        blackPowderUsed: false,
        jollyRogerTimer: 0,
        furyStacks: 0,
        lastDamageTime: 0,
        attackSlowTimer: 0,
        attackSlowFactor: 1
      });
    });
  }

  findTarget(unit, enemies) {
    // Filter enemies in range
    const inRange = enemies.filter(e => {
      const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
      return dist <= unit.range * 1.5; // Look a bit beyond attack range
    });
    
    if (inRange.length === 0) {
      // If nothing in extended range, just get nearest
      return enemies.reduce((closest, enemy) => {
        const dist = Math.hypot(enemy.x - unit.x, enemy.y - unit.y);
        const closestDist = Math.hypot(closest.x - unit.x, closest.y - unit.y);
        return dist < closestDist ? enemy : closest;
      }, enemies[0]);
    }
    
    // Count how many allies are already targeting each enemy
    const targetCounts = new Map();
    this.allUnits.forEach(u => {
      if (u.team === unit.team && u.currentTarget && u.currentHealth > 0) {
        const key = u.currentTarget;
        targetCounts.set(key, (targetCounts.get(key) || 0) + 1);
      }
    });
    
    // Score each potential target
    const scored = inRange.map(enemy => {
      const dist = Math.hypot(enemy.x - unit.x, enemy.y - unit.y);
      const healthRatio = enemy.currentHealth / enemy.health;
      const alreadyTargeting = targetCounts.get(enemy) || 0;
      
      // Lower score is better
      let score = dist * 0.5; // Distance matters less
      score += healthRatio * 100; // Prefer lower health
      score += alreadyTargeting * 80; // Avoid over-targeting same enemy
      
      return { enemy, score };
    });
    
    // Return best target
    scored.sort((a, b) => a.score - b.score);
    return scored[0].enemy;
  }

  update(deltaTime) {
    if (this.gameOver) return;

    const dt = deltaTime / 1000;

    this.allUnits.forEach(unit => {
      if (unit.currentHealth <= 0) return;

      // Update fury timer
      if (unit.furyTimer > 0) {
        unit.furyTimer -= dt;
      }

      // Update plunder timer
      if (unit.plunderTimer > 0) {
        unit.plunderTimer -= dt;
        if (unit.plunderTimer <= 0) {
          unit.plunderActive = false;
        }
      }

      // Update pillage timer
      if (unit.pillageTimer > 0) {
        unit.pillageTimer -= dt;
        if (unit.pillageTimer <= 0) {
          unit.pillageActive = false;
        }
      }

      // Update burn timer
      if (unit.burnTimer > 0) {
        unit.burnTimer -= dt;
        if (unit.burnTimer <= 0) {
          unit.burnDamage = 0;
        } else {
          // Apply burn damage every 0.5 seconds
          const burnInterval = 0.5;
          if (Math.floor(unit.burnTimer / burnInterval) !== Math.floor((unit.burnTimer + dt) / burnInterval)) {
            unit.currentHealth -= unit.burnDamage;
            this.createBurnEffect(unit);
          }
        }
      }

      // Update jump cooldown
      if (unit.jumpCooldown > 0) {
        unit.jumpCooldown -= dt;
      }

      // Update attack slow timer
      if (unit.attackSlowTimer > 0) {
        unit.attackSlowTimer -= dt;
        if (unit.attackSlowTimer <= 0) {
          unit.attackSlowFactor = 1;
        }
      }

      // Jolly Roger aura - damage nearby enemies
      if (unit.buff && unit.buff.type === 'jolly_roger' && unit.currentHealth > 0) {
        const nearbyEnemies = this.allUnits.filter(e => {
          if (e.team === unit.team || e.currentHealth <= 0) return false;
          const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
          return dist < 100;
        });
        
        nearbyEnemies.forEach(enemy => {
          enemy.currentHealth -= unit.buff.value * dt;
          
          // Visual effect occasionally
          if (Math.random() < 0.05) {
            this.createJollyRogerEffect(enemy);
          }
        });
      }

      // Divine blessing regen
      if (unit.buff && unit.buff.type === 'divine_blessing') {
        unit.regenTimer += dt;
        if (unit.regenTimer >= 1) {
          unit.regenTimer = 0;
          unit.currentHealth = Math.min(unit.health, unit.currentHealth + 3);
          this.createHealEffect(unit);
        }
      }

      // Update attack animation
      if (unit.attackAnimation > 0) {
        unit.attackAnimation -= dt * 5;
        if (unit.attackAnimation < 0) {
          unit.attackAnimation = 0;
          unit.attackAnimationType = null;
        }
      }

      // Find enemies
      const enemies = this.allUnits.filter(u => 
        u.team !== unit.team && u.currentHealth > 0
      );

      if (enemies.length === 0) {
        if (!this.gameOver) {
          this.gameOver = true;
          this.winner = unit.team;
        }
        return;
      }

      // Use smarter targeting
      if (!unit.currentTarget || unit.currentTarget.currentHealth <= 0) {
        unit.currentTarget = this.findTarget(unit, enemies);
      }
      
      const target = unit.currentTarget;

      const dx = target.x - unit.x;
      const dy = target.y - unit.y;
      const distance = Math.hypot(dx, dy);

      // Face the enemy
      unit.facing = dx > 0 ? 1 : -1;

      // Berserker jump ability
      if (unit.buff && unit.buff.type === 'berserker_jump' && 
          unit.currentHealth < unit.health * 0.5 && 
          unit.jumpCooldown <= 0 && 
          distance > unit.range && distance < unit.buff.value) {
        // Jump to target
        const jumpDistance = Math.min(distance - unit.range, unit.buff.value);
        const jumpX = (dx / distance) * jumpDistance;
        const jumpY = (dy / distance) * jumpDistance;
        unit.x += jumpX;
        unit.y += jumpY;
        unit.jumpCooldown = 3; // 3 second cooldown
        this.createBerserkerJumpEffect(unit);
      }

      // Boarding action jump ability
      if (unit.buff && unit.buff.type === 'boarding_action' && 
          unit.currentHealth < unit.health * 0.6 && 
          unit.jumpCooldown <= 0 && 
          distance > unit.range && distance < unit.buff.value) {
        // Jump to target
        const jumpDistance = Math.min(distance - unit.range, unit.buff.value);
        const jumpX = (dx / distance) * jumpDistance;
        const jumpY = (dy / distance) * jumpDistance;
        unit.x += jumpX;
        unit.y += jumpY;
        unit.jumpCooldown = 4; // 4 second cooldown
        this.createBoardingActionEffect(unit);
      }

      // Move toward enemy if out of range
      if (distance > unit.range) {
        let moveSpeed = unit.speed;
        
        // Berserker dash speed boost (old ability, now removed but kept for compatibility)
        if (unit.buff && unit.buff.type === 'berserker_dash' && unit.currentHealth < unit.health * 0.5) {
          moveSpeed *= unit.buff.value;
          if (Math.random() < 0.1) {
            this.createDashEffect(unit);
          }
        }
        
        // Knight charge speed boost
        if (unit.buff && unit.buff.type === 'knight_charge' && unit.currentHealth < unit.health * 0.6) {
          moveSpeed *= unit.buff.value;
          if (Math.random() < 0.1) {
            this.createDashEffect(unit);
          }
        }
        
        // Loyal companion speed boost
        if (unit.buff && unit.buff.type === 'loyal_companion') {
          moveSpeed *= unit.buff.value;
          if (Math.random() < 0.1) {
            this.createLoyalCompanionEffect(unit);
          }
        }
        
        const moveX = (dx / distance) * moveSpeed * dt * 60;
        const moveY = (dy / distance) * moveSpeed * dt * 60;
        
        // Apply slow effect if present
        const slowMult = unit.slowTimer > 0 ? (unit.slowFactor || 1) : 1;
        unit.x += moveX * slowMult;
        unit.y += moveY * slowMult;
        
        // Update slow timer
        if (unit.slowTimer > 0) {
          unit.slowTimer -= dt;
          if (unit.slowTimer <= 0) {
            unit.slowFactor = 1;
          }
        }
        
        unit.isCharging = true;
        
        // Stampede effect while moving
        if (unit.buff && unit.buff.type === 'stampede') {
          const trampled = this.allUnits.filter(e => {
            if (e.team === unit.team || e.currentHealth <= 0) return false;
            const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
            return dist < 40;
          });
          
          if (trampled.length > 0) {
            trampled.forEach(e => {
              e.currentHealth -= 2 * dt;
              if (Math.random() < 0.1) {
                this.createStampedeEffect(unit);
              }
            });
          }
        }
        
        // Iron Horse trampling effect while moving
        if (unit.buff && unit.buff.type === 'iron_horse') {
          const trampled = this.allUnits.filter(e => {
            if (e.team === unit.team || e.currentHealth <= 0) return false;
            const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
            return dist < 40;
          });
          
          if (trampled.length > 0) {
            trampled.forEach(e => {
              e.currentHealth -= unit.buff.value * dt;
              if (Math.random() < 0.15) {
                this.createIronHorseEffect(unit);
              }
            });
          }
        }
        
        // Plow through effect while moving
        if (unit.buff && unit.buff.type === 'plow_through') {
          const trampled = this.allUnits.filter(e => {
            if (e.team === unit.team || e.currentHealth <= 0) return false;
            const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
            return dist < 35;
          });
          
          if (trampled.length > 0) {
            trampled.forEach(e => {
              e.currentHealth -= unit.buff.value * dt;
              if (Math.random() < 0.15) {
                this.createPlowThroughEffect(unit);
              }
            });
          }
        }
        
        // Fear aura slow effect
        if (unit.team === 'blue' || unit.team === 'red') {
          const nearbyScarecrows = enemies.filter(e => {
            if (!e.buff || e.buff.type !== 'fear_aura') return false;
            const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
            return dist < 100 && e.currentHealth > 0;
          });
          
          if (nearbyScarecrows.length > 0) {
            unit.slowFactor = nearbyScarecrows[0].buff.value;
            unit.slowTimer = 0.1;
          }
        }
      } else {
        // In range - strafe around target while attacking
        unit.strafeAngle += unit.strafeSpeed * dt;
        const strafeRadius = unit.range * 0.7;
        const strafeX = target.x + Math.cos(unit.strafeAngle) * strafeRadius;
        const strafeY = target.y + Math.sin(unit.strafeAngle) * strafeRadius;
        
        const strafeDx = strafeX - unit.x;
        const strafeDy = strafeY - unit.y;
        const strafeDist = Math.hypot(strafeDx, strafeDy);
        
        if (strafeDist > 5) {
          const moveX = (strafeDx / strafeDist) * unit.speed * dt * 30;
          const moveY = (strafeDy / strafeDist) * unit.speed * dt * 30;
          unit.x += moveX;
          unit.y += moveY;
        }
        
        unit.isCharging = false;
        
        // Attack
        unit.attackCooldown -= dt;
        
        // Inner Peace buff - reduce cooldown for nearby allies
        if (unit.team === 'blue' || unit.team === 'red') {
          const nearbyMonks = this.allUnits.filter(u => {
            if (u.team !== unit.team || u.currentHealth <= 0) return false;
            if (!u.buff || u.buff.type !== 'inner_peace') return false;
            const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
            return dist < 100;
          });
          
          if (nearbyMonks.length > 0) {
            unit.attackCooldown -= dt * 0.4; // 40% faster attacks
          }
        }

        // Swashbuckler buff - attack speed bonus
        if (unit.buff && unit.buff.type === 'swashbuckler') {
          unit.attackCooldown -= dt * 0.35; // 35% faster attacks
        }
        
        // Apply attack slow from Sonic Screech
        if (unit.attackSlowTimer > 0) {
          unit.attackCooldown += dt * (1 - unit.attackSlowFactor);
        }
        
        if (unit.attackCooldown <= 0) {
          let damage = unit.damage;
          let buffActivated = false;
          unit.piercingShot = false;
          
          // Apply buffs
          if (unit.buff) {
            if ((unit.buff.type === 'primal_rage' || unit.buff.type === 'berserker') && unit.currentHealth < unit.health * 0.5) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createRageEffect(unit);
            } else if ((unit.buff.type === 'tracking' || unit.buff.type === 'marksman') && target.currentHealth < target.health * 0.3) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createPrecisionEffect(unit, target);
            } else if (unit.buff.type === 'formation_bonus') {
              // Check for nearby allies
              const nearbyAllies = this.allUnits.filter(u => {
                if (u === unit || u.team !== unit.team || u.currentHealth <= 0) return false;
                const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
                return dist < 80;
              });
              if (nearbyAllies.length > 0) {
                damage *= unit.buff.value;
                buffActivated = true;
                this.createFormationEffect(unit);
              }
            } else if (unit.buff.type === 'polearm_mastery') {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createReachEffect(unit, target);
            } else if (unit.buff.type === 'siege_weapon') {
              damage *= unit.buff.value;
              buffActivated = true;
            } else if (unit.buff.type === 'predators_fury' && unit.furyTimer > 0) {
              damage *= unit.buff.value;
              buffActivated = true;
            } else if (unit.buff.type === 'iron_discipline' && unit.currentHealth > unit.health * 0.7) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createDisciplineEffect(unit);
            } else if (unit.buff.type === 'piercing_shot') {
              unit.piercingShot = true;
              buffActivated = true;
            } else if (unit.buff.type === 'armor_piercing') {
              // This buff works passively when applying damage
              buffActivated = true;
              this.createArmorPiercingEffect(unit, target);
            } else if (unit.buff.type === 'dragon_fire') {
              damage *= unit.buff.value;
              buffActivated = true;
            } else if (unit.buff.type === 'terrifying_presence') {
              // Passive debuff aura - handled in damage calculation
              buffActivated = true;
            } else if (unit.buff.type === 'headshot' && Math.random() < 0.3) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createHeadshotEffect(unit, target);
            } else if (unit.buff.type === 'close_quarters') {
              // Check if target is within close range (half the unit's max range)
              const distance = Math.hypot(target.x - unit.x, target.y - unit.y);
              if (distance < unit.range * 0.6) {
                damage *= unit.buff.value;
                buffActivated = true;
                this.createCloseQuartersEffect(unit, target);
              }
            } else if (unit.buff.type === 'missile_barrage') {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.piercingShot = false;
              // Will add splash effect in projectile handling
            } else if (unit.buff.type === 'relentless_charge' && unit.isCharging) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createChargeEffect(unit);
            } else if (unit.buff.type === 'plunder' && unit.plunderActive) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createPlunderEffect(unit);
            } else if (unit.buff.type === 'powder_shot' && unit.firstHit) {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.firstHit = false;
              this.createPowderShotEffect(unit, target);
            } else if (unit.buff.type === 'volley_fire') {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.piercingShot = false;
              // Will add splash effect in projectile handling
            } else if (unit.buff.type === 'cutthroat' && target.currentHealth < target.health * 0.4) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createCutthroatEffect(unit, target);
            } else if (unit.buff.type === 'swashbuckler') {
              // Passive attack speed buff, visual effect
              if (Math.random() < 0.2) {
                this.createSwashbucklerEffect(unit);
              }
            } else if (unit.buff.type === 'broadside') {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.piercingShot = false;
            } else if (unit.buff.type === 'man_o_war') {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.piercingShot = false;
            } else if (unit.buff.type === 'sea_dog') {
              // Check for nearby allies
              const nearbyAllies = this.allUnits.filter(u => {
                if (u === unit || u.team !== unit.team || u.currentHealth <= 0) return false;
                const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
                return dist < 80;
              });
              if (nearbyAllies.length >= 3) {
                damage *= unit.buff.value;
                buffActivated = true;
                this.createSeaDogEffect(unit);
              }
            } else if (unit.buff.type === 'black_powder' && !unit.blackPowderUsed) {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.blackPowderUsed = true;
              this.createBlackPowderEffect(unit, target);
            } else if (unit.buff.type === 'grapeshot') {
              // Cone damage handled in projectile/melee section
              buffActivated = true;
            } else if (unit.buff.type === 'jolly_roger') {
              // Passive aura handled in update section
              buffActivated = false;
            } else if (unit.buff.type === 'quick_draw' && unit.firstHit) {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.firstHit = false;
              this.createQuickDrawEffect(unit, target);
            } else if (unit.buff.type === 'deadeye' && unit.currentHealth > unit.health * 0.8) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createDeadeyeEffect(unit, target);
            } else if (unit.buff.type === 'bounty_hunter' && target.currentHealth < target.health * 0.3) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createBountyEffect(unit, target);
            } else if (unit.buff.type === 'steam_power') {
              damage *= unit.buff.value;
              buffActivated = true;
            } else if (unit.buff.type === 'iron_horse') {
              damage *= unit.buff.value;
              buffActivated = true;
            } else if (unit.buff.type === 'wanted_man') {
              if (!unit.killStacks) unit.killStacks = 0;
              const stackBonus = Math.min(unit.killStacks, 5) * unit.buff.value;
              damage *= (1 + stackBonus);
              if (unit.killStacks > 0) {
                buffActivated = true;
                this.createWantedManEffect(unit);
              }
            } else if (unit.buff.type === 'skirmisher' && unit.currentHealth > unit.health * 0.5) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createSkirmisherEffect(unit);
            } else if (unit.buff.type === 'spartan_discipline') {
              // Check for nearby allies
              const nearbyAllies = this.allUnits.filter(u => {
                if (u === unit || u.team !== unit.team || u.currentHealth <= 0) return false;
                const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
                return dist < 80;
              });
              if (nearbyAllies.length > 0) {
                damage *= unit.buff.value;
                buffActivated = true;
                this.createDisciplineEffect(unit);
              }
            } else if (unit.buff.type === 'phalanx_formation') {
              // Passive damage reduction when near allies (handled in damage application)
              buffActivated = true;
            } else if (unit.buff.type === 'thermopylae' && unit.currentHealth < unit.health * 0.3) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createThermopylaeEffect(unit);
            } else if (unit.buff.type === 'blade_fury' && unit.currentHealth > unit.health * 0.5) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createBladeFuryEffect(unit);
            } else if (unit.buff.type === 'dragon_breath') {
              damage *= unit.buff.value;
              buffActivated = true;
            } else if (unit.buff.type === 'sneak' && !unit.sneakTargets.has(target)) {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.sneakTargets.add(target);
              this.createSneakEffect(unit, target);
            } else if (unit.buff.type === 'water_slam') {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.piercingShot = false;
            } else if (unit.buff.type === 'harvest') {
              // Passive - activates on kill
              buffActivated = false;
            } else if (unit.buff.type === 'loyal_companion') {
              // Speed buff applied in movement section
              buffActivated = false;
            } else if (unit.buff.type === 'plow_through') {
              // Trampling damage applied in movement section
              buffActivated = false;
            } else if (unit.buff.type === 'reaping') {
              // Area attack handled separately
              buffActivated = true;
            } else if (unit.buff.type === 'labyrinth_rage') {
              // Check for nearby enemies
              const nearbyEnemies = enemies.filter(e => {
                const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
                return dist < 80;
              });
              if (nearbyEnemies.length >= 2) {
                damage *= unit.buff.value;
                buffActivated = true;
                this.createLabyrinthRageEffect(unit);
              }
            } else if (unit.buff.type === 'swift_shot' && unit.isCharging) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createSwiftShotEffect(unit);
            } else if (unit.buff.type === 'dive_strike' && target.currentHealth < target.health * 0.4) {
              damage *= unit.buff.value;
              buffActivated = true;
              this.createDiveStrikeEffect(unit, target);
            } else if (unit.buff.type === 'boulder_throw') {
              damage *= unit.buff.value;
              buffActivated = true;
              unit.piercingShot = false;
            } else if (unit.buff.type === 'multi_head') {
              // Attack 3 nearest enemies
              buffActivated = true;
            }
          }
          
          // Pillage buff
          if (unit.buff && unit.buff.type === 'pillage' && unit.pillageActive) {
            damage *= unit.buff.value;
            buffActivated = true;
            this.createPillageEffect(unit);
          }
          
          // Raid spoils buff
          if (unit.buff && unit.buff.type === 'raid_spoils' && unit.pillageActive) {
            damage *= unit.buff.value;
            buffActivated = true;
            this.createRaidSpoilsEffect(unit);
          }
          
          // Battle rage buff
          if (unit.buff && unit.buff.type === 'battle_rage' && unit.currentHealth < unit.health * 0.4) {
            damage *= unit.buff.value;
            buffActivated = true;
            this.createRageEffect(unit);
          }
          
          // Berserker dash movement speed buff
          if (unit.buff && unit.buff.type === 'berserker_dash' && unit.currentHealth < unit.health * 0.5) {
            // Speed boost applied in movement section
          }
          
          // Shield wall damage reduction (passive)
          // Viking raid splash (handled in projectiles)
          
          // Warlord aura damage buff
          if (unit.team === 'blue' || unit.team === 'red') {
            const nearbyJarls = this.allUnits.filter(u => {
              if (u.team !== unit.team || u.currentHealth <= 0) return false;
              if (!u.buff || u.buff.type !== 'warlord') return false;
              const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
              return dist < 100;
            });
            
            if (nearbyJarls.length > 0) {
              damage *= 1.3; // 30% damage bonus
              if (Math.random() < 0.15) {
                this.createWarlordEffect(unit);
              }
            }
          }
          
          // War Chief aura damage buff
          if (unit.team === 'blue' || unit.team === 'red') {
            const nearbyWarChiefs = this.allUnits.filter(u => {
              if (u.team !== unit.team || u.currentHealth <= 0) return false;
              if (!u.buff || u.buff.type !== 'war_chief') return false;
              const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
              return dist < 100;
            });
            
            if (nearbyWarChiefs.length > 0) {
              damage *= 1.35; // 35% damage bonus
              if (Math.random() < 0.15) {
                this.createWarChiefEffect(unit);
              }
            }
          }
          
          // Apply debuffs from nearby enemies
          const nearbyEnemies = enemies.filter(e => {
            const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
            return dist < 100 && e.buff && e.buff.type === 'apex_predator';
          });
          
          if (nearbyEnemies.length > 0) {
            damage *= 0.85; // Fear debuff
          }
          
          // Deputize protection aura
          const nearbySheriffs = this.allUnits.filter(e => {
            if (e.team !== target.team || e.currentHealth <= 0) return false;
            if (!e.buff || e.buff.type !== 'deputize') return false;
            const dist = Math.hypot(e.x - target.x, e.y - target.y);
            return dist < 100;
          });
          
          if (nearbySheriffs.length > 0) {
            damage *= (1 - nearbySheriffs[0].buff.value);
            if (Math.random() < 0.15) {
              this.createDeputizeEffect(target);
            }
          }
          
          // Terrifying Presence debuff
          const nearbyDragons = enemies.filter(e => {
            const dist = Math.hypot(e.x - unit.x, e.y - unit.y);
            return dist < 120 && e.buff && e.buff.type === 'terrifying_presence' && e.currentHealth > 0;
          });
          
          if (nearbyDragons.length > 0) {
            damage *= 0.75; // 25% damage reduction
          }
          
          // Phalanx formation protection
          if (target.buff && target.buff.type === 'phalanx_formation') {
            const nearbyAllies = this.allUnits.filter(e => {
              if (e.team !== target.team || e.currentHealth <= 0) return false;
              const dist = Math.hypot(e.x - target.x, e.y - target.y);
              return dist < 80;
            });
            
            if (nearbyAllies.length > 0) {
              finalDamage *= target.buff.value;
              if (Math.random() < 0.15) {
                this.createPhalanxEffect(target);
              }
            }
          }
          
          // Set unit-specific attack animation
          unit.attackAnimationType = unit.name;
          
          if (unit.isRanged) {
            // Create projectile
            this.projectiles.push({
              x: unit.x,
              y: unit.y,
              targetX: target.x,
              targetY: target.y,
              target: target,
              damage: damage,
              speed: 200,
              team: unit.team,
              unitType: unit.name,
              isSplash: unit.buff && (unit.buff.type === 'siege_weapon' || unit.buff.type === 'explosive_bolt' || unit.buff.type === 'missile_barrage' || unit.buff.type === 'man_o_war' || unit.buff.type === 'volley_fire' || unit.buff.type === 'water_slam' || unit.buff.type === 'ocean_fury'),
              unitRef: unit,
              piercingShot: unit.piercingShot,
              dragonFire: unit.buff && unit.buff.type === 'dragon_fire',
              broadside: unit.buff && unit.buff.type === 'broadside',
              waterSlam: unit.buff && unit.buff.type === 'water_slam',
              grapeshot: unit.buff && unit.buff.type === 'grapeshot'
            });
            unit.attackAnimation = 1;
          } else {
            // Melee attack - apply damage reduction buffs
            let finalDamage = damage;
            if (target.buff && !unit.piercingShot) {
              if (target.buff.type === 'thick_hide') {
                finalDamage *= target.buff.value;
              }
            }
            
            // Apply armor piercing
            if (unit.buff && unit.buff.type === 'armor_piercing' && target.buff) {
              if (target.buff.type === 'thick_hide' || target.buff.type === 'armor_plating') {
                // Reduce effectiveness of their armor by 50%
                const armorReduction = target.buff.value;
                const reducedArmor = 1 - ((1 - armorReduction) * 0.5);
                finalDamage = damage * reducedArmor;
              }
            }
            
            // Mobile fortress protection
            const nearbyElephants = this.allUnits.filter(e => {
              if (e.team !== target.team || e.currentHealth <= 0) return false;
              if (!e.buff || e.buff.type !== 'mobile_fortress') return false;
              const dist = Math.hypot(e.x - target.x, e.y - target.y);
              return dist < 100;
            });
            
            if (nearbyElephants.length > 0) {
              finalDamage *= 0.7; // 30% damage reduction
              if (Math.random() < 0.15) {
                this.createMobileFortressEffect(target);
              }
            }
            
            // Deputize protection aura
            const nearbySheriffs = this.allUnits.filter(e => {
              if (e.team !== target.team || e.currentHealth <= 0) return false;
              if (!e.buff || e.buff.type !== 'deputize') return false;
              const dist = Math.hypot(e.x - target.x, e.y - target.y);
              return dist < 100;
            });
            
            if (nearbySheriffs.length > 0) {
              finalDamage *= (1 - nearbySheriffs[0].buff.value);
              if (Math.random() < 0.15) {
                this.createDeputizeEffect(target);
              }
            }
            
            // Warlord protection aura
            const nearbyJarls = this.allUnits.filter(e => {
              if (e.team !== target.team || e.currentHealth <= 0) return false;
              if (!e.buff || e.buff.type !== 'warlord') return false;
              const dist = Math.hypot(e.x - target.x, e.y - target.y);
              return dist < 100;
            });
            
            if (nearbyJarls.length > 0) {
              finalDamage *= 0.85; // 15% damage reduction
            }
            
            // War Chief protection aura
            const nearbyWarChiefs = this.allUnits.filter(e => {
              if (e.team !== target.team || e.currentHealth <= 0) return false;
              if (!e.buff || e.buff.type !== 'war_chief') return false;
              const dist = Math.hypot(e.x - target.x, e.y - target.y);
              return dist < 100;
            });
            
            if (nearbyWarChiefs.length > 0) {
              finalDamage *= 0.8; // 20% damage reduction
            }
            
            // Shield wall protection
            if (target.buff && target.buff.type === 'shield_wall') {
              finalDamage *= target.buff.value;
            }
            
            // Norse resilience protection
            if (target.buff && target.buff.type === 'norse_resilience') {
              finalDamage *= target.buff.value;
            }
            
            const targetDied = target.currentHealth - finalDamage <= 0;
            target.currentHealth -= finalDamage;
            
            // Dragon fire melee burn
            if (unit.buff && unit.buff.type === 'dragon_fire') {
              target.burnDamage = damage * 0.3;
              target.burnTimer = 3;
              this.createDragonFireEffect(target);
            }

            // Dragon breath burn effect
            if (unit.buff && unit.buff.type === 'dragon_breath') {
              target.burnDamage = damage * 0.4;
              target.burnTimer = 4;
              this.createDragonFireEffect(target);
            }
            
            // Steam power burn effect
            if (unit.buff && unit.buff.type === 'steam_power') {
              target.burnDamage = damage * 0.25;
              target.burnTimer = 2;
              this.createSteamBurnEffect(target);
            }
            
            // Lasso slow effect (melee)
            if (unit.buff && unit.buff.type === 'lasso') {
              target.slowFactor = 0.7;
              target.slowTimer = 2;
              this.createLassoEffect(unit, target);
            }
            
            // Rope 'Em Down slow effect (melee and ranged)
            if (unit.buff && unit.buff.type === 'rope_em_down') {
              target.slowFactor = unit.buff.value;
              target.slowTimer = 3;
              this.createRopeEmDownEffect(unit, target);
            }
            
            // Sonic Screech - slow attack speed
            if (unit.buff && unit.buff.type === 'sonic_screech') {
              target.attackSlowFactor = 1 - unit.buff.value;
              target.attackSlowTimer = 3;
              this.createSonicScreechEffect(unit, target);
            }
            
            // Petrifying Gaze - slow movement
            if (unit.buff && unit.buff.type === 'petrifying_gaze' && buffActivated) {
              target.slowFactor = 0.3;
              target.slowTimer = 2;
            }
            
            // Wild Hunt - speed boost when chasing wounded
            if (unit.buff && unit.buff.type === 'wild_hunt' && buffActivated) {
              moveSpeed *= unit.buff.value;
            }
            
            // Deputize protection aura
            if (unit.team === 'blue' || unit.team === 'red') {
              const nearbySheriffs = this.allUnits.filter(u => {
                if (u.team !== unit.team || u.currentHealth <= 0) return false;
                if (!u.buff || u.buff.type !== 'deputize') return false;
                const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
                return dist < 100;
              });
              
              if (nearbySheriffs.length > 0) {
                // Protection handled in damage application
              }
            }
            
            // Check if target died - activate predator's fury
            if (targetDied && unit.buff && unit.buff.type === 'predators_fury') {
              unit.furyTimer = 3;
              this.createFuryEffect(unit);
            }

            // Check if target died - activate plunder
            if (targetDied && unit.buff && unit.buff.type === 'plunder') {
              unit.plunderActive = true;
              unit.plunderTimer = 5;
              this.createPlunderEffect(unit);
            }
            
            // Check if target died - activate pillage
            if (targetDied && unit.buff && unit.buff.type === 'pillage') {
              unit.pillageActive = true;
              unit.pillageTimer = 4;
              this.createPillageEffect(unit);
            }
            
            // Check if target died - activate raid spoils
            if (targetDied && unit.buff && unit.buff.type === 'raid_spoils') {
              unit.pillageActive = true;
              unit.pillageTimer = 5;
              this.createRaidSpoilsEffect(unit);
            }
            
            // Check if target died - activate harvest heal
            if (targetDied && unit.buff && unit.buff.type === 'harvest') {
              // Heal nearby allies
              const nearbyAllies = this.allUnits.filter(u => {
                if (u.team !== unit.team || u.currentHealth <= 0) return false;
                const dist = Math.hypot(u.x - unit.x, u.y - unit.y);
                return dist < 80;
              });
              
              nearbyAllies.forEach(ally => {
                ally.currentHealth = Math.min(ally.health, ally.currentHealth + unit.buff.value);
                this.createHarvestHealEffect(ally);
              });
            }

            // Check if target died - Hydra regeneration
            if (targetDied && unit.buff && unit.buff.type === 'regenerating_heads') {
              unit.currentHealth = Math.min(unit.health, unit.currentHealth + unit.buff.value);
              this.createHydraRegenEffect(unit);
            }

            // Grapeshot cone damage (melee)
            if (unit.buff && unit.buff.type === 'grapeshot') {
              const angle = Math.atan2(target.y - unit.y, target.x - unit.x);
              const coneAngle = Math.PI / 3; // 60 degree cone
              
              const enemiesInCone = this.allUnits.filter(u => {
                if (u.team === unit.team || u === target || u.currentHealth <= 0) return false;
                const dx = u.x - unit.x;
                const dy = u.y - unit.y;
                const dist = Math.hypot(dx, dy);
                const enemyAngle = Math.atan2(dy, dx);
                const angleDiff = Math.abs(((enemyAngle - angle + Math.PI) % (Math.PI * 2)) - Math.PI);
                
                return dist < unit.buff.value && angleDiff < coneAngle / 2;
              });
              
              enemiesInCone.forEach(enemy => {
                let coneDamage = finalDamage * 0.6;
                if (enemy.buff && enemy.buff.type === 'thick_hide') {
                  coneDamage *= enemy.buff.value;
                }
                if (enemy.buff && enemy.buff.type === 'shield_wall') {
                  coneDamage *= enemy.buff.value;
                }
                enemy.currentHealth -= coneDamage;
              });
              
              this.createGrapeshotEffect(unit, angle);
            }
            
            // Create melee attack effect
            unit.attackAnimation = 1;
            this.attackEffects.push({
              x: unit.x + (unit.facing * 25),
              y: unit.y - 10,
              rotation: unit.facing > 0 ? -0.5 : 0.5,
              life: 0.15,
              maxLife: 0.15,
              team: unit.team
            });
            
            // Create impact effect
            this.impactEffects.push({
              x: target.x,
              y: target.y - 10,
              life: 0.3,
              maxLife: 0.3,
              particles: Array.from({ length: 6 }, () => ({
                x: 0,
                y: 0,
                vx: (Math.random() - 0.5) * 100,
                vy: (Math.random() - 0.5) * 100
              }))
            });
          }
          unit.attackCooldown = 1;
          
          // Multi-head attack - attack 3 nearest enemies
          if (unit.buff && unit.buff.type === 'multi_head') {
            const nearestEnemies = enemies
              .map(e => ({
                enemy: e,
                dist: Math.hypot(e.x - unit.x, e.y - unit.y)
              }))
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 3)
              .map(e => e.enemy);
            
            nearestEnemies.forEach((enemy, index) => {
              if (index === 0) return; // First target already attacked
              
              const dist = Math.hypot(enemy.x - unit.x, enemy.y - unit.y);
              if (dist <= unit.range) {
                let headDamage = damage * unit.buff.value;
                if (enemy.buff && enemy.buff.type === 'thick_hide') {
                  headDamage *= enemy.buff.value;
                }
                enemy.currentHealth -= headDamage;
                
                this.impactEffects.push({
                  x: enemy.x,
                  y: enemy.y - 10,
                  life: 0.3,
                  maxLife: 0.3,
                  particles: Array.from({ length: 6 }, () => ({
                    x: 0,
                    y: 0,
                    vx: (Math.random() - 0.5) * 100,
                    vy: (Math.random() - 0.5) * 100
                  }))
                });
              }
            });
            
            this.createMultiHeadEffect(unit);
          }
          
          // Regenerating heads - attack 3 nearest enemies
          if (unit.buff && unit.buff.type === 'regenerating_heads') {
            const nearestEnemies = enemies
              .map(e => ({
                enemy: e,
                dist: Math.hypot(e.x - unit.x, e.y - unit.y)
              }))
              .sort((a, b) => a.dist - b.dist)
              .slice(0, 3)
              .map(e => e.enemy);
            
            nearestEnemies.forEach((enemy, index) => {
              if (index === 0) return; // First target already attacked
              
              const dist = Math.hypot(enemy.x - unit.x, enemy.y - unit.y);
              if (dist <= unit.range) {
                let headDamage = damage;
                if (enemy.buff && enemy.buff.type === 'thick_hide') {
                  headDamage *= enemy.buff.value;
                }
                
                const enemyDied = enemy.currentHealth - headDamage <= 0;
                enemy.currentHealth -= headDamage;
                
                // Heal on kill for each head
                if (enemyDied) {
                  unit.currentHealth = Math.min(unit.health, unit.currentHealth + unit.buff.value);
                  this.createHydraRegenEffect(unit);
                }
                
                this.impactEffects.push({
                  x: enemy.x,
                  y: enemy.y - 10,
                  life: 0.3,
                  maxLife: 0.3,
                  particles: Array.from({ length: 6 }, () => ({
                    x: 0,
                    y: 0,
                    vx: (Math.random() - 0.5) * 100,
                    vy: (Math.random() - 0.5) * 100
                  }))
                });
              }
            });
            
            this.createMultiHeadEffect(unit);
          }
        }
      }
    });

    // Update attack effects
    this.attackEffects.forEach(effect => {
      effect.life -= dt;
    });
    this.attackEffects = this.attackEffects.filter(e => e.life > 0);

    // Update impact effects
    this.impactEffects.forEach(effect => {
      effect.life -= dt;
      effect.particles.forEach(p => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      });
    });
    this.impactEffects = this.impactEffects.filter(e => e.life > 0);

    // Update projectiles
    this.projectiles.forEach(proj => {
      const dx = proj.targetX - proj.x;
      const dy = proj.targetY - proj.y;
      const distance = Math.hypot(dx, dy);
      
      if (distance < 5 || proj.target.currentHealth <= 0) {
        // Hit or target dead
        if (proj.target.currentHealth > 0) {
          let finalDamage = proj.damage;
          // Apply damage reduction buffs on hit (unless piercing)
          if (proj.target.buff && !proj.piercingShot) {
            if (proj.target.buff.type === 'thick_hide') {
              finalDamage *= proj.target.buff.value;
            }
          }
          
          // Apply armor piercing for ranged
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'armor_piercing' && proj.target.buff) {
            if (proj.target.buff.type === 'thick_hide' || proj.target.buff.type === 'armor_plating') {
              const armorReduction = proj.target.buff.value;
              const reducedArmor = 1 - ((1 - armorReduction) * 0.5);
              finalDamage = proj.damage * reducedArmor;
            }
          }
          
          // Mobile fortress protection
          const nearbyElephants = this.allUnits.filter(e => {
            if (e.team !== proj.target.team || e.currentHealth <= 0) return false;
            if (!e.buff || e.buff.type !== 'mobile_fortress') return false;
            const dist = Math.hypot(e.x - proj.target.x, e.y - proj.target.y);
            return dist < 100;
          });
          
          if (nearbyElephants.length > 0) {
            finalDamage *= 0.7;
            if (Math.random() < 0.15) {
              this.createMobileFortressEffect(proj.target);
            }
          }
          
          const targetDied = proj.target.currentHealth - finalDamage <= 0;
          proj.target.currentHealth -= finalDamage;
          
          // Dragon fire burn effect
          if (proj.dragonFire) {
            proj.target.burnDamage = proj.damage * 0.3;
            proj.target.burnTimer = 3;
            this.createDragonFireEffect(proj.target);
          }

          // Dragon breath burn effect
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'dragon_breath') {
            proj.target.burnDamage = proj.damage * 0.4;
            proj.target.burnTimer = 4;
            this.createDragonFireEffect(proj.target);
          }
          
          // Steam power burn effect
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'steam_power') {
            proj.target.burnDamage = proj.damage * 0.25;
            proj.target.burnTimer = 2;
            this.createSteamBurnEffect(proj.target);
          }
          
          // Lasso slow effect (ranged)
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'lasso') {
            proj.target.slowFactor = 0.7;
            proj.target.slowTimer = 2;
            this.createLassoEffect(proj.unitRef, proj.target);
          }
          
          // Rope 'Em Down slow effect (melee and ranged)
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'rope_em_down') {
            proj.target.slowFactor = proj.unitRef.buff.value;
            proj.target.slowTimer = 3;
            this.createRopeEmDownEffect(proj.unitRef, proj.target);
          }
          
          // Sonic Screech - slow attack speed (ranged)
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'sonic_screech') {
            proj.target.attackSlowFactor = 1 - proj.unitRef.buff.value;
            proj.target.attackSlowTimer = 3;
            this.createSonicScreechEffect(proj.unitRef, proj.target);
          }
          
          // Petrifying Gaze - slow movement (ranged)
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'petrifying_gaze' && Math.random() < proj.unitRef.buff.value) {
            proj.target.slowFactor = 0.3;
            proj.target.slowTimer = 2;
            this.createPetrifyingGazeEffect(proj.unitRef, proj.target);
          }
          
          // Deputize protection aura
          if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'deputize') {
            const nearbySheriffs = this.allUnits.filter(e => {
              if (e.team !== proj.unitRef.team || e.currentHealth <= 0) return false;
              if (!e.buff || e.buff.type !== 'deputize') return false;
              const dist = Math.hypot(e.x - proj.unitRef.x, e.y - proj.unitRef.y);
              return dist < 100;
            });
            
            if (nearbySheriffs.length > 0) {
              // Protection handled in damage application
            }
          }
          
          // Check if target died from ranged - activate predator's fury
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'predators_fury') {
            proj.unitRef.furyTimer = 3;
            this.createFuryEffect(proj.unitRef);
          }

          // Check if target died from ranged - activate plunder
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'plunder') {
            proj.unitRef.plunderActive = true;
            proj.unitRef.plunderTimer = 5;
            this.createPlunderEffect(proj.unitRef);
          }
          
          // Check if target died from ranged - activate pillage
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'pillage') {
            proj.unitRef.pillageActive = true;
            proj.unitRef.pillageTimer = 4;
            this.createPillageEffect(proj.unitRef);
          }
          
          // Check if target died from ranged - activate raid spoils
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'raid_spoils') {
            proj.unitRef.pillageActive = true;
            proj.unitRef.pillageTimer = 5;
            this.createRaidSpoilsEffect(proj.unitRef);
          }
          
          // Check if target died from ranged - activate harvest heal
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'harvest') {
            // Heal nearby allies
            const nearbyAllies = this.allUnits.filter(u => {
              if (u.team !== proj.unitRef.team || u.currentHealth <= 0) return false;
              const dist = Math.hypot(u.x - proj.unitRef.x, u.y - proj.unitRef.y);
              return dist < 80;
            });
            
            nearbyAllies.forEach(ally => {
              ally.currentHealth = Math.min(ally.health, ally.currentHealth + proj.unitRef.buff.value);
              this.createHarvestHealEffect(ally);
            });
          }
          
          // Check if target died from ranged - Hydra regeneration
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'regenerating_heads') {
            proj.unitRef.currentHealth = Math.min(proj.unitRef.health, proj.unitRef.currentHealth + proj.unitRef.buff.value);
            this.createHydraRegenEffect(proj.unitRef);
          }
          
          // Check if target died - activate wanted man stacks
          if (targetDied && proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'wanted_man') {
            if (!proj.unitRef.killStacks) proj.unitRef.killStacks = 0;
            proj.unitRef.killStacks = Math.min(proj.unitRef.killStacks + 1, 5);
            this.createWantedManKillEffect(proj.unitRef);
          }
          
          // Splash damage effect
          if (proj.isSplash) {
            this.createSplashEffect(proj.target.x, proj.target.y, proj.team);
            
            if (proj.broadside) {
              // Line splash damage
              const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  // Calculate if unit is in the line path
                  const dx = u.x - proj.target.x;
                  const dy = u.y - proj.target.y;
                  const distFromLine = Math.abs(dx * Math.sin(angle) - dy * Math.cos(angle));
                  const distAlongLine = Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle));
                  
                  if (distFromLine < 30 && distAlongLine < 80) {
                    let splashDamage = finalDamage * 0.6;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            } else if (proj.grapeshot) {
              // Cone splash damage from projectile
              const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
              const coneAngle = Math.PI / 3; // 60 degree cone
              
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dx = u.x - proj.target.x;
                  const dy = u.y - proj.target.y;
                  const dist = Math.hypot(dx, dy);
                  const enemyAngle = Math.atan2(dy, dx);
                  const angleDiff = Math.abs(((enemyAngle - angle + Math.PI) % (Math.PI * 2)) - Math.PI);
                  
                  if (dist < proj.unitRef.buff.value && angleDiff < coneAngle / 2) {
                    let splashDamage = finalDamage * 0.6;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
              
              this.createGrapeshotEffect(proj.unitRef, angle);
            } else if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'viking_raid') {
              // Viking raid splash damage
              const splashRadius = 50;
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dist = Math.hypot(u.x - proj.target.x, u.y - proj.target.y);
                  if (dist < splashRadius) {
                    let splashDamage = finalDamage * 0.6;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            } else if (proj.waterSlam) {
              // Water slam - large area splash
              const splashRadius = 70;
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dist = Math.hypot(u.x - proj.target.x, u.y - proj.target.y);
                  if (dist < splashRadius) {
                    let splashDamage = finalDamage * 0.7;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            } else if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'ocean_fury') {
              // Ocean fury - massive water wave splash
              const splashRadius = 85;
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dist = Math.hypot(u.x - proj.target.x, u.y - proj.target.y);
                  if (dist < splashRadius) {
                    let splashDamage = finalDamage * 0.75;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'norse_resilience') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
              
              // Create massive water wave visual effect
              this.createOceanFuryWaveEffect(proj.target.x, proj.target.y);
            } else if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'volley_fire') {
              // Volley fire splash damage
              const splashRadius = 35;
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dist = Math.hypot(u.x - proj.target.x, u.y - proj.target.y);
                  if (dist < splashRadius) {
                    let splashDamage = finalDamage * 0.4;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            } else if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'reaping') {
              // Reaping arc attack
              const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
              const arcAngle = Math.PI / 3; // 60 degree arc
              
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dx = u.x - proj.target.x;
                  const dy = u.y - proj.target.y;
                  const dist = Math.hypot(dx, dy);
                  const enemyAngle = Math.atan2(dy, dx);
                  const angleDiff = Math.abs(((enemyAngle - angle + Math.PI) % (Math.PI * 2)) - Math.PI);
                  
                  if (dist < proj.unitRef.buff.value && angleDiff < arcAngle) {
                    let splashDamage = finalDamage * 0.8;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            } else if (proj.unitRef && proj.unitRef.buff && proj.unitRef.buff.type === 'boulder_throw') {
              // Boulder splash damage
              const splashRadius = 50;
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dist = Math.hypot(u.x - proj.target.x, u.y - proj.target.y);
                  if (dist < splashRadius) {
                    let splashDamage = finalDamage * 0.6;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            } else {
              // Normal splash damage
              const splashRadius = proj.unitType === 'Crossbowman' ? 40 : 60;
              this.allUnits.forEach(u => {
                if (u.team !== proj.team && u !== proj.target && u.currentHealth > 0) {
                  const dist = Math.hypot(u.x - proj.target.x, u.y - proj.target.y);
                  if (dist < splashRadius) {
                    let splashDamage = finalDamage * 0.5;
                    if (u.buff && u.buff.type === 'thick_hide') {
                      splashDamage *= u.buff.value;
                    }
                    if (u.buff && u.buff.type === 'shield_wall') {
                      splashDamage *= u.buff.value;
                    }
                    u.currentHealth -= splashDamage;
                  }
                }
              });
            }
          }
          
          // Create impact effect
          this.impactEffects.push({
            x: proj.target.x,
            y: proj.target.y - 10,
            life: 0.3,
            maxLife: 0.3,
            particles: Array.from({ length: 6 }, () => ({
              x: 0,
              y: 0,
              vx: (Math.random() - 0.5) * 100,
              vy: (Math.random() - 0.5) * 100
            }))
          });
        }
        proj.dead = true;
      } else {
        // Move projectile
        const moveX = (dx / distance) * proj.speed * dt;
        const moveY = (dy / distance) * proj.speed * dt;
        proj.x += moveX;
        proj.y += moveY;
        
        // Update target position
        proj.targetX = proj.target.x;
        proj.targetY = proj.target.y;
      }
    });

    // Remove dead projectiles
    this.projectiles = this.projectiles.filter(p => !p.dead);

    // Update buff effects
    this.buffEffects.forEach(effect => {
      effect.life -= dt;
      if (effect.particles) {
        effect.particles.forEach(p => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.95;
          p.vy *= 0.95;
        });
      }
      if (effect.rings) {
        effect.rings.forEach(r => {
          r.radius += r.speed * dt;
          r.alpha *= 0.97;
        });
      }
    });
    this.buffEffects = this.buffEffects.filter(e => e.life > 0);

    // Remove dead units
    this.allUnits = this.allUnits.filter(u => {
      // Track damage taken for Labyrinth Fury
      if (u.buff && u.buff.type === 'labyrinth_fury') {
        const prevHealth = u.prevHealth || u.health;
        if (u.currentHealth < prevHealth) {
          if (!u.furyStacks) u.furyStacks = 0;
          u.furyStacks = Math.min(u.furyStacks + 1, 5);
          this.createLabyrinthFuryStackEffect(u);
        }
        u.prevHealth = u.currentHealth;
      }
      
      return u.currentHealth > 0;
    });
  }

  createRageEffect(unit) {
    // Adjust Y offset based on unit size
    let yOffset = 0;
    if (unit.name === 'Mammoth' || unit.name === 'T-Rex') {
      yOffset = -15;
    } else if (unit.name === 'Sabertooth') {
      yOffset = -8;
    } else {
      yOffset = -10;
    }

    this.buffEffects.push({
      type: 'rage',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 12 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 80,
        vy: -Math.random() * 100 - 50,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createPrecisionEffect(unit, target) {
    // Offset from unit weapon/head position
    let xOffset = unit.facing * 15;
    let yOffset = -12;
    
    this.buffEffects.push({
      type: 'precision',
      x: unit.x + xOffset,
      y: unit.y + yOffset,
      targetX: target.x,
      targetY: target.y,
      life: 0.3,
      maxLife: 0.3
    });
  }

  createReachEffect(unit, target) {
    // Start from pike/weapon tip
    let xOffset = unit.facing * 10;
    let yOffset = -8;

    this.buffEffects.push({
      type: 'reach',
      x: unit.x + xOffset,
      y: unit.y + yOffset,
      targetX: target.x,
      targetY: target.y,
      life: 0.4,
      maxLife: 0.4,
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 10 + i * 15,
        speed: 80,
        alpha: 1 - i * 0.2
      }))
    });
  }

  createFormationEffect(unit) {
    // Shield wall / formation effect
    let yOffset = -10;
    
    this.buffEffects.push({
      type: 'formation',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 8 }, (_, i) => ({
        angle: (i / 8) * Math.PI * 2,
        distance: 25,
        size: 2
      }))
    });
  }

  createFuryEffect(unit) {
    // Cat-like fury around the unit
    let yOffset = unit.name === 'Sabertooth' ? -8 : -10;
    
    this.buffEffects.push({
      type: 'fury',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.6,
      maxLife: 0.6,
      particles: Array.from({ length: 15 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        size: Math.random() * 4 + 2,
        angle: Math.random() * Math.PI * 2
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 120 + i * 30,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createHealEffect(unit) {
    // Divine healing light from above
    let yOffset = -15;
    if (unit.name === 'Knight') {
      yOffset = -20;
    }

    this.buffEffects.push({
      type: 'heal',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 8 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: -Math.random() * 30,
        vx: 0,
        vy: Math.random() * 60 + 40,
        size: Math.random() * 3 + 1
      }))
    });
  }

  createSplashEffect(x, y, team) {
    this.buffEffects.push({
      type: 'splash',
      x: x,
      y: y,
      life: 0.6,
      maxLife: 0.6,
      rings: Array.from({ length: 4 }, (_, i) => ({
        radius: 10,
        speed: 100 + i * 20,
        alpha: 1 - i * 0.15
      })),
      particles: Array.from({ length: 20 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: (Math.random() - 0.5) * 150,
        size: Math.random() * 4 + 2
      }))
    });
  }

  createDisciplineEffect(unit) {
    let yOffset = -10;
    
    this.buffEffects.push({
      type: 'discipline',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: -Math.random() * 20,
        vx: 0,
        vy: -Math.random() * 60 - 40,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createStampedeEffect(unit) {
    this.buffEffects.push({
      type: 'stampede',
      x: unit.x,
      y: unit.y,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 8 }, () => ({
        x: (Math.random() - 0.5) * 40,
        y: (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 100,
        vy: (Math.random() - 0.5) * 100,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createArmorPiercingEffect(unit, target) {
    this.buffEffects.push({
      type: 'armor_piercing',
      x: unit.x + unit.facing * 10,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 6 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 80,
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createMobileFortressEffect(unit) {
    this.buffEffects.push({
      type: 'mobile_fortress',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 10,
        speed: 60 + i * 15,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createDragonFireEffect(unit) {
    let yOffset = -10;
    
    this.buffEffects.push({
      type: 'dragon_fire',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 12 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 60,
        vy: -Math.random() * 80 - 40,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 80 + i * 20,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createBurnEffect(unit) {
    this.buffEffects.push({
      type: 'burn',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 5 }, () => ({
        x: (Math.random() - 0.5) * 15,
        y: (Math.random() - 0.5) * 15,
        vx: (Math.random() - 0.5) * 30,
        vy: -Math.random() * 50 - 30,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createHeadshotEffect(unit, target) {
    this.buffEffects.push({
      type: 'headshot',
      x: target.x,
      y: target.y - 15,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 8 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: -Math.random() * 100 - 50,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createTacticalEffect(unit) {
    this.buffEffects.push({
      type: 'tactical',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 6 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: unit.facing * 80 + (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 60,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createCloseQuartersEffect(unit, target) {
    this.buffEffects.push({
      type: 'close_quarters',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 8 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        size: Math.random() * 2 + 1
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 100 + i * 20,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createChargeEffect(unit) {
    let yOffset = unit.name === 'Mammoth' ? -15 : -10;
    
    this.buffEffects.push({
      type: 'charge',
      x: unit.x,
      y: unit.y + yOffset,
      life: 0.4,
      maxLife: 0.4,
      facing: unit.facing,
      particles: Array.from({ length: 10 }, () => ({
        x: -unit.facing * (Math.random() * 20 + 10),
        y: (Math.random() - 0.5) * 20,
        vx: -unit.facing * (Math.random() * 80 + 40),
        vy: (Math.random() - 0.5) * 60,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createPlunderEffect(unit) {
    this.buffEffects.push({
      type: 'plunder',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 12 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 80,
        vy: -Math.random() * 100 - 50,
        size: Math.random() * 3 + 1
      }))
    });
  }

  createPowderShotEffect(unit, target) {
    this.buffEffects.push({
      type: 'powder_shot',
      x: unit.x + unit.facing * 10,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 15 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 120,
        vy: (Math.random() - 0.5) * 120,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createSwashbucklerEffect(unit) {
    this.buffEffects.push({
      type: 'swashbuckler',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      facing: unit.facing,
      particles: Array.from({ length: 6 }, () => ({
        x: 0,
        y: 0,
        vx: unit.facing * (Math.random() * 100 + 50),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createCutthroatEffect(unit, target) {
    this.buffEffects.push({
      type: 'cutthroat',
      x: target.x,
      y: target.y - 15,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 10 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 100 - 50,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createQuickDrawEffect(unit, target) {
    this.buffEffects.push({
      type: 'quick_draw',
      x: unit.x + unit.facing * 10,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 12 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: (Math.random() - 0.5) * 150,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createBountyEffect(unit, target) {
    this.buffEffects.push({
      type: 'bounty',
      x: target.x,
      y: target.y - 15,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 10 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 100 - 50,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createLassoEffect(unit, target) {
    this.buffEffects.push({
      type: 'lasso',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.5,
      maxLife: 0.5
    });
  }

  createRopeEmDownEffect(unit, target) {
    this.buffEffects.push({
      type: 'rope_em_down',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.6,
      maxLife: 0.6
    });
  }

  createDeadeyeEffect(unit, target) {
    this.buffEffects.push({
      type: 'deadeye',
      x: unit.x + unit.facing * 10,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 8 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 100,
        vy: (Math.random() - 0.5) * 100,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createDeputizeEffect(unit) {
    this.buffEffects.push({
      type: 'deputize',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 10,
        speed: 70 + i * 20,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createWantedManEffect(unit) {
    this.buffEffects.push({
      type: 'wanted_man',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      stacks: unit.killStacks || 0,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 80,
        vy: -Math.random() * 60 - 40,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createWantedManKillEffect(unit) {
    this.buffEffects.push({
      type: 'wanted_man_kill',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      stacks: unit.killStacks || 0,
      particles: Array.from({ length: 15 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 100 - 60,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 100 + i * 25,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createIronHorseEffect(unit) {
    this.buffEffects.push({
      type: 'iron_horse',
      x: unit.x,
      y: unit.y,
      life: 0.3,
      maxLife: 0.3,
      facing: unit.facing,
      particles: Array.from({ length: 12 }, () => ({
        x: (Math.random() - 0.5) * 35,
        y: (Math.random() - 0.5) * 35,
        vx: -unit.facing * (Math.random() * 100 + 60),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createSteamBurnEffect(unit) {
    this.buffEffects.push({
      type: 'steam_burn',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 8 }, () => ({
        x: (Math.random() - 0.5) * 15,
        y: (Math.random() - 0.5) * 15,
        vx: (Math.random() - 0.5) * 40,
        vy: -Math.random() * 60 - 40,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createLawAndOrderEffect(unit) {
    this.buffEffects.push({
      type: 'law_and_order',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 8 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: 0,
        vy: -Math.random() * 50 - 30,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createPillageEffect(unit) {
    this.buffEffects.push({
      type: 'pillage',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 80,
        vy: -Math.random() * 80 - 40,
        size: Math.random() * 3 + 1
      }))
    });
  }

  createWarlordEffect(unit) {
    this.buffEffects.push({
      type: 'warlord',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 10,
        speed: 80 + i * 20,
        alpha: 1 - i * 0.3
      }))
    });
  }

  draw() {
    // Green grassland background with texture
    const ctx = this.ctx;
    
    // Base grass color
    ctx.fillStyle = '#2d5016';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    
    // Add grass texture
    ctx.fillStyle = '#3a6b2a';
    for (let i = 0; i < 100; i++) {
      const x = Math.random() * this.canvas.width;
      const y = Math.random() * this.canvas.height;
      ctx.fillRect(x, y, 2, 2);
    }

    // Draw rocks (behind units)
    this.rocks.forEach(rock => {
      ctx.save();
      ctx.translate(rock.x, rock.y);
      ctx.rotate(rock.rotation);
      ctx.scale(rock.size, rock.size);
      
      ctx.fillStyle = '#5a5a5a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#4a4a4a';
      ctx.beginPath();
      ctx.ellipse(-5, -3, 8, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });

    // Draw attack effects
    this.attackEffects.forEach(effect => {
      const alpha = effect.life / effect.maxLife;
      ctx.save();
      ctx.translate(effect.x, effect.y);
      ctx.rotate(effect.rotation);
      ctx.globalAlpha = alpha;
      
      const color = effect.team === 'blue' ? '#4a9eff' : '#ff4a4a';
      
      // Draw slash arc
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 20, -0.5, 0.5);
      ctx.stroke();
      
      ctx.restore();
    });

    // Draw impact effects
    this.impactEffects.forEach(effect => {
      const alpha = effect.life / effect.maxLife;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#ffaa00';
      effect.particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(effect.x + p.x, effect.y + p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    });

    // Draw buff effects
    this.buffEffects.forEach(effect => {
      const ctx = this.ctx;
      const alpha = effect.life / effect.maxLife;
      
      if (effect.type === 'rage') {
        ctx.save();
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = `hsl(${Math.random() * 30}, 100%, 50%)`;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'fury') {
        ctx.save();
        ctx.strokeStyle = '#ff00aa';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ff00aa';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.save();
          ctx.translate(effect.x + p.x, effect.y + p.y);
          ctx.rotate(p.angle);
          ctx.fillStyle = '#ff0088';
          ctx.shadowColor = '#ff00aa';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(p.size * 2, 0);
          ctx.lineTo(p.size * 1.5, p.size);
          ctx.lineTo(p.size, 0);
          ctx.lineTo(p.size * 1.5, -p.size);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      } else if (effect.type === 'heal') {
        ctx.save();
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffdd00';
          ctx.shadowColor = '#ffff00';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Cross shape
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(effect.x + p.x - p.size, effect.y + p.y);
          ctx.lineTo(effect.x + p.x + p.size, effect.y + p.y);
          ctx.moveTo(effect.x + p.x, effect.y + p.y - p.size);
          ctx.lineTo(effect.x + p.x, effect.y + p.y + p.size);
          ctx.stroke();
        });
        ctx.restore();
      } else if (effect.type === 'precision') {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#00ff88';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        // Targeting reticle
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 15, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(effect.targetX - 20, effect.targetY);
        ctx.lineTo(effect.targetX + 20, effect.targetY);
        ctx.moveTo(effect.targetX, effect.targetY - 20);
        ctx.lineTo(effect.targetX, effect.targetY + 20);
        ctx.stroke();
        ctx.restore();
      } else if (effect.type === 'reach') {
        ctx.save();
        ctx.strokeStyle = '#ff8800';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ff8800';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        ctx.restore();
      } else if (effect.type === 'formation') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Draw shield symbols around unit
        effect.particles.forEach(p => {
          const x = effect.x + Math.cos(p.angle) * p.distance;
          const y = effect.y + Math.sin(p.angle) * p.distance;
          
          ctx.fillStyle = '#4488ff';
          ctx.strokeStyle = '#2266dd';
          ctx.lineWidth = 1;
          
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.angle);
          
          // Small shield shape
          ctx.beginPath();
          ctx.moveTo(0, -4);
          ctx.lineTo(3, -2);
          ctx.lineTo(3, 2);
          ctx.lineTo(0, 4);
          ctx.lineTo(-3, 2);
          ctx.lineTo(-3, -2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          
          ctx.restore();
        });
        
        ctx.restore();
      } else if (effect.type === 'splash') {
        ctx.save();
        ctx.strokeStyle = '#ff6600';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha * 0.8;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ff8800';
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'discipline') {
        ctx.save();
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#d4af37';
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'stampede') {
        ctx.save();
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b4513';
          ctx.shadowColor = '#a0522d';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'dragon_fire') {
        ctx.save();
        ctx.strokeStyle = '#ff4400';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          const gradient = ctx.createRadialGradient(
            effect.x + p.x, effect.y + p.y, 0,
            effect.x + p.x, effect.y + p.y, p.size
          );
          gradient.addColorStop(0, '#ff6600');
          gradient.addColorStop(0.5, '#ff4400');
          gradient.addColorStop(1, '#cc0000');
          
          ctx.fillStyle = gradient;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'burn') {
        ctx.save();
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = `hsl(${Math.random() * 30 + 10}, 100%, 50%)`;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'tactical') {
        ctx.save();
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#00ff00';
          ctx.shadowColor = '#00ff00';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      } else if (effect.type === 'close_quarters') {
        ctx.save();
        
        // Danger zone indicator
        ctx.strokeStyle = '#ff0000';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ff0000';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        // Impact particles
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ff4400';
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Line to target
        ctx.globalAlpha = alpha * 0.6;
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.restore();
      } else if (effect.type === 'charge') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Dust cloud particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#a0826d';
          ctx.shadowColor = '#8b7355';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Motion lines
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = alpha * (0.7 - i * 0.2);
          ctx.beginPath();
          ctx.moveTo(effect.x - effect.facing * (10 + i * 5), effect.y - 8 + i * 4);
          ctx.lineTo(effect.x - effect.facing * (20 + i * 8), effect.y - 8 + i * 4);
          ctx.stroke();
        }
        
        ctx.restore();
      } else if (effect.type === 'plunder') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Gold coins
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffd700';
          ctx.shadowColor = '#ffaa00';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Coin shine
          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(effect.x + p.x - 1, effect.y + p.y - 1, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      } else if (effect.type === 'powder_shot') {
        ctx.save();
        
        // Muzzle flash
        ctx.fillStyle = '#ff8800';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 8 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        // Smoke particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#888888';
          ctx.shadowColor = '#666666';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Flash line to target
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 3;
        ctx.globalAlpha = alpha * 0.7;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        ctx.restore();
      } else if (effect.type === 'swashbuckler') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Speed slashes
        effect.particles.forEach(p => {
          ctx.fillStyle = '#00ddff';
          ctx.shadowColor = '#00aaff';
          ctx.shadowBlur = 8;
          
          ctx.save();
          ctx.translate(effect.x + p.x, effect.y + p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          
          // Slash mark
          ctx.fillRect(0, -p.size/2, p.size * 3, p.size);
          
          ctx.restore();
        });
        
        ctx.restore();
      } else if (effect.type === 'cutthroat') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Blood spray effect
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b0000';
          ctx.shadowColor = '#ff0000';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Slash marks
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(effect.x - 8, effect.y - 5);
        ctx.lineTo(effect.x + 8, effect.y + 5);
        ctx.moveTo(effect.x - 8, effect.y + 5);
        ctx.lineTo(effect.x + 8, effect.y - 5);
        ctx.stroke();
        
        ctx.restore();
      } else if (effect.type === 'armor_piercing') {
        ctx.save();
        
        // Penetrating beam
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#00ffff';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = alpha;
        
        ctx.setLineDash([4, 2]);
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Piercing particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#0ff';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Sharp point indicator at target
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
          const x1 = effect.targetX + Math.cos(angle) * 8;
          const y1 = effect.targetY + Math.sin(angle) * 8;
          const x2 = effect.targetX + Math.cos(angle) * 12;
          const y2 = effect.targetY + Math.sin(angle) * 12;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        
        ctx.restore();
      } else if (effect.type === 'mobile_fortress') {
        ctx.save();
        
        // Protective shield rings
        ctx.strokeStyle = '#d4af37';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        // Fortress symbol
        ctx.globalAlpha = alpha * 0.8;
        ctx.fillStyle = '#d4af37';
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 1.5;
        
        // Castle tower shape
        ctx.beginPath();
        ctx.rect(effect.x - 6, effect.y - 8, 12, 10);
        ctx.fill();
        ctx.stroke();
        
        // Battlements
        for (let i = 0; i < 3; i++) {
          ctx.fillRect(effect.x - 5 + i * 4, effect.y - 10, 2, 2);
        }
        
        ctx.restore();
      } else if (effect.type === 'quick_draw') {
        ctx.save();
        
        // Lightning-fast bullet trail
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 15;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        // Muzzle flash burst
        ctx.fillStyle = '#ff8800';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 10 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        // Speed particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffcc00';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      } else if (effect.type === 'bounty') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Wanted poster / target marker
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 12;
        
        // Target crosshair
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 15, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(effect.x - 20, effect.y);
        ctx.lineTo(effect.x - 12, effect.y);
        ctx.moveTo(effect.x + 12, effect.y);
        ctx.lineTo(effect.x + 20, effect.y);
        ctx.moveTo(effect.x, effect.y - 20);
        ctx.lineTo(effect.x, effect.y - 12);
        ctx.moveTo(effect.x, effect.y + 12);
        ctx.lineTo(effect.x, effect.y + 20);
        ctx.stroke();
        
        // Dollar sign particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffd700';
          ctx.shadowColor = '#ffaa00';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      } else if (effect.type === 'lasso') {
        ctx.save();
        
        // Lasso rope
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#8b7355';
        ctx.shadowBlur = 8;
        ctx.globalAlpha = alpha;
        
        // Wavy rope
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        
        const dx = effect.targetX - effect.x;
        const dy = effect.targetY - effect.y;
        const dist = Math.hypot(dx, dy);
        const steps = 10;
        
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const x = effect.x + dx * t;
          const y = effect.y + dy * t;
          const wave = Math.sin(t * Math.PI * 3) * 5;
          const perpX = -dy / dist;
          const perpY = dx / dist;
          ctx.lineTo(x + perpX * wave, y + perpY * wave);
        }
        
        ctx.stroke();
        
        // Lasso loop at target
        ctx.strokeStyle = '#c9a335';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 12, 0, Math.PI * 2);
        ctx.stroke();
        
        // Restraint effect
        ctx.fillStyle = 'rgba(212, 165, 116, 0.3)';
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 15, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (effect.type === 'rope_em_down') {
        ctx.save();
        
        // Enhanced lasso rope with glow
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ffa500';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = alpha;
        
        // Wavy rope with energy
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        
        const dx = effect.targetX - effect.x;
        const dy = effect.targetY - effect.y;
        const dist = Math.hypot(dx, dy);
        const steps = 12;
        
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const x = effect.x + dx * t;
          const y = effect.y + dy * t;
          const wave = Math.sin(t * Math.PI * 4) * 6;
          const perpX = -dy / dist;
          const perpY = dx / dist;
          ctx.lineTo(x + perpX * wave, y + perpY * wave);
        }
        
        ctx.stroke();
        
        // Tightening lasso loop
        ctx.strokeStyle = '#ffa500';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 14, 0, Math.PI * 2);
        ctx.stroke();
        
        // Binding effect
        ctx.fillStyle = 'rgba(255, 165, 0, 0.4)';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 18, 0, Math.PI * 2);
        ctx.fill();
        
        // Rope coils around target
        ctx.strokeStyle = '#c9a335';
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * 0.8;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(effect.targetX, effect.targetY - 5 + i * 5, 12 - i * 2, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'deadeye') {
        ctx.save();
        
        // Perfect aim beam
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 15;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        // Precision crosshair at target
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 15, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(effect.targetX - 20, effect.targetY);
        ctx.lineTo(effect.targetX - 12, effect.targetY);
        ctx.moveTo(effect.targetX + 12, effect.targetY);
        ctx.lineTo(effect.targetX + 20, effect.targetY);
        ctx.moveTo(effect.targetX, effect.targetY - 20);
        ctx.lineTo(effect.targetX, effect.targetY - 12);
        ctx.moveTo(effect.targetX, effect.targetY + 12);
        ctx.lineTo(effect.targetX, effect.targetY + 20);
        ctx.stroke();
        
        // Perfect shot particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffaa00';
          ctx.shadowBlur = 8;
          ctx.globalAlpha = alpha * 0.8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'deputize') {
        ctx.save();
        
        // Sheriff badge protection aura
        ctx.strokeStyle = '#ffd700';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Badge star glow
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
          const x = effect.x + Math.cos(angle) * 8;
          const y = effect.y + Math.sin(angle) * 8;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'wanted_man') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Wanted poster bounty particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b0000';
          ctx.shadowColor = '#ff0000';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Kill count indicator
        ctx.fillStyle = '#ffd700';
        ctx.shadowColor = '#ffaa00';
        ctx.shadowBlur = 10;
        ctx.font = 'bold 12px Noto Sans';
        ctx.textAlign = 'center';
        ctx.fillText(`x${effect.stacks}`, effect.x, effect.y - 12);
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'wanted_man_kill') {
        ctx.save();
        
        // Bounty collected burst
        ctx.strokeStyle = '#ffd700';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Gold coins
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffd700';
          ctx.shadowColor = '#ffaa00';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Coin shine
          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(effect.x + p.x - 0.5, effect.y + p.y - 0.5, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Kill count
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 12;
        ctx.font = 'bold 14px Noto Sans';
        ctx.textAlign = 'center';
        ctx.fillText(`+BOUNTY x${effect.stacks}`, effect.x, effect.y + 15);
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'iron_horse') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Steam and metal debris
        effect.particles.forEach(p => {
          ctx.fillStyle = '#888';
          ctx.shadowColor = '#aaa';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Ramming impact waves
        ctx.strokeStyle = '#ff6600';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff8800';
        ctx.shadowBlur = 12;
        
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = alpha * (0.8 - i * 0.2);
          const offsetX = effect.facing * (i * 8);
          ctx.beginPath();
          ctx.arc(effect.x + offsetX, effect.y, 10 + i * 5, 0, Math.PI * 2);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'steam_burn') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Steam/smoke particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#cccccc';
          ctx.shadowColor = '#aaaaaa';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Heat shimmer
        ctx.fillStyle = 'rgba(255, 100, 0, 0.3)';
        ctx.shadowColor = '#ff6600';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 8, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (effect.type === 'law_and_order') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Badge/star particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#c0c0c0';
          ctx.shadowColor = '#ffffff';
          ctx.shadowBlur = 10;
          
          // Draw small star badge
          ctx.save();
          ctx.translate(effect.x + p.x, effect.y + p.y);
          
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
            const x = Math.cos(angle) * p.size;
            const y = Math.sin(angle) * p.size;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.fill();
          
          ctx.restore();
        });
        
        ctx.restore();
      } else if (effect.type === 'pillage') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Gold and treasures
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffd700';
          ctx.shadowColor = '#ffaa00';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Shine
          ctx.fillStyle = '#ffff00';
          ctx.beginPath();
          ctx.arc(effect.x + p.x - 0.5, effect.y + p.y - 0.5, p.size * 0.4, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      } else if (effect.type === 'warlord') {
        ctx.save();
        
        // Leadership aura rings
        ctx.strokeStyle = '#d4af37';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = 1;
        ctx.restore();
      } else if (effect.type === 'blade_fury') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Spinning blade marks
        effect.particles.forEach(p => {
          ctx.fillStyle = '#4af';
          ctx.shadowColor = '#6cf';
          ctx.shadowBlur = 8;
          
          ctx.save();
          ctx.translate(effect.x + p.x, effect.y + p.y);
          ctx.rotate(Math.atan2(p.vy, p.vx));
          
          // Blade slash
          ctx.fillRect(0, -p.size/2, p.size * 3, p.size);
          
          ctx.restore();
        });
        
        ctx.restore();
      } else if (effect.type === 'skirmisher') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Swift movement lines
        effect.particles.forEach(p => {
          ctx.fillStyle = '#4a9eff';
          ctx.shadowColor = '#6ab8ff';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      } else if (effect.type === 'thermopylae') {
        ctx.save();
        
        // Epic last stand aura
        ctx.strokeStyle = '#ff0000';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        // Power burst particles
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          const gradient = ctx.createRadialGradient(
            effect.x + p.x, effect.y + p.y, 0,
            effect.x + p.x, effect.y + p.y, p.size
          );
          gradient.addColorStop(0, '#ffaa00');
          gradient.addColorStop(0.5, '#ff4400');
          gradient.addColorStop(1, '#cc0000');
          
          ctx.fillStyle = gradient;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.restore();
      } else if (effect.type === 'phalanx') {
        ctx.save();
        
        // Formation shield rings
        ctx.strokeStyle = '#8b6914';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#d4af37';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = 1;
        ctx.restore();
      } else if (effect.type === 'dash') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Speed trail particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ff4400';
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Motion blur lines
        ctx.strokeStyle = '#ff8800';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = alpha * (0.8 - i * 0.15);
          ctx.beginPath();
          ctx.moveTo(effect.x - effect.facing * (8 + i * 4), effect.y - 6 + i * 3);
          ctx.lineTo(effect.x - effect.facing * (18 + i * 6), effect.y - 6 + i * 3);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.restore();
      } else if (effect.type === 'sneak') {
        ctx.save();
        
        // Stealth shimmer particles
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#9370db';
          ctx.shadowColor = '#8a2be2';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Stealth trail line
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.globalAlpha = alpha * 0.6;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Ambush indicator at target
        ctx.strokeStyle = '#8a2be2';
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(effect.targetX, effect.targetY, 12, 0, Math.PI * 2);
        ctx.stroke();
        
        for (let i = 0; i < 4; i++) {
          const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
          const x1 = effect.targetX + Math.cos(angle) * 8;
          const y1 = effect.targetY + Math.sin(angle) * 8;
          const x2 = effect.targetX + Math.cos(angle) * 14;
          const y2 = effect.targetY + Math.sin(angle) * 14;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.restore();
      } else if (effect.type === 'water_slam') {
        ctx.save();
        
        // Water splash waves
        ctx.strokeStyle = '#4a9eff';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = 0.8 - i * 0.2;
          ctx.beginPath();
          // Wavy splash rings
          for (let j = 0; j <= 12; j++) {
            const angle = (j / 12) * Math.PI * 2;
            const radius = 6 + i * 3;
            const wave = Math.sin(j * 2) * 1.5;
            const x = Math.cos(angle) * (radius + wave);
            const y = Math.sin(angle) * (radius + wave);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        
        // Water droplets
        ctx.fillStyle = '#6ab8ff';
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          const x = Math.cos(angle) * 10;
          const y = Math.sin(angle) * 10;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'water_slam') {
        ctx.save();
        
        // Central water impact
        ctx.fillStyle = '#4a9eff';
        ctx.shadowColor = '#6ab8ff';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 8 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        // Water splash waves
        ctx.strokeStyle = '#4a9eff';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = 0.8 - i * 0.2;
          ctx.beginPath();
          // Wavy splash rings
          for (let j = 0; j <= 16; j++) {
            const angle = (j / 16) * Math.PI * 2;
            const radius = 10 + i * 5;
            const wave = Math.sin(j * 3) * 2;
            const x = effect.x + Math.cos(angle) * (radius + wave);
            const y = effect.y + Math.sin(angle) * (radius + wave);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        
        // Water spray particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#6ab8ff';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Water droplets
        ctx.fillStyle = '#87ceeb';
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2;
          const distance = 15 + Math.sin(alpha * Math.PI) * 5;
          const x = effect.x + Math.cos(angle) * distance;
          const y = effect.y + Math.sin(angle) * distance;
          ctx.globalAlpha = 0.7;
          ctx.beginPath();
          ctx.arc(x, y, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'berserker_jump') {
        ctx.save();
        
        // Explosive jump impact
        ctx.strokeStyle = '#ff4400';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Rage particles
        effect.particles.forEach(p => {
          const gradient = ctx.createRadialGradient(
            effect.x + p.x, effect.y + p.y, 0,
            effect.x + p.x, effect.y + p.y, p.size
          );
          gradient.addColorStop(0, '#ff8800');
          gradient.addColorStop(0.5, '#ff4400');
          gradient.addColorStop(1, '#cc0000');
          
          ctx.fillStyle = gradient;
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'harvest_heal') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Golden wheat particles rising up
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ffd700';
          ctx.shadowColor = '#ffaa00';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Wheat grain shape
          ctx.fillStyle = '#f5deb3';
          ctx.fillRect(effect.x + p.x - 0.5, effect.y + p.y - 1, 1, 2);
        });
        
        // Healing glow
        ctx.fillStyle = 'rgba(144, 238, 144, 0.5)';
        ctx.shadowColor = '#90ee90';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 8 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'loyal_companion') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Excited movement particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b4513';
          ctx.shadowColor = '#a0522d';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Speed lines
        ctx.strokeStyle = '#d2691e';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = alpha * (0.8 - i * 0.2);
          ctx.beginPath();
          ctx.moveTo(effect.x - effect.facing * (8 + i * 3), effect.y - 5 + i * 2);
          ctx.lineTo(effect.x - effect.facing * (16 + i * 5), effect.y - 5 + i * 2);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'plow_through') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Dirt and debris particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b7355';
          ctx.shadowColor = '#a0826d';
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Plow trail effect
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 3;
        ctx.globalAlpha = alpha * 0.7;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(effect.x - effect.facing * (5 + i * 4), effect.y - 8 + i * 3);
          ctx.lineTo(effect.x - effect.facing * (15 + i * 6), effect.y - 8 + i * 3);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'sea_dog') {
        ctx.save();
        
        // Crew spirit rings
        ctx.strokeStyle = '#ffd700';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ffd700';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Pirate flag particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b0000';
          ctx.shadowColor = '#ff0000';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'black_powder') {
        ctx.save();
        
        // Massive explosion rings
        ctx.strokeStyle = '#ff8800';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ffaa00';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        // Explosive blast to target
        ctx.globalAlpha = alpha * 0.8;
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 4;
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        // Explosion particles
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          const gradient = ctx.createRadialGradient(
            effect.x + p.x, effect.y + p.y, 0,
            effect.x + p.x, effect.y + p.y, p.size
          );
          gradient.addColorStop(0, '#ffff00');
          gradient.addColorStop(0.5, '#ff8800');
          gradient.addColorStop(1, '#cc0000');
          
          ctx.fillStyle = gradient;
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'boarding_action') {
        ctx.save();
        
        // Leap impact rings
        ctx.strokeStyle = '#ff6600';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ff8800';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Battle rage particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b0000';
          ctx.shadowColor = '#ff0000';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Cutlass slashes
        ctx.strokeStyle = '#aaa';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(effect.x - 10, effect.y - 8);
        ctx.lineTo(effect.x + 10, effect.y + 8);
        ctx.moveTo(effect.x + 10, effect.y - 8);
        ctx.lineTo(effect.x - 10, effect.y + 8);
        ctx.stroke();
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'grapeshot') {
        ctx.save();
        
        // Cone spread particles
        ctx.globalAlpha = alpha;
        effect.particles.forEach(p => {
          ctx.fillStyle = '#666';
          ctx.shadowColor = '#888';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Cone indicator
        ctx.strokeStyle = '#ff8800';
        ctx.lineWidth = 2;
        ctx.globalAlpha = alpha * 0.5;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(
          effect.x + Math.cos(effect.angle - Math.PI / 6) * 60,
          effect.y + Math.sin(effect.angle - Math.PI / 6) * 60
        );
        ctx.lineTo(
          effect.x + Math.cos(effect.angle + Math.PI / 6) * 60,
          effect.y + Math.sin(effect.angle + Math.PI / 6) * 60
        );
        ctx.closePath();
        ctx.stroke();
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'jolly_roger') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Skull particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#f5f5dc';
          ctx.shadowColor = '#8b0000';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          
          // Cross bones mini
          ctx.strokeStyle = '#f5f5dc';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(effect.x + p.x - 1, effect.y + p.y - 1);
          ctx.lineTo(effect.x + p.x + 1, effect.y + p.y + 1);
          ctx.moveTo(effect.x + p.x + 1, effect.y + p.y - 1);
          ctx.lineTo(effect.x + p.x - 1, effect.y + p.y + 1);
          ctx.stroke();
        });
        
        // Fear aura
        ctx.strokeStyle = '#8b0000';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 12, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'ocean_fury_wave') {
        ctx.save();
        
        // Massive water impact center
        ctx.fillStyle = '#1e90ff';
        ctx.shadowColor = '#4169e1';
        ctx.shadowBlur = 20;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 15 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        // Huge water splash waves
        ctx.strokeStyle = '#1e90ff';
        ctx.lineWidth = 4;
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.shadowBlur = 15;
          ctx.beginPath();
          // Massive wavy splash rings
          for (let j = 0; j <= 20; j++) {
            const angle = (j / 20) * Math.PI * 2;
            const radius = r.radius;
            const wave = Math.sin(j * 5) * 4;
            const x = effect.x + Math.cos(angle) * (radius + wave);
            const y = effect.y + Math.sin(angle) * (radius + wave);
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Water spray particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#87ceeb';
          ctx.shadowBlur = 12;
          ctx.globalAlpha = alpha * 0.8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Large water droplets
        ctx.fillStyle = '#b0e0e6';
        for (let i = 0; i < 15; i++) {
          const angle = (i / 15) * Math.PI * 2;
          const distance = 20 + Math.sin(alpha * Math.PI * 2) * 10;
          const x = effect.x + Math.cos(angle) * distance;
          const y = effect.y + Math.sin(angle) * distance;
          ctx.globalAlpha = 0.7 * alpha;
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Foam effect
        ctx.fillStyle = '#f0f8ff';
        ctx.globalAlpha = alpha * 0.5;
        for (let i = 0; i < 20; i++) {
          const angle = Math.random() * Math.PI * 2;
          const distance = Math.random() * 25;
          const x = effect.x + Math.cos(angle) * distance;
          const y = effect.y + Math.sin(angle) * distance;
          ctx.beginPath();
          ctx.arc(x, y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'labyrinth_rage') {
        ctx.save();
        
        // Rage burst
        ctx.strokeStyle = '#8b4513';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#a0826d';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Bull rage particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ff4400';
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'swift_shot') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Speed trail particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b7355';
          ctx.shadowColor = '#a0826d';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Motion blur lines
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          ctx.globalAlpha = alpha * (0.8 - i * 0.2);
          ctx.beginPath();
          ctx.moveTo(effect.x - effect.facing * (8 + i * 4), effect.y - 5 + i * 3);
          ctx.lineTo(effect.x - effect.facing * (16 + i * 6), effect.y - 5 + i * 3);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'dive_strike') {
        ctx.save();
        
        // Diving attack trail
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#8a2be2';
        ctx.shadowBlur = 12;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        // Talon strikes
        ctx.fillStyle = '#ffd700';
        ctx.shadowBlur = 10;
        effect.particles.forEach(p => {
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'multi_head') {
        ctx.save();
        
        // Multiple attack bursts
        ctx.strokeStyle = '#228b22';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#32cd32';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Hydra bite particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#1e7a1e';
          ctx.shadowColor = '#228b22';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'labyrinth_fury') {
        ctx.save();
        
        // Rage burst
        ctx.strokeStyle = '#8b0000';
        effect.rings.forEach(r => {
          ctx.globalAlpha = r.alpha * alpha;
          ctx.lineWidth = 3;
          ctx.shadowColor = '#ff0000';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(effect.x, effect.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Fury particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ff4400';
          ctx.shadowColor = '#ff6600';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Stack counter
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 10;
        ctx.font = 'bold 14px Noto Sans';
        ctx.textAlign = 'center';
        ctx.fillText(`FURY x${effect.stacks}`, effect.x, effect.y + 15);
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'labyrinth_fury_stack') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Stack gain particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#ff0000';
          ctx.shadowColor = '#ff4400';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // +1 indicator
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 12;
        ctx.font = 'bold 16px Noto Sans';
        ctx.textAlign = 'center';
        ctx.fillText('+FURY', effect.x, effect.y - 10);
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'wild_hunt') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Hunt trail particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#8b7355';
          ctx.shadowColor = '#a0826d';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Speed lines
        ctx.strokeStyle = '#d4a574';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          ctx.globalAlpha = alpha * (0.8 - i * 0.15);
          ctx.beginPath();
          ctx.moveTo(effect.x - effect.facing * (10 + i * 5), effect.y - 5 + i * 3);
          ctx.lineTo(effect.x - effect.facing * (20 + i * 8), effect.y - 5 + i * 3);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'sonic_screech') {
        ctx.save();
        
        // Sound wave rings
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#8a2be2';
        ctx.shadowBlur = 12;
        
        effect.particles.forEach(p => {
          const progress = 1 - (effect.life / effect.maxLife);
          const x = effect.x + Math.cos(p.angle) * p.distance * progress;
          const y = effect.y + Math.sin(p.angle) * p.distance * progress;
          
          ctx.globalAlpha = alpha * (1 - progress);
          ctx.beginPath();
          ctx.arc(x, y, 3, 0, Math.PI * 2);
          ctx.stroke();
        });
        
        ctx.globalAlpha = alpha;
        
        // Screech wave lines to target
        ctx.strokeStyle = '#9370db';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 3]);
        ctx.globalAlpha = alpha * 0.7;
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'petrifying_gaze') {
        ctx.save();
        
        // Eye beam
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 4;
        ctx.shadowColor = '#ff6600';
        ctx.shadowBlur = 15;
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.moveTo(effect.x, effect.y);
        ctx.lineTo(effect.targetX, effect.targetY);
        ctx.stroke();
        
        // Eye glow
        ctx.fillStyle = '#ff6600';
        ctx.shadowBlur = 20;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 6 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        // Petrification particles
        effect.particles.forEach(p => {
          ctx.fillStyle = '#888';
          ctx.shadowColor = '#666';
          ctx.shadowBlur = 10;
          ctx.globalAlpha = alpha * 0.8;
          ctx.beginPath();
          ctx.arc(effect.targetX + p.x, effect.targetY + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      } else if (effect.type === 'hydra_regen') {
        ctx.save();
        ctx.globalAlpha = alpha;
        
        // Regeneration particles rising up
        effect.particles.forEach(p => {
          const gradient = ctx.createRadialGradient(
            effect.x + p.x, effect.y + p.y, 0,
            effect.x + p.x, effect.y + p.y, p.size
          );
          gradient.addColorStop(0, '#32cd32');
          gradient.addColorStop(0.5, '#228b22');
          gradient.addColorStop(1, '#1e7a1e');
          
          ctx.fillStyle = gradient;
          ctx.shadowColor = '#32cd32';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        });
        
        // Healing glow
        ctx.fillStyle = 'rgba(50, 205, 50, 0.5)';
        ctx.shadowColor = '#32cd32';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 10 * alpha, 0, Math.PI * 2);
        ctx.fill();
        
        // +HP text
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#32cd32';
        ctx.shadowBlur = 12;
        ctx.font = 'bold 14px Noto Sans';
        ctx.textAlign = 'center';
        ctx.fillText('+30 HP', effect.x, effect.y + 20);
        
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
        ctx.restore();
      }
    });

    // Draw projectiles
    this.projectiles.forEach(proj => {
      const ctx = this.ctx;
      
      if (proj.unitType === 'Hunter') {
        // Spear projectile
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);
        
        // Add motion trail
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = proj.team === 'blue' ? '#4a9eff' : '#ff4a4a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-10, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();
        ctx.globalAlpha = 1;
        
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(12, 0);
        ctx.stroke();
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(16, -2);
        ctx.lineTo(16, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (proj.unitType === 'Catapult') {
        // Boulder projectile with trail
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        
        // Motion trail
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = proj.team === 'blue' ? '#4a9eff' : '#ff4a4a';
        for (let i = 1; i <= 3; i++) {
          const trailX = proj.x - Math.cos(angle) * i * 8;
          const trailY = proj.y - Math.sin(angle) * i * 8;
          ctx.beginPath();
          ctx.arc(trailX, trailY, 8 - i, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Boulder
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#555';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Glow
        ctx.fillStyle = 'rgba(255, 102, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 14, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Crossbowman') {
        // Explosive bolt projectile
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);
        
        // Bolt shaft
        ctx.fillStyle = '#654321';
        ctx.fillRect(-4, -1, 10, 2);
        
        // Explosive head
        ctx.fillStyle = '#ff6600';
        ctx.shadowColor = '#ff8800';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(6, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Sparks trail
        ctx.globalAlpha = 0.7;
        ctx.fillStyle = '#ffaa00';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-2 - i * 3, (Math.random() - 0.5) * 2, 1, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      } else if (proj.unitType === 'Infantry') {
        // Bullet tracer
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);
        
        ctx.strokeStyle = '#ffff00';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#ffff00';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.moveTo(-8, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, 0, 2, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Sniper') {
        // High-velocity bullet
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);
        
        ctx.strokeStyle = '#ff0000';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(0, 0);
        ctx.stroke();
        
        ctx.fillStyle = '#fff';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Commando') {
        // Burst fire tracers
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        
        for (let i = 0; i < 3; i++) {
          ctx.save();
          ctx.translate(proj.x, proj.y);
          ctx.rotate(angle);
          ctx.translate(-i * 3, (Math.random() - 0.5) * 2);
          
          ctx.strokeStyle = '#00ff00';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-5, 0);
          ctx.lineTo(0, 0);
          ctx.stroke();
          ctx.restore();
        }
        
        ctx.fillStyle = '#0f0';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Tank') {
        // Tank shell
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);
        
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = '#ff8800';
        ctx.lineWidth = 3;
        for (let i = 1; i <= 2; i++) {
          ctx.beginPath();
          ctx.moveTo(-i * 6, 0);
          ctx.lineTo(0, 0);
          ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#555';
        ctx.fillRect(-4, -2, 8, 4);
        
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(4, 0, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Helicopter') {
        // Missile
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        ctx.translate(proj.x, proj.y);
        ctx.rotate(angle);
        
        ctx.fillStyle = '#666';
        ctx.fillRect(-6, -2, 12, 4);
        
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(9, -2);
        ctx.lineTo(9, 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.globalAlpha = 0.6;
        ctx.fillStyle = '#ffaa00';
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.arc(-6 - i * 3, (Math.random() - 0.5) * 4, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      } else if (proj.unitType === 'Musketeer') {
        // Musket ball with smoke trail
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        
        // Smoke trail
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#888';
        for (let i = 1; i <= 3; i++) {
          const trailX = proj.x - Math.cos(angle) * i * 6;
          const trailY = proj.y - Math.sin(angle) * i * 6;
          ctx.beginPath();
          ctx.arc(trailX, trailY, 3 - i * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Musket ball
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#555';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Cannon') {
        // Cannonball with trail
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        
        // Smoke trail
        ctx.globalAlpha = 0.3;
        ctx.fillStyle = '#666';
        for (let i = 1; i <= 4; i++) {
          const trailX = proj.x - Math.cos(angle) * i * 8;
          const trailY = proj.y - Math.sin(angle) * i * 8;
          ctx.beginPath();
          ctx.arc(trailX, trailY, 6 - i, 0, Math.PI * 2);
          ctx.fill();
        }
        
        // Cannonball
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#333';
        ctx.strokeStyle = '#222';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Glow
        ctx.fillStyle = 'rgba(255, 100, 0, 0.4)';
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, 12, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      } else if (proj.unitType === 'Ship') {
        // Multiple cannonballs
        ctx.save();
        const angle = Math.atan2(proj.targetY - proj.y, proj.targetX - proj.x);
        
        // Draw 3 cannonballs in formation
        for (let i = -1; i <= 1; i++) {
          const offsetX = Math.cos(angle + Math.PI/2) * i * 8;
          const offsetY = Math.sin(angle + Math.PI/2) * i * 8;
          
          // Smoke trail
          ctx.globalAlpha = 0.3;
          ctx.fillStyle = '#666';
          for (let j = 1; j <= 3; j++) {
            const trailX = proj.x + offsetX - Math.cos(angle) * j * 6;
            const trailY = proj.y + offsetY - Math.sin(angle) * j * 6;
            ctx.beginPath();
            ctx.arc(trailX, trailY, 5 - j, 0, Math.PI * 2);
            ctx.fill();
          }
          
          // Cannonball
          ctx.globalAlpha = 1;
          ctx.fillStyle = '#333';
          ctx.beginPath();
          ctx.arc(proj.x + offsetX, proj.y + offsetY, 6, 0, Math.PI * 2);
          ctx.fill();
        }
        
        ctx.restore();
      }
    });

    this.allUnits.forEach(unit => {
      if (unit.currentHealth <= 0) return;

      const ctx = this.ctx;
      const x = unit.x;
      const y = unit.y;
      const facing = unit.facing || 1;
      const color = unit.team === 'blue' ? '#4a9eff' : '#ff4a4a';

      ctx.save();
      ctx.translate(x, y);
      
      // Unit-specific attack animations
      if (unit.attackAnimation > 0 && unit.attackAnimationType) {
        const anim = unit.attackAnimation;
        
        if (unit.attackAnimationType === 'Caveman') {
          // Club swing - rotation
          const swingAngle = anim * Math.PI * 0.3 * facing;
          ctx.rotate(swingAngle);
        } else if (unit.attackAnimationType === 'Hunter') {
          // Bow draw - pull back
          ctx.translate(-anim * 5 * facing, 0);
        } else if (unit.attackAnimationType === 'Sabertooth') {
          // Pounce forward
          ctx.translate(anim * 15 * facing, -anim * 8);
        } else if (unit.attackAnimationType === 'Mammoth') {
          // Stomp - up and down
          const bounce = Math.sin(anim * Math.PI * 2) * 5;
          ctx.translate(0, bounce);
        } else if (unit.attackAnimationType === 'T-Rex') {
          // Bite - lean forward and snap
          ctx.translate(anim * 10 * facing, 0);
          const scale = 1 + (anim * 0.15);
          ctx.scale(scale, scale);
        } else if (unit.attackAnimationType === 'Knight') {
          const swingAngle = anim * Math.PI * 0.25 * facing;
          ctx.rotate(swingAngle);
        } else if (unit.attackAnimationType === 'Archer') {
          ctx.translate(-anim * 4 * facing, 0);
        } else if (unit.attackAnimationType === 'Swordsman') {
          const swingAngle = anim * Math.PI * 0.4 * facing;
          ctx.rotate(swingAngle);
        } else if (unit.attackAnimationType === 'Pikeman') {
          ctx.translate(anim * 8 * facing, 0);
        } else if (unit.attackAnimationType === 'Catapult') {
          const bounce = Math.sin(anim * Math.PI) * 6;
          ctx.translate(0, -bounce);
        } else if (unit.attackAnimationType === 'Warrior') {
          const swingAngle = anim * Math.PI * 0.35 * facing;
          ctx.rotate(swingAngle);
        } else if (unit.attackAnimationType === 'Crossbowman') {
          ctx.translate(-anim * 3 * facing, 0);
        } else if (unit.attackAnimationType === 'Monk') {
          const pulse = Math.sin(anim * Math.PI * 2) * 0.1;
          ctx.scale(1 + pulse, 1 + pulse);
        } else if (unit.attackAnimationType === 'War Elephant') {
          const bounce = Math.sin(anim * Math.PI * 2) * 6;
          ctx.translate(0, bounce);
        } else if (unit.attackAnimationType === 'Dragon') {
          const wingFlap = Math.sin(anim * Math.PI * 4) * 5;
          ctx.translate(0, -wingFlap);
        }
      }
      
      ctx.scale(2, 2);

      // Draw based on unit type
      if (unit.name === 'Caveman') {
        this.drawCaveman(ctx, color, facing);
      } else if (unit.name === 'Hunter') {
        this.drawHunter(ctx, color, facing);
      } else if (unit.name === 'Sabertooth') {
        this.drawSabertooth(ctx, color, facing);
      } else if (unit.name === 'Mammoth') {
        this.drawMammoth(ctx, color, facing);
      } else if (unit.name === 'T-Rex') {
        this.drawTRex(ctx, color, facing);
      } else if (unit.name === 'Knight') {
        this.drawKnight(ctx, color, facing);
      } else if (unit.name === 'Archer') {
        this.drawMedievalArcher(ctx, color, facing);
      } else if (unit.name === 'Swordsman') {
        this.drawSwordsman(ctx, color, facing);
      } else if (unit.name === 'Pikeman') {
        this.drawPikeman(ctx, color, facing);
      } else if (unit.name === 'Catapult') {
        this.drawCatapult(ctx, color, facing);
      } else if (unit.name === 'Warrior') {
        this.drawWarrior(ctx, color, facing);
      } else if (unit.name === 'Crossbowman') {
        this.drawCrossbowman(ctx, color, facing);
      } else if (unit.name === 'Monk') {
        this.drawMonk(ctx, color, facing);
      } else if (unit.name === 'War Elephant') {
        this.drawWarElephant(ctx, color, facing);
      } else if (unit.name === 'Dragon') {
        this.drawDragon(ctx, color, facing);
      } else if (unit.name === 'Infantry') {
        this.drawInfantry(ctx, color, facing);
      } else if (unit.name === 'Sniper') {
        this.drawSniper(ctx, color, facing);
      } else if (unit.name === 'Commando') {
        this.drawCommando(ctx, color, facing);
      } else if (unit.name === 'Tank') {
        this.drawTank(ctx, color, facing);
      } else if (unit.name === 'Helicopter') {
        this.drawHelicopter(ctx, color, facing);
      } else if (unit.name === 'Pirate') {
        this.drawPirate(ctx, color, facing);
      } else if (unit.name === 'Musketeer') {
        this.drawMusketeer(ctx, color, facing);
      } else if (unit.name === 'Buccaneer') {
        this.drawBuccaneer(ctx, color, facing);
      } else if (unit.name === 'Cannon') {
        this.drawPirateCannon(ctx, color, facing);
      } else if (unit.name === 'Ship') {
        this.drawShip(ctx, color, facing);
      } else if (unit.name === 'Cowboy') {
        this.drawCowboy(ctx, color, facing);
      } else if (unit.name === 'Gunslinger') {
        this.drawGunslinger(ctx, color, facing);
      } else if (unit.name === 'Sheriff') {
        this.drawSheriff(ctx, color, facing);
      } else if (unit.name === 'Outlaw') {
        this.drawOutlaw(ctx, color, facing);
      } else if (unit.name === 'Train') {
        this.drawTrain(ctx, color, facing);
      } else if (unit.name === 'Raider') {
        this.drawRaider(ctx, color, facing);
      } else if (unit.name === 'Berserker') {
        this.drawVikerserker(ctx, color, facing);
      } else if (unit.name === 'Shieldmaiden') {
        this.drawShieldmaiden(ctx, color, facing);
      } else if (unit.name === 'Longship') {
        this.drawLongship(ctx, color, facing);
      } else if (unit.name === 'Jarl') {
        this.drawJarl(ctx, color, facing);
      } else if (unit.name === 'Hoplite') {
        this.drawHoplite(ctx, color, facing);
      } else if (unit.name === 'Peltast') {
        this.drawPeltast(ctx, color, facing);
      } else if (unit.name === 'Spartan Warrior') {
        this.drawSpartanWarrior(ctx, color, facing);
      } else if (unit.name === 'Phalanx') {
        this.drawPhalanx(ctx, color, facing);
      } else if (unit.name === 'Leonidas') {
        this.drawLeonidas(ctx, color, facing);
      } else if (unit.name === 'Farmer') {
        this.drawFarmer(ctx, color, facing);
      } else if (unit.name === 'Scarecrow') {
        this.drawScarecrow(ctx, color, facing);
      } else if (unit.name === 'Farm Dog') {
        this.drawFarmDog(ctx, color, facing);
      } else if (unit.name === 'Tractor') {
        this.drawTractor(ctx, color, facing);
      } else if (unit.name === 'Combine Harvester') {
        this.drawCombineHarvester(ctx, color, facing);
      } else if (unit.name === 'Minotaur') {
        this.drawMinotaur(ctx, color, facing);
      } else if (unit.name === 'Centaur') {
        this.drawCentaur(ctx, color, facing);
      } else if (unit.name === 'Harpy') {
        this.drawHarpy(ctx, color, facing);
      } else if (unit.name === 'Cyclops') {
        this.drawCyclops(ctx, color, facing);
      } else if (unit.name === 'Hydra') {
        this.drawHydra(ctx, color, facing);
      }

      ctx.restore();

      // Draw health bar
      const barWidth = 30;
      const barHeight = 4;
      const healthPercent = unit.currentHealth / unit.health;

      ctx.fillStyle = '#222';
      ctx.fillRect(x - barWidth/2, y - 30, barWidth, barHeight);

      ctx.fillStyle = healthPercent > 0.5 ? '#4f4' : healthPercent > 0.25 ? '#fa0' : '#f44';
      ctx.fillRect(x - barWidth/2, y - 30, barWidth * healthPercent, barHeight);
      
      // Draw buff indicator with custom design
      if (unit.buff) {
        ctx.save();
        ctx.translate(x, y - 42);
        
        this.drawBuffIcon(ctx, unit.buff.type);
        
        ctx.restore();
      }
    });

    // Draw trees (in front of units)
    this.trees.forEach(tree => {
      ctx.save();
      ctx.translate(tree.x, tree.y);
      ctx.scale(tree.size, tree.size);
      
      // Tree trunk
      ctx.fillStyle = '#654321';
      ctx.fillRect(-4, 0, 8, 20);
      
      // Tree foliage
      ctx.fillStyle = '#1a4d0a';
      ctx.beginPath();
      ctx.arc(0, -5, 15, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#2d6b1a';
      ctx.beginPath();
      ctx.arc(-5, -8, 10, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(5, -8, 10, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#3a8b2a';
      ctx.beginPath();
      ctx.arc(0, -12, 8, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
    });
  }

  drawBuffIcon(ctx, buffType) {
    const size = 12;
    
    if (buffType === 'primal_rage' || buffType === 'berserker') {
      // Flame/fire icon
      ctx.fillStyle = '#ff4400';
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.quadraticCurveTo(-4, 2, -3, -2);
      ctx.quadraticCurveTo(-3, -6, 0, -8);
      ctx.quadraticCurveTo(3, -6, 3, -2);
      ctx.quadraticCurveTo(4, 2, 0, 4);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-2, 0, -1, -3);
      ctx.quadraticCurveTo(-1, -5, 0, -6);
      ctx.quadraticCurveTo(1, -5, 1, -3);
      ctx.quadraticCurveTo(2, 0, 0, 2);
      ctx.closePath();
      ctx.fill();
      
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(0, -2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
    } else if (buffType === 'predators_fury') {
      // Claw marks with energy
      ctx.strokeStyle = '#ff0088';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      
      // Three claw slashes
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 1 - i * 0.2;
        ctx.beginPath();
        ctx.moveTo(-6 + i * 2, -8);
        ctx.lineTo(4 + i * 2, 6);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Energy particles
      ctx.fillStyle = '#ff00aa';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 9;
        const y = Math.sin(angle) * 9;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
    } else if (buffType === 'divine_blessing') {
      // Holy cross with radiance
      ctx.strokeStyle = '#ffdd00';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ffff00';
      ctx.shadowBlur = 8;
      
      // Cross
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      
      // Radiant glow
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x1 = Math.cos(angle) * 3;
        const y1 = Math.sin(angle) * 3;
        const x2 = Math.cos(angle) * 9;
        const y2 = Math.sin(angle) * 9;
        
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Center glow
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
    } else if (buffType === 'tracking' || buffType === 'marksman') {
      // Advanced targeting reticle with corner brackets
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 1.5;
      
      // Corner brackets
      ctx.beginPath();
      ctx.moveTo(-7, -7);
      ctx.lineTo(-5, -7);
      ctx.lineTo(-5, -5);
      ctx.moveTo(7, -7);
      ctx.lineTo(5, -7);
      ctx.lineTo(5, -5);
      ctx.moveTo(-7, 7);
      ctx.lineTo(-5, 7);
      ctx.lineTo(-5, 5);
      ctx.moveTo(7, 7);
      ctx.lineTo(5, 7);
      ctx.lineTo(5, 5);
      ctx.stroke();
      
      // Center crosshair
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3, 0);
      ctx.lineTo(-1, 0);
      ctx.moveTo(1, 0);
      ctx.lineTo(3, 0);
      ctx.moveTo(0, -3);
      ctx.lineTo(0, -1);
      ctx.moveTo(0, 1);
      ctx.lineTo(0, 3);
      ctx.stroke();
      
      ctx.fillStyle = '#00ff88';
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      
    } else if (buffType === 'feline_reflexes') {
      // Speed/wind lines
      ctx.strokeStyle = '#00ddff';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(4, -4);
      ctx.stroke();
      
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(-8, 4);
      ctx.lineTo(4, 4);
      ctx.stroke();
      
      ctx.globalAlpha = 1;
      // Arrow tip
      ctx.fillStyle = '#00ddff';
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(2, -3);
      ctx.lineTo(2, 3);
      ctx.closePath();
      ctx.fill();
      
    } else if (buffType === 'thick_hide') {
      // Plate armor segments
      ctx.fillStyle = '#aaaaaa';
      ctx.strokeStyle = '#555555';
      ctx.lineWidth = 1;
      
      // Top plate
      ctx.beginPath();
      ctx.arc(0, -4, 5, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Middle plate
      ctx.fillRect(-5, -4, 10, 4);
      ctx.strokeRect(-5, -4, 10, 4);
      
      // Bottom plate
      ctx.beginPath();
      ctx.arc(0, 4, 5, 0, Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Rivets
      ctx.fillStyle = '#666666';
      ctx.beginPath();
      ctx.arc(-3, -2, 1, 0, Math.PI * 2);
      ctx.arc(3, -2, 1, 0, Math.PI * 2);
      ctx.arc(-3, 2, 1, 0, Math.PI * 2);
      ctx.arc(3, 2, 1, 0, Math.PI * 2);
      ctx.fill();
      
      // Shine
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(-2, -5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      
    } else if (buffType === 'apex_predator') {
      // Ghostly/ethereal aura
      ctx.strokeStyle = '#9944ff';
      ctx.lineWidth = 1.5;
      
      // Wavy aura rings
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 6 + Math.sin(angle * 3) * 1;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 8 + Math.sin(angle * 3) * 1.5;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      
      ctx.globalAlpha = 1;
      
      // Ghostly face
      ctx.fillStyle = '#aa66ff';
      ctx.beginPath();
      ctx.arc(-2, -2, 1.5, 0, Math.PI * 2);
      ctx.arc(2, -2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.strokeStyle = '#aa66ff';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 1, 2, 0, Math.PI);
      ctx.stroke();
      
    } else if (buffType === 'polearm_mastery') {
      // Extending arrows/range indicator
      ctx.strokeStyle = '#ff8800';
      ctx.lineWidth = 1.5;
      ctx.fillStyle = '#ff8800';
      
      // Center circle
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Radiating arrows
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 7;
        const y = Math.sin(angle) * 7;
        
        ctx.beginPath();
        ctx.moveTo(Math.cos(angle) * 3, Math.sin(angle) * 3);
        ctx.lineTo(x, y);
        ctx.stroke();
        
        // Arrow head
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-2, -1.5);
        ctx.lineTo(-2, 1.5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      
    } else if (buffType === 'formation_bonus') {
      // Multiple shields forming a wall
      ctx.fillStyle = '#4488ff';
      ctx.strokeStyle = '#2266dd';
      ctx.lineWidth = 1;
      
      // Center shield
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(4, -3);
      ctx.lineTo(4, 3);
      ctx.lineTo(0, 6);
      ctx.lineTo(-4, 3);
      ctx.lineTo(-4, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Side shields (smaller)
      ctx.globalAlpha = 0.7;
      
      ctx.beginPath();
      ctx.moveTo(-6, -4);
      ctx.lineTo(-4, -2);
      ctx.lineTo(-4, 2);
      ctx.lineTo(-6, 4);
      ctx.lineTo(-8, 2);
      ctx.lineTo(-8, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(6, -4);
      ctx.lineTo(8, -2);
      ctx.lineTo(8, 2);
      ctx.lineTo(6, 4);
      ctx.lineTo(4, 2);
      ctx.lineTo(4, -2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      ctx.globalAlpha = 1;
      
      // Unity lines connecting shields
      ctx.strokeStyle = '#6699ff';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      ctx.globalAlpha = 1;
      
    } else if (buffType === 'siege_weapon') {
      // Explosion/impact waves icon
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 2;
      
      // Multiple expanding rings
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 1 - i * 0.25;
        ctx.beginPath();
        ctx.arc(0, 0, 3 + i * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Impact particles
      ctx.fillStyle = '#ff8800';
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x = Math.cos(angle) * 8;
        const y = Math.sin(angle) * 8;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Center burst
      ctx.fillStyle = '#ffaa00';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (buffType === 'iron_discipline') {
      // Military banner/discipline symbol
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      
      // Pole
      ctx.beginPath();
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.stroke();
      
      // Banner
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-6, -8, 6, 5);
      
      // Gold trim
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1;
      ctx.strokeRect(-6, -8, 6, 5);
      
      // Honor symbol
      ctx.fillStyle = '#ffd700';
      ctx.font = '8px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('武', -3, -4);
    } else if (buffType === 'piercing_shot') {
      // Arrow breaking through
      ctx.strokeStyle = '#00ddff';
      ctx.lineWidth = 2.5;
      
      // Arrow shaft
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      
      // Arrow head
      ctx.fillStyle = '#00ddff';
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(2, -3);
      ctx.lineTo(2, 3);
      ctx.closePath();
      ctx.fill();
      
      // Breaking through effect
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        const x = -4 + i * 3;
        ctx.beginPath();
        ctx.moveTo(x, -4);
        ctx.lineTo(x + 2, -6);
        ctx.moveTo(x, 4);
        ctx.lineTo(x + 2, 6);
        ctx.stroke();
      }
    } else if (buffType === 'armor_piercing') {
      // Penetrating bolt icon
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00ffff';
      ctx.shadowBlur = 10;
      
      // Bolt shaft with energy
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(6, 0);
      ctx.stroke();
      
      // Sharp penetrating head
      ctx.fillStyle = '#00ffff';
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(2, -3);
      ctx.lineTo(4, 0);
      ctx.lineTo(2, 3);
      ctx.closePath();
      ctx.fill();
      
      // Energy rings around bolt
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.6 - i * 0.2;
        ctx.beginPath();
        ctx.arc(-4 + i * 3, 0, 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      
      // Piercing sparks
      ctx.fillStyle = '#0ff';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = 4 + Math.cos(angle) * 7;
        const y = Math.sin(angle) * 7;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (buffType === 'inner_peace') {
      // Meditation aura
      ctx.fillStyle = '#87ceeb';
      ctx.shadowColor = '#4db8ff';
      ctx.shadowBlur = 10;
      
      // Center lotus
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x = Math.cos(angle) * 4;
        const y = Math.sin(angle) * 4;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        
        ctx.fillStyle = '#87ceeb';
        ctx.beginPath();
        ctx.ellipse(0, 0, 3, 1.5, 0, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
      }
      
      // Center
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Peaceful waves
      ctx.strokeStyle = '#87ceeb';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.stroke();
    } else if (buffType === 'stampede') {
      // Charging elephant tracks
      ctx.fillStyle = '#8b4513';
      
      for (let i = 0; i < 3; i++) {
        const x = -6 + i * 4;
        const y = -1 + i * 2;
        
        // Hoof print
        ctx.beginPath();
        ctx.ellipse(x, y, 2, 3, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Motion lines
      ctx.strokeStyle = '#a0522d';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.7 - i * 0.2;
        ctx.beginPath();
        ctx.moveTo(-8 + i * 2, -4 + i);
        ctx.lineTo(2 + i * 2, -4 + i);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
    } else if (buffType === 'mobile_fortress') {
      // Fortress/castle icon with protection
      ctx.fillStyle = '#d4af37';
      ctx.strokeStyle = '#c9a835';
      ctx.lineWidth = 1.5;
      
      // Main tower
      ctx.fillRect(-4, -6, 8, 10);
      ctx.strokeRect(-4, -6, 8, 10);
      
      // Side towers
      ctx.globalAlpha = 0.8;
      ctx.fillRect(-8, -3, 3, 7);
      ctx.strokeRect(-8, -3, 3, 7);
      ctx.fillRect(5, -3, 3, 7);
      ctx.strokeRect(5, -3, 3, 7);
      ctx.globalAlpha = 1;
      
      // Battlements
      ctx.fillStyle = '#ffd700';
      for (let i = 0; i < 3; i++) {
        ctx.fillRect(-3 + i * 2.5, -8, 1.5, 2);
      }
      ctx.fillRect(-7, -5, 1.5, 2);
      ctx.fillRect(5.5, -5, 1.5, 2);
      
      // Shield emblem
      ctx.fillStyle = '#8b0000';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.lineTo(2, -1);
      ctx.lineTo(2, 2);
      ctx.lineTo(0, 4);
      ctx.lineTo(-2, 2);
      ctx.lineTo(-2, -1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      
      // Protection aura
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (buffType === 'dragon_fire') {
      // Dragon breath flames
      ctx.fillStyle = '#ff4400';
      ctx.shadowColor = '#ff6600';
      ctx.shadowBlur = 12;
      
      // Flame burst
      for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const x = Math.cos(angle) * 6;
        const y = Math.sin(angle) * 6;
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(x, y);
        ctx.lineTo(x * 0.7, y * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      
      // Center inferno
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 4);
      gradient.addColorStop(0, '#ffff00');
      gradient.addColorStop(0.5, '#ff8800');
      gradient.addColorStop(1, '#ff4400');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Embers
      ctx.fillStyle = '#ffaa00';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const x = Math.cos(angle) * 9;
        const y = Math.sin(angle) * 9;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (buffType === 'terrifying_presence') {
      // Fear/dread aura icon
      ctx.fillStyle = '#8b0000';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 12;
      
      // Dragon skull silhouette
      ctx.beginPath();
      ctx.arc(0, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Horns
      ctx.fillStyle = '#d4af37';
      ctx.beginPath();
      ctx.moveTo(-3, -7);
      ctx.lineTo(-5, -11);
      ctx.lineTo(-1, -8);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(3, -7);
      ctx.lineTo(5, -11);
      ctx.lineTo(1, -8);
      ctx.closePath();
      ctx.fill();
      
      // Glowing eyes
      ctx.fillStyle = '#ff0000';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(-2, -3, 1.5, 0, Math.PI * 2);
      ctx.arc(2, -3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Fear waves
      ctx.strokeStyle = '#8b0000';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 8;
      
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        // Wavy intimidation lines
        for (let j = 0; j <= 8; j++) {
          const angle = (j / 8) * Math.PI * 2;
          const radius = 7 + i * 2.5;
          const wave = Math.sin(j * 2) * 0.8;
          const x = Math.cos(angle) * (radius + wave);
          const y = Math.sin(angle) * (radius + wave);
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    } else if (buffType === 'suppressive_fire') {
      // Muzzle flash with suppression waves
      ctx.fillStyle = '#ffaa00';
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 10;
      
      for (let i = 0; i < 3; i++) {
        const size = 4 - i;
        ctx.beginPath();
        ctx.moveTo(size, 0);
        ctx.lineTo(0, -size);
        ctx.lineTo(-size, 0);
        ctx.lineTo(0, size);
        ctx.closePath();
        ctx.fill();
      }
      
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 2; i++) {
        ctx.globalAlpha = 0.6 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 6 + i * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (buffType === 'headshot') {
      // Crosshair with critical indicator
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.stroke();
      
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(-5, 0);
      ctx.moveTo(5, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(0, -9);
      ctx.lineTo(0, -5);
      ctx.moveTo(0, 5);
      ctx.lineTo(0, 9);
      ctx.stroke();
      
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // "CRIT" indicator
      ctx.strokeStyle = '#ffff00';
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
        const x1 = Math.cos(angle) * 9;
        const y1 = Math.sin(angle) * 9;
        const x2 = Math.cos(angle) * 11;
        const y2 = Math.sin(angle) * 11;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    } else if (buffType === 'tactical_advance') {
      // Forward movement arrows
      ctx.fillStyle = '#00ff00';
      ctx.strokeStyle = '#00ff00';
      ctx.lineWidth = 1.5;
      
      for (let i = 0; i < 3; i++) {
        const x = -8 + i * 4;
        ctx.globalAlpha = 0.4 + i * 0.3;
        
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 6, 0);
        ctx.stroke();
        
        ctx.fillStyle = '#00ff00';
        ctx.beginPath();
        ctx.moveTo(x + 6, 0);
        ctx.lineTo(x + 3, -2.5);
        ctx.lineTo(x + 3, 2.5);
        ctx.closePath();
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (buffType === 'close_quarters') {
      // Danger zone with target reticle
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 10;
      
      // Concentric danger circles
      for (let i = 0; i < 2; i++) {
        ctx.globalAlpha = 0.8 - i * 0.3;
        ctx.beginPath();
        ctx.arc(0, 0, 5 + i * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Crosshairs
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-6, 0);
      ctx.moveTo(6, 0);
      ctx.lineTo(10, 0);
      ctx.moveTo(0, -10);
      ctx.lineTo(0, -6);
      ctx.moveTo(0, 6);
      ctx.lineTo(0, 10);
      ctx.stroke();
      
      // Center dot
      ctx.fillStyle = '#ff0000';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Warning indicators
      ctx.strokeStyle = '#ff4400';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
        const x1 = Math.cos(angle) * 11;
        const y1 = Math.sin(angle) * 11;
        const x2 = Math.cos(angle) * 13;
        const y2 = Math.sin(angle) * 13;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (buffType === 'armor_plating') {
      // Reinforced armor plates
      ctx.fillStyle = '#4a6a4a';
      ctx.strokeStyle = '#2a4a2a';
      ctx.lineWidth = 1;
      
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 3; col++) {
          const x = -6 + col * 4;
          const y = -6 + row * 4;
          ctx.fillRect(x, y, 3, 3);
          ctx.strokeRect(x, y, 3, 3);
        }
      }
      
      ctx.fillStyle = '#888';
      ctx.globalAlpha = 0.6;
      ctx.fillRect(-5, -5, 1, 10);
      ctx.fillRect(4, -5, 1, 10);
      ctx.globalAlpha = 1;
    } else if (buffType === 'air_superiority') {
      // Helicopter rotor with superiority aura
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#4a9eff';
      ctx.shadowBlur = 10;
      
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.moveTo(0, -10);
      ctx.lineTo(0, 10);
      ctx.stroke();
      
      for (let i = 0; i < 2; i++) {
        ctx.globalAlpha = 0.5 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 6 + i * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (buffType === 'missile_barrage') {
      // Multiple missile trails
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 10;
      
      // Three missile trails
      for (let i = 0; i < 3; i++) {
        const angle = (i - 1) * 0.3;
        const x1 = Math.cos(angle) * 3;
        const y1 = Math.sin(angle) * 3;
        const x2 = Math.cos(angle) * 11;
        const y2 = Math.sin(angle) * 11;
        
        ctx.globalAlpha = 0.9 - i * 0.2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // Missile tip
        ctx.fillStyle = '#ff4400';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(x2, y2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      
      // Explosion bursts at tips
      ctx.fillStyle = '#ffaa00';
      for (let i = 0; i < 3; i++) {
        const angle = (i - 1) * 0.3;
        const x = Math.cos(angle) * 11;
        const y = Math.sin(angle) * 11;
        
        for (let j = 0; j < 4; j++) {
          const sparkAngle = (j / 4) * Math.PI * 2;
          const sx = x + Math.cos(sparkAngle) * 3;
          const sy = y + Math.sin(sparkAngle) * 3;
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          ctx.arc(sx, sy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      ctx.globalAlpha = 1;
    } else if (buffType === 'relentless_charge') {
      // Charging mammoth icon with motion
      ctx.fillStyle = '#8b7355';
      
      // Mammoth silhouette
      ctx.fillRect(-6, -4, 12, 8);
      ctx.beginPath();
      ctx.arc(6, -2, 4, 0, Math.PI * 2);
      ctx.fill();
      
      // Tusks
      ctx.strokeStyle = '#f5f5dc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, -1);
      ctx.quadraticCurveTo(10, 0, 9, 4);
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(8, -1);
      ctx.quadraticCurveTo(10, -2, 9, -5);
      ctx.stroke();
      
      // Speed lines
      ctx.strokeStyle = '#d4a574';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        ctx.moveTo(-8 - i * 3, -4 + i * 2);
        ctx.lineTo(-2 - i * 2, -4 + i * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Impact effect
      ctx.fillStyle = '#a0826d';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
    } else if (buffType === 'explosive_bolt') {
      // Explosive projectile icon
      ctx.fillStyle = '#ff6600';
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 8;
      
      // Bolt body
      ctx.fillRect(-6, -1, 10, 2);
      
      // Explosive tip
      ctx.beginPath();
      ctx.arc(4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Sparks
      ctx.fillStyle = '#ffaa00';
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const x = 4 + Math.cos(angle) * 6;
        const y = Math.sin(angle) * 6;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Fuse
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-6, 0);
      ctx.lineTo(-8, -2);
      ctx.stroke();
    } else if (buffType === 'plunder') {
      // Gold coins and treasure
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 10;
      
      // Coins
      ctx.beginPath();
      ctx.arc(-3, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(3, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(0, 2, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Coin details (shine)
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(-4, -3, 1, 0, Math.PI * 2);
      ctx.arc(2, -3, 1, 0, Math.PI * 2);
      ctx.arc(-1, 1, 1, 0, Math.PI * 2);
      ctx.fill();
      
      // Sparkles
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 9;
        const y = Math.sin(angle) * 9;
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
    } else if (buffType === 'powder_shot') {
      // Musket muzzle flash
      ctx.fillStyle = '#ff8800';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 12;
      
      // Flash burst
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const x = Math.cos(angle) * 7;
        const y = Math.sin(angle) * 7;
        
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(x, y);
        ctx.lineTo(x * 0.7, y * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      
      // Center flash
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Smoke puffs
      ctx.fillStyle = 'rgba(150, 150, 150, 0.6)';
      ctx.shadowBlur = 6;
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (buffType === 'volley_fire') {
      // Multiple shot bursts
      ctx.fillStyle = '#ff8800';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 10;
      
      // Three bullet impacts in a spread
      for (let i = 0; i < 3; i++) {
        const angle = (i - 1) * 0.4;
        const x = Math.cos(angle) * 8;
        const y = Math.sin(angle) * 8;
        
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Impact sparks
        ctx.fillStyle = '#ffaa00';
        for (let j = 0; j < 4; j++) {
          const sparkAngle = (j / 4) * Math.PI * 2;
          const sx = x + Math.cos(sparkAngle) * 6;
          const sy = y + Math.sin(sparkAngle) * 6;
          ctx.globalAlpha = 0.6;
          ctx.beginPath();
          ctx.arc(sx, sy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      
      // Smoke cloud
      ctx.fillStyle = 'rgba(150, 150, 150, 0.5)';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (buffType === 'cutthroat') {
      // Bloody blade icon
      ctx.fillStyle = '#8b0000';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 12;
      
      // Dagger/cutlass
      ctx.save();
      ctx.rotate(-Math.PI / 4);
      ctx.fillRect(-2, -10, 4, 15);
      
      // Blade
      ctx.fillStyle = '#aaa';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(-3, -8);
      ctx.lineTo(-3, 5);
      ctx.lineTo(3, 5);
      ctx.lineTo(3, -8);
      ctx.closePath();
      ctx.fill();
      
      // Blood drip
      ctx.fillStyle = '#8b0000';
      ctx.shadowBlur = 10;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(-2 + i * 2, 6 + i * 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.restore();
      
      // Danger indicator
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, 11, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (buffType === 'swashbuckler') {
      // Dual blade slashes
      ctx.strokeStyle = '#00ddff';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#00aaff';
      ctx.shadowBlur = 10;
      
      // Left slash
      ctx.beginPath();
      ctx.moveTo(-8, -6);
      ctx.quadraticCurveTo(-4, -2, -2, 4);
      ctx.stroke();
      
      // Right slash
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.quadraticCurveTo(4, -2, 2, 4);
      ctx.stroke();
      
      // Speed lines
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x1 = Math.cos(angle) * 4;
        const y1 = Math.sin(angle) * 4;
        const x2 = Math.cos(angle) * 10;
        const y2 = Math.sin(angle) * 10;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
    } else if (buffType === 'broadside') {
      // Line of cannon fire
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 12;
      
      // Horizontal cannon line
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      
      // Explosion bursts along line
      ctx.fillStyle = '#ff8800';
      for (let i = 0; i < 3; i++) {
        const x = -8 + i * 8;
        ctx.beginPath();
        ctx.arc(x, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        
        // Blast particles
        ctx.fillStyle = '#ffaa00';
        for (let j = 0; j < 4; j++) {
          const angle = (j / 4) * Math.PI * 2;
          const px = x + Math.cos(angle) * 7;
          const py = Math.sin(angle) * 7;
          ctx.beginPath();
          ctx.arc(px, py, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (buffType === 'man_o_war') {
      // Ship with multiple cannons firing
      ctx.fillStyle = '#654321';
      
      // Ship hull
      ctx.fillRect(-8, 0, 16, 6);
      
      // Cannon ports with fire
      ctx.fillStyle = '#ff6600';
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 10;
      
      for (let i = 0; i < 3; i++) {
        const x = -6 + i * 6;
        // Cannon fire
        ctx.beginPath();
        ctx.arc(x, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        
        // Blast wave
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(x, 3, 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      // Mast
      ctx.fillStyle = '#8b4513';
      ctx.fillRect(-1, -8, 2, 8);
      
      // Flag
      ctx.fillStyle = '#8b0000';
      ctx.fillRect(-1, -10, 4, 2);
    } else if (buffType === 'pillage') {
      // Viking raid spoils
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 10;
      
      // Gold and treasure
      ctx.beginPath();
      ctx.arc(-2, -3, 2.5, 0, Math.PI * 2);
      ctx.arc(2, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(0, 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Sparkles
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const x = Math.cos(angle) * 8;
        const y = Math.sin(angle) * 8;
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
      
      // Viking rune
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 3);
      ctx.moveTo(0, -2);
      ctx.lineTo(3, 0);
      ctx.stroke();
    } else if (buffType === 'raid_spoils') {
      // Enhanced Viking raid treasures
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 12;
      
      // Gold coins and treasures
      ctx.beginPath();
      ctx.arc(-3, -3, 3, 0, Math.PI * 2);
      ctx.arc(3, -2, 3, 0, Math.PI * 2);
      ctx.arc(0, 2, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Glowing sparkles
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x = Math.cos(angle) * 9;
        const y = Math.sin(angle) * 9;
        ctx.fillRect(x - 0.5, y - 0.5, 1, 1);
      }
      
      // Viking rune
      ctx.strokeStyle = '#ff8c00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, 4);
      ctx.moveTo(0, -3);
      ctx.lineTo(4, 0);
      ctx.stroke();
      
    } else if (buffType === 'blood_frenzy') {
      // Berserker blood rage
      ctx.fillStyle = '#8b0000';
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 15;
      
      // Blood droplets
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 1 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, -3 + i * 3, 4 + i, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      
      // Rage aura
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.9 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 6 + i * 4, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Blood marks
      ctx.strokeStyle = '#8b0000';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x1 = Math.cos(angle) * 9;
        const y1 = Math.sin(angle) * 9;
        const x2 = Math.cos(angle) * 12;
        const y2 = Math.sin(angle) * 12;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'norse_resilience') {
      // Enhanced defensive runes
      ctx.fillStyle = '#4a9eff';
      ctx.strokeStyle = '#6ab8ff';
      ctx.lineWidth = 1.5;
      
      // Runic shield
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Norse protection runes
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#4a9eff';
      ctx.shadowBlur = 10;
      
      // Algiz rune (protection)
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 5);
      ctx.moveTo(0, -5);
      ctx.lineTo(-3, -2);
      ctx.moveTo(0, -5);
      ctx.lineTo(3, -2);
      ctx.stroke();
      
      // Protective glow rings
      ctx.strokeStyle = '#6ab8ff';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 10 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'ocean_fury') {
      // Massive ocean wave icon
      ctx.fillStyle = '#1e90ff';
      ctx.shadowColor = '#4169e1';
      ctx.shadowBlur = 15;
      
      // Large central wave
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      
      // Wave crests
      ctx.strokeStyle = '#1e90ff';
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        ctx.globalAlpha = 0.9 - i * 0.15;
        ctx.beginPath();
        // Larger wavy splash rings
        for (let j = 0; j <= 16; j++) {
          const angle = (j / 16) * Math.PI * 2;
          const radius = 8 + i * 4;
          const wave = Math.sin(j * 4) * 2.5;
          const x = Math.cos(angle) * (radius + wave);
          const y = Math.sin(angle) * (radius + wave);
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Water spray particles
      ctx.fillStyle = '#87ceeb';
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const distance = 12 + Math.random() * 3;
        const x = Math.cos(angle) * distance;
        const y = Math.sin(angle) * distance;
        ctx.globalAlpha = 0.8;
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'war_chief') {
      // Battle commander aura
      ctx.fillStyle = '#d4af37';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 15;
      
      // Viking war horn
      ctx.beginPath();
      ctx.arc(-2, 0, 3, Math.PI, 0);
      ctx.lineTo(4, 3);
      ctx.lineTo(4, -3);
      ctx.closePath();
      ctx.fill();
      
      // Horn detail
      ctx.strokeStyle = '#c9a835';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(-2, 0, 2, Math.PI, 0);
      ctx.stroke();
      
      // Command aura rings
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 9 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Battle runes
      ctx.fillStyle = '#ff8c00';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 11;
        const y = Math.sin(angle) * 11;
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
      
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'battle_rage') {
      // Berserker rage
      ctx.fillStyle = '#ff0000';
      ctx.shadowColor = '#ff4400';
      ctx.shadowBlur = 12;
      
      // Rage aura
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 5 + i * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      
      // Fury marks
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const x1 = Math.cos(angle) * 8;
        const y1 = Math.sin(angle) * 8;
        const x2 = Math.cos(angle) * 11;
        const y2 = Math.sin(angle) * 11;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    } else if (buffType === 'shield_wall') {
      // Defensive shield formation
      ctx.fillStyle = '#8b4513';
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1.5;
      
      // Central shield
      ctx.beginPath();
      ctx.arc(0, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Shield boss
      ctx.fillStyle = '#c0c0c0';
      ctx.strokeStyle = '#888';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Shield cross pattern
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.lineTo(5, 0);
      ctx.moveTo(0, -5);
      ctx.lineTo(0, 5);
      ctx.stroke();
      
      // Protection rings
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 9 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (buffType === 'viking_raid') {
      // Raiding party icon
      ctx.fillStyle = '#ff6600';
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 12;
      
      // Explosion center
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Raid waves
      ctx.strokeStyle = '#ff8800';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 6 + i * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Viking axes around
      ctx.fillStyle = '#aaa';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillRect(-1, -2, 3, 4);
        ctx.restore();
      }
    } else if (buffType === 'warlord') {
      // Leadership aura
      ctx.fillStyle = '#d4af37';
      ctx.shadowColor = '#ffd700';
      ctx.shadowBlur = 12;
      
      // Crown symbol
      ctx.beginPath();
      ctx.moveTo(-6, 2);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-2, 0);
      ctx.lineTo(0, -6);
      ctx.lineTo(2, 0);
      ctx.lineTo(4, -4);
      ctx.lineTo(6, 2);
      ctx.lineTo(-6, 2);
      ctx.closePath();
      ctx.fill();
      
      // Gems on crown
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(0, -4, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#4a9eff';
      ctx.beginPath();
      ctx.arc(-3, -2, 1, 0, Math.PI * 2);
      ctx.arc(3, -2, 1, 0, Math.PI * 2);
      ctx.fill();
      
      // Command aura rings
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 10 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else if (buffType === 'skirmisher') {
      // Quick movement icon
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        ctx.moveTo(-8 + i * 2, -4 + i);
        ctx.lineTo(4 + i * 2, -4 + i);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Arrow tip
      ctx.fillStyle = '#4a9eff';
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(7, -6);
      ctx.lineTo(7, -2);
      ctx.closePath();
      ctx.fill();
    } else if (buffType === 'spartan_discipline') {
      // Lambda symbol (Spartan shield emblem)
      ctx.fillStyle = '#8b6914';
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 1.5;
      
      // Shield background
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Lambda (Λ)
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, 6);
      ctx.lineTo(0, -4);
      ctx.lineTo(4, 6);
      ctx.stroke();
    } else if (buffType === 'phalanx_formation') {
      // Multiple overlapping shields
      ctx.fillStyle = '#8b6914';
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 1.5;
      
      // Back shield
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(-3, 1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Middle shield
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(3, 1, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Front shield
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(0, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Lambda on front shield
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2, 1);
      ctx.lineTo(0, -3);
      ctx.lineTo(2, 1);
      ctx.stroke();
      
      ctx.globalAlpha = 1;
    } else if (buffType === 'thermopylae') {
      // Epic last stand icon
      ctx.fillStyle = '#8b6914';
      
      // Helmet
      ctx.fillRect(-5, -8, 10, 8);
      
      // Crest
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(-1, -10, 2, 2);
      
      // Power aura
      ctx.strokeStyle = '#ff4400';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff4400';
      ctx.shadowBlur = 12;
      
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        ctx.arc(0, 0, 8 + i * 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      
      // Crossed spears
      ctx.strokeStyle = '#d4af37';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -8);
      ctx.lineTo(8, 8);
      ctx.moveTo(8, -8);
      ctx.lineTo(-8, 8);
      ctx.stroke();
    } else if (buffType === 'blade_fury') {
      // Whirling blades icon
      ctx.strokeStyle = '#4af';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#6cf';
      ctx.shadowBlur = 10;
      
      // Spinning blade slashes
      for (let i = 0; i < 3; i++) {
        const angle = (i / 3) * Math.PI * 2;
        ctx.save();
        ctx.rotate(angle);
        
        ctx.beginPath();
        ctx.moveTo(2, 0);
        ctx.lineTo(10, 0);
        ctx.stroke();
        
        // Blade tip
        ctx.fillStyle = '#4af';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(8, -2);
        ctx.lineTo(8, 2);
        ctx.closePath();
        ctx.fill();
        
        ctx.restore();
      }
      
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (buffType === 'sneak') {
      // Stealth/shadow icon
      ctx.fillStyle = '#9370db';
      ctx.shadowColor = '#8a2be2';
      ctx.shadowBlur = 10;
      
      // Prowling cat silhouette
      ctx.save();
      ctx.globalAlpha = 0.7;
      
      // Body
      ctx.fillRect(-6, -2, 10, 4);
      
      // Head
      ctx.beginPath();
      ctx.arc(4, -3, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Ears
      ctx.beginPath();
      ctx.moveTo(2, -5);
      ctx.lineTo(1, -7);
      ctx.lineTo(3, -6);
      ctx.closePath();
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(6, -5);
      ctx.lineTo(5, -7);
      ctx.lineTo(7, -6);
      ctx.closePath();
      ctx.fill();
      
      ctx.globalAlpha = 1;
      ctx.restore();
      
      // Stealth shimmer effect
      ctx.strokeStyle = '#8a2be2';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 10 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      
      // Shadow particles
      ctx.fillStyle = '#4b0082';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = Math.cos(angle) * 8;
        const y = Math.sin(angle) * 8;
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    } else if (buffType === 'water_slam') {
      // Water splash/wave icon
      ctx.fillStyle = '#4a9eff';
      ctx.shadowColor = '#6ab8ff';
      ctx.shadowBlur = 12;
      
      // Central water droplet
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Water splash waves
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.8 - i * 0.2;
        ctx.beginPath();
        // Wavy splash rings
        for (let j = 0; j <= 12; j++) {
          const angle = (j / 12) * Math.PI * 2;
          const radius = 6 + i * 3;
          const wave = Math.sin(j * 2) * 1.5;
          const x = Math.cos(angle) * (radius + wave);
          const y = Math.sin(angle) * (radius + wave);
          if (j === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Water droplets
      ctx.fillStyle = '#6ab8ff';
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2;
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    } else if (buffType === 'harvest') {
      // Wheat sheaf with healing aura
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 10;
      
      // Wheat stalks
      ctx.strokeStyle = '#f5deb3';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-4 + i * 4, 6);
        ctx.lineTo(-4 + i * 4, -4);
        ctx.stroke();
        
        // Wheat heads
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(-4 + i * 4, -5, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Healing cross
      ctx.strokeStyle = '#90ee90';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#90ee90';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(-8, 0);
      ctx.lineTo(8, 0);
      ctx.moveTo(0, -8);
      ctx.lineTo(0, 8);
      ctx.stroke();
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    } else if (buffType === 'loyal_companion') {
      // Dog paw print with speed lines
      ctx.fillStyle = '#8b4513';
      ctx.shadowColor = '#a0522d';
      ctx.shadowBlur = 8;
      
      // Paw pad
      ctx.beginPath();
      ctx.ellipse(0, 2, 4, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Toes
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI - Math.PI / 2;
        const x = Math.cos(angle) * 5;
        const y = -2 + Math.sin(angle) * 4;
        ctx.beginPath();
        ctx.ellipse(x, y, 2, 2.5, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      
      // Speed lines
      ctx.strokeStyle = '#d2691e';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-10 - i * 2, -4 + i * 2);
        ctx.lineTo(-6 - i * 2, -4 + i * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    } else if (buffType === 'plow_through') {
      // Tractor with plow blade
      ctx.fillStyle = '#ff0000';
      
      // Tractor body
      ctx.fillRect(-4, -3, 8, 6);
      
      // Plow blade
      ctx.fillStyle = '#888';
      ctx.beginPath();
      ctx.moveTo(4, -2);
      ctx.lineTo(8, -4);
      ctx.lineTo(8, 4);
      ctx.lineTo(4, 2);
      ctx.closePath();
      ctx.fill();
      
      // Dirt being plowed
      ctx.fillStyle = '#8b7355';
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        const x = 6 + Math.cos(angle) * 8;
        const y = Math.sin(angle) * 8;
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.arc(x, y, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
    } else if (buffType === 'reaping') {
      // Combine harvester blade with arc
      ctx.strokeStyle = '#ff8c00';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ffa500';
      ctx.shadowBlur = 10;
      
      // Cutting arc
      ctx.beginPath();
      ctx.arc(0, 0, 8, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
      
      // Blade teeth
      ctx.fillStyle = '#888';
      for (let i = 0; i < 5; i++) {
        const angle = -Math.PI / 3 + (i / 4) * (2 * Math.PI / 3);
        const x = Math.cos(angle) * 8;
        const y = Math.sin(angle) * 8;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillRect(-1, 0, 2, 3);
        ctx.restore();
      }
      
      // Harvest particles
      ctx.fillStyle = '#ffd700';
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI / 4 + (i / 5) * (Math.PI / 2);
        const x = Math.cos(angle) * 10;
        const y = Math.sin(angle) * 10;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
    } else if (buffType === 'quick_draw') {
      // Lightning-fast bullet trail
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffff00';
      ctx.shadowBlur = 15;
      ctx.globalAlpha = alpha;
      
      ctx.beginPath();
      ctx.moveTo(effect.x, effect.y);
      ctx.lineTo(effect.targetX, effect.targetY);
      ctx.stroke();
      
      // Muzzle flash burst
      ctx.fillStyle = '#ff8800';
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(effect.x, effect.y, 10 * alpha, 0, Math.PI * 2);
      ctx.fill();
      
      // Speed particles
      effect.particles.forEach(p => {
        ctx.fillStyle = '#ffcc00';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(effect.x + p.x, effect.y + p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      
      ctx.restore();
    } else if (buffType === 'rope_em_down') {
      // Enhanced lasso icon with Western flair
      ctx.strokeStyle = '#ffa500';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ffa500';
      ctx.shadowBlur = 10;
      
      // Lasso loop
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.stroke();
      
      // Rope tail with knots
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.quadraticCurveTo(3, 10, 2, 13);
      ctx.stroke();
      
      // Knot details
      ctx.fillStyle = '#d4a574';
      ctx.beginPath();
      ctx.arc(2, 11, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Binding effect
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 10 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'deadeye') {
      // Perfect aim crosshair
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#ff0000';
      ctx.shadowBlur = 12;
      
      // Outer targeting ring
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      
      // Precision lines
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(-7, 0);
      ctx.moveTo(7, 0);
      ctx.lineTo(11, 0);
      ctx.moveTo(0, -11);
      ctx.lineTo(0, -7);
      ctx.moveTo(0, 7);
      ctx.lineTo(0, 11);
      ctx.stroke();
      
      // Center dot (perfect aim)
      ctx.fillStyle = '#ffff00';
      ctx.shadowColor = '#ffff00';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      ctx.arc(0, 0, 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Accuracy indicators
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 - Math.PI / 4;
        const x1 = Math.cos(angle) * 11;
        const y1 = Math.sin(angle) * 11;
        const x2 = Math.cos(angle) * 13;
        const y2 = Math.sin(angle) * 13;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'deputize') {
      // Sheriff's protection badge
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 12;
      
      // Star badge
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const x = Math.cos(angle) * 9;
        const y = Math.sin(angle) * 9;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      
      // Protection aura rings
      ctx.strokeStyle = '#4a9eff';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#4a9eff';
      ctx.shadowBlur = 10;
      ctx.globalAlpha = 0.6;
      for (let i = 0; i < 2; i++) {
        ctx.beginPath();
        ctx.arc(0, 0, 11 + i * 2, 0, Math.PI * 2);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // "DEPUTY" text
      ctx.fillStyle = '#000';
      ctx.shadowBlur = 0;
      ctx.font = 'bold 3px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('LAW', 0, 1);
      
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'wanted_man') {
      // Wanted poster
      ctx.fillStyle = '#f5deb3';
      ctx.strokeStyle = '#8b4513';
      ctx.lineWidth = 1.5;
      
      // Poster background
      ctx.fillRect(-8, -10, 16, 18);
      ctx.strokeRect(-8, -10, 16, 18);
      
      // "WANTED" text
      ctx.fillStyle = '#8b0000';
      ctx.font = 'bold 4px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('WANTED', 0, -7);
      
      // Skull icon
      ctx.fillStyle = '#2a2a2a';
      ctx.beginPath();
      ctx.arc(0, -2, 3, 0, Math.PI * 2);
      ctx.fill();
      
      // Bounty dollar signs
      ctx.fillStyle = '#ffd700';
      ctx.shadowColor = '#ffaa00';
      ctx.shadowBlur = 8;
      ctx.font = 'bold 5px Arial';
      ctx.fillText('$$', 0, 5);
      
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'iron_horse') {
      // Train icon with ramming power
      ctx.fillStyle = '#8b0000';
      
      // Train front
      ctx.fillRect(-6, -4, 12, 8);
      
      // Cowcatcher
      ctx.fillStyle = '#333';
      ctx.beginPath();
      ctx.moveTo(6, 0);
      ctx.lineTo(9, -3);
      ctx.lineTo(9, 3);
      ctx.closePath();
      ctx.fill();
      
      // Impact waves
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#ff8800';
      ctx.shadowBlur = 10;
      
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.7 - i * 0.2;
        ctx.beginPath();
        ctx.arc(7, 0, 4 + i * 3, -Math.PI / 3, Math.PI / 3);
        ctx.stroke();
      }
      
      ctx.globalAlpha = 1;
      
      // Smoke
      ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(-6, -6, 2, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.shadowBlur = 0;
      
    } else if (buffType === 'bounty_hunter') {
    }
  }

  drawCaveman(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Hair
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.arc(-3, -11, 3, 0, Math.PI * 2);
    ctx.arc(0, -12, 3, 0, Math.PI * 2);
    ctx.arc(3, -11, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Body (fur)
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-5, -5, 10, 10);
    
    // Club
    ctx.fillStyle = '#654321';
    ctx.fillRect(facing * 6, -2, facing * 2, 8);
    ctx.beginPath();
    ctx.arc(facing * 7, -1, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawHunter(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Headband
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -9, 3.5, Math.PI, 0);
    ctx.stroke();
    
    // Body
    ctx.fillStyle = '#a0826d';
    ctx.fillRect(-4, -5, 8, 9);
    
    // Spear
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 8, -10);
    ctx.lineTo(facing * 8, 6);
    ctx.stroke();
    
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.moveTo(facing * 8, -10);
    ctx.lineTo(facing * 10, -13);
    ctx.lineTo(facing * 6, -13);
    ctx.closePath();
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawSabertooth(ctx, color, facing) {
    // Body
    ctx.fillStyle = '#f4a460';
    ctx.fillRect(-6, -3, 12, 6);
    
    // Head
    ctx.fillStyle = '#f4a460';
    ctx.beginPath();
    ctx.arc(facing * 7, -5, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Ears
    ctx.fillStyle = '#d2691e';
    ctx.beginPath();
    ctx.moveTo(facing * 5, -9);
    ctx.lineTo(facing * 4, -7);
    ctx.lineTo(facing * 6, -7);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(facing * 9, -9);
    ctx.lineTo(facing * 8, -7);
    ctx.lineTo(facing * 10, -7);
    ctx.closePath();
    ctx.fill();
    
    // Sabertooth fangs
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(facing * 8, -3);
    ctx.lineTo(facing * 7, 1);
    ctx.moveTo(facing * 10, -3);
    ctx.lineTo(facing * 9, 1);
    ctx.stroke();
    
    // Eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 8, -6, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#d2691e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.lineTo(-4, 8);
    ctx.moveTo(0, 3);
    ctx.lineTo(0, 8);
    ctx.moveTo(4, 3);
    ctx.lineTo(4, 8);
    ctx.stroke();
    
    // Tail
    ctx.strokeStyle = '#f4a460';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-10, 0, -9, -4);
    ctx.stroke();
  }

  drawMammoth(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Body
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-7, -4, 14, 9);
    
    // Head
    ctx.fillStyle = '#8b7355';
    ctx.beginPath();
    ctx.arc(facing * 8, -3, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Tusks
    ctx.strokeStyle = '#f5f5dc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 9, -1);
    ctx.quadraticCurveTo(facing * 12, 2, facing * 11, 6);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(facing * 9, -1);
    ctx.quadraticCurveTo(facing * 12, -4, facing * 11, -8);
    ctx.stroke();
    
    // Trunk
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(facing * 10, 1);
    ctx.quadraticCurveTo(facing * 12, 4, facing * 11, 8);
    ctx.stroke();
    
    // Eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 7, -5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#6b5345';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-5, 5);
    ctx.lineTo(-5, 10);
    ctx.moveTo(0, 5);
    ctx.lineTo(0, 10);
    ctx.moveTo(5, 5);
    ctx.lineTo(5, 10);
    ctx.stroke();
  }

  drawTRex(ctx, color, facing) {
    const scale = 1.3;
    ctx.scale(scale, scale);
    
    // Body
    ctx.fillStyle = '#228b22';
    ctx.fillRect(-5, -3, 10, 8);
    
    // Head
    ctx.fillStyle = '#228b22';
    ctx.fillRect(facing * 5, -8, facing * 6, 8);
    
    // Jaw
    ctx.fillStyle = '#1e7a1e';
    ctx.fillRect(facing * 5, 0, facing * 7, 4);
    
    // Teeth
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(facing * (6 + i * 2), -1, facing * 1, 2);
      ctx.fillRect(facing * (6 + i * 2), 2, facing * 1, 2);
    }
    
    // Eye
    ctx.fillStyle = '#ff0';
    ctx.beginPath();
    ctx.arc(facing * 7, -5, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 7, -5, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Arms (tiny)
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -1);
    ctx.lineTo(facing * -6, 0);
    ctx.moveTo(4, -1);
    ctx.lineTo(facing * 6, 0);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#1e7a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.lineTo(-3, 10);
    ctx.moveTo(3, 5);
    ctx.lineTo(3, 10);
    ctx.stroke();
    
    // Tail
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(-9, 0, -8, -4);
    ctx.stroke();
  }

  drawKnight(ctx, color, facing) {
    // Helmet
    ctx.fillStyle = '#888';
    ctx.fillRect(-5, -10, 10, 8);
    
    // Visor
    ctx.fillStyle = '#666';
    ctx.fillRect(-4, -6, 8, 3);
    
    // Plume
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-2, -10);
    ctx.lineTo(-3, -14);
    ctx.lineTo(0, -12);
    ctx.lineTo(3, -14);
    ctx.lineTo(2, -10);
    ctx.fill();
    
    // Body (armor)
    ctx.fillStyle = '#999';
    ctx.fillRect(-5, -2, 10, 10);
    
    // Shield
    ctx.fillStyle = '#ccc';
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-facing * 7, -4);
    ctx.lineTo(-facing * 9, 0);
    ctx.lineTo(-facing * 7, 4);
    ctx.lineTo(-facing * 5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    // Cross on shield
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-facing * 7, -2);
    ctx.lineTo(-facing * 7, 2);
    ctx.moveTo(-facing * 9, 0);
    ctx.lineTo(-facing * 5, 0);
    ctx.stroke();
    
    // Sword
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -5);
    ctx.lineTo(facing * 6, 5);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#777';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 8);
    ctx.lineTo(-2, 12);
    ctx.moveTo(2, 8);
    ctx.lineTo(2, 12);
    ctx.stroke();
  }

  drawMedievalArcher(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Hood
    ctx.fillStyle = '#556b2f';
    ctx.beginPath();
    ctx.arc(0, -9, 4, Math.PI, 0);
    ctx.fill();
    
    // Body
    ctx.fillStyle = '#6b8e23';
    ctx.fillRect(-4, -5, 8, 9);
    
    // Bow
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-facing * 6, 0, 8, facing > 0 ? -Math.PI/2 : Math.PI/2, facing > 0 ? Math.PI/2 : -Math.PI/2);
    ctx.stroke();
    
    // Quiver
    ctx.fillStyle = '#654321';
    ctx.fillRect(facing * 3, -3, facing * 2, 6);
    
    // Legs
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawSwordsman(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Hair
    ctx.fillStyle = '#654321';
    ctx.fillRect(-3, -11, 6, 3);
    
    // Body (chainmail)
    ctx.fillStyle = '#888';
    ctx.fillRect(-4, -5, 8, 9);
    
    // Belt
    ctx.fillStyle = '#654321';
    ctx.fillRect(-4, 1, 8, 2);
    
    // Sword
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -8);
    ctx.lineTo(facing * 6, 4);
    ctx.stroke();
    
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 4, 4);
    ctx.lineTo(facing * 8, 4);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawPikeman(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Helmet
    ctx.fillStyle = '#666';
    ctx.beginPath();
    ctx.arc(0, -9, 3.5, Math.PI, 0);
    ctx.fill();
    
    // Body
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-4, -5, 8, 9);
    
    // Pike
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 5, -12);
    ctx.lineTo(facing * 5, 8);
    ctx.stroke();
    
    ctx.fillStyle = '#666';
    ctx.beginPath();
    ctx.moveTo(facing * 5, -12);
    ctx.lineTo(facing * 3, -8);
    ctx.lineTo(facing * 7, -8);
    ctx.closePath();
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawCatapult(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Base/wheels
    ctx.fillStyle = '#654321';
    ctx.fillRect(-8, 4, 16, 3);
    
    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.arc(-6, 7, 2, 0, Math.PI * 2);
    ctx.arc(6, 7, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Frame
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 4);
    ctx.lineTo(-6, -4);
    ctx.moveTo(6, 4);
    ctx.lineTo(6, -4);
    ctx.moveTo(-6, -4);
    ctx.lineTo(6, -4);
    ctx.stroke();
    
    // Throwing arm
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-facing * 8, -8);
    ctx.stroke();
    
    // Basket
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-facing * 8, -8, 3, 0, Math.PI);
    ctx.stroke();
    
    // Projectile
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(-facing * 8, -10, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Rope
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(facing * 2, 4);
    ctx.stroke();
  }

  drawWarrior(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Helmet
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(-4, -11, 8, 3);
    ctx.fillStyle = '#c9a835';
    ctx.fillRect(-1, -13, 2, 2);
    
    // Body (armor)
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-5, -5, 10, 10);
    
    // Armor plates
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-5, -3 + i * 3);
      ctx.lineTo(5, -3 + i * 3);
      ctx.stroke();
    }
    
    // Dao sword
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -7);
    ctx.lineTo(facing * 6, 5);
    ctx.stroke();
    
    // Curved blade tip
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -7);
    ctx.quadraticCurveTo(facing * 8, -8, facing * 7, -10);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#8b0000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawCrossbowman(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Conical hat
    ctx.fillStyle = '#8b4513';
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.lineTo(0, -14);
    ctx.lineTo(4, -9);
    ctx.closePath();
    ctx.fill();
    
    // Body
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(-4, -5, 8, 9);
    
    // Crossbow
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    // Stock
    ctx.beginPath();
    ctx.moveTo(-facing * 4, 0);
    ctx.lineTo(facing * 6, 0);
    ctx.stroke();
    
    // Bow limbs
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -6);
    ctx.lineTo(facing * 6, 6);
    ctx.stroke();
    
    // String
    ctx.strokeStyle = '#ddd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(facing * 5, -6);
    ctx.lineTo(facing * 5, 6);
    ctx.stroke();
    
    // Bolt
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(facing * 2, 0);
    ctx.lineTo(facing * 5, 0);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawMonk(ctx, color, facing) {
    // Head (bald)
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Face dots (enlightenment marks)
    ctx.fillStyle = '#8b0000';
    ctx.beginPath();
    ctx.arc(0, -10, 1, 0, Math.PI * 2);
    ctx.arc(-2, -10, 0.5, 0, Math.PI * 2);
    ctx.arc(2, -10, 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Robes
    ctx.fillStyle = '#ff8c00';
    ctx.fillRect(-5, -5, 10, 11);
    
    // Robe belt
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-5, 1, 10, 1.5);
    
    // Prayer beads
    ctx.fillStyle = '#654321';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(-3 + i * 1.5, 2, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Staff
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 7, -12);
    ctx.lineTo(facing * 7, 8);
    ctx.stroke();
    
    // Staff ornament
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(facing * 7, -12, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Bare feet
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(-3, 9, 2, 2);
    ctx.fillRect(1, 9, 2, 2);
  }

  drawWarElephant(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Armor platform
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-7, -6, 14, 5);
    
    // Gold trim
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1;
    ctx.strokeRect(-7, -6, 14, 5);
    
    // Body
    ctx.fillStyle = '#696969';
    ctx.fillRect(-7, -1, 14, 7);
    
    // Head
    ctx.fillStyle = '#696969';
    ctx.beginPath();
    ctx.arc(facing * 8, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Armor mask
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(facing * 5, -4, facing * 6, 4);
    
    // Tusks
    ctx.strokeStyle = '#f5f5dc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 9, 0);
    ctx.quadraticCurveTo(facing * 12, 2, facing * 11, 7);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(facing * 9, 0);
    ctx.quadraticCurveTo(facing * 12, -3, facing * 11, -7);
    ctx.stroke();
    
    // Trunk with armor rings
    ctx.strokeStyle = '#696969';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(facing * 10, 2);
    ctx.quadraticCurveTo(facing * 12, 5, facing * 11, 9);
    ctx.stroke();
    
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const t = i / 3;
      const x = facing * (10 + t * 1);
      const y = 2 + t * 7;
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // Eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 7, -4, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#5a5a5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.lineTo(-5, 11);
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 11);
    ctx.moveTo(5, 6);
    ctx.lineTo(5, 11);
    ctx.stroke();
  }

  drawDragon(ctx, color, facing) {
    const scale = 1.3;
    ctx.scale(scale, scale);
    
    // Body (serpentine)
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-6, -2, 12, 6);
    
    // Scales
    ctx.fillStyle = '#d4af37';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-4 + i * 4, 0, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Head
    ctx.fillStyle = '#8b0000';
    ctx.beginPath();
    ctx.arc(facing * 8, -4, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Horns
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.moveTo(facing * 6, -8);
    ctx.lineTo(facing * 5, -11);
    ctx.lineTo(facing * 7, -9);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(facing * 10, -8);
    ctx.lineTo(facing * 11, -11);
    ctx.lineTo(facing * 9, -9);
    ctx.closePath();
    ctx.fill();
    
    // Eyes (fierce)
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(facing * 8, -5, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 8, -5, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Whiskers
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(facing * 10, -2);
    ctx.lineTo(facing * 13, -3);
    ctx.moveTo(facing * 10, 0);
    ctx.lineTo(facing * 13, 0);
    ctx.stroke();
    
    // Wings
    ctx.fillStyle = '#a00000';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-facing * 8, -8);
    ctx.lineTo(-facing * 6, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(-facing * 10, -6);
    ctx.lineTo(-facing * 8, 2);
    ctx.closePath();
    ctx.fill();
    
    // Tail with spikes
    ctx.strokeStyle = '#8b0000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-10, 1, -9, -5);
    ctx.stroke();
    
    ctx.fillStyle = '#d4af37';
    for (let i = 0; i < 3; i++) {
      const t = i / 3;
      const x = -6 - t * 3;
      const y = -t * 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 2, y - 2);
      ctx.lineTo(x - 1, y + 1);
      ctx.closePath();
      ctx.fill();
    }
  }

  drawInfantry(ctx, color, facing) {
    // Helmet
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(-4, -10, 8, 6);
    
    // Visor
    ctx.fillStyle = '#333';
    ctx.fillRect(-3, -7, 6, 2);
    
    // Body (vest)
    ctx.fillStyle = '#2a4a2a';
    ctx.fillRect(-5, -4, 10, 9);
    
    // Tactical vest plates
    ctx.fillStyle = '#3a5a3a';
    ctx.fillRect(-4, -3, 8, 2);
    ctx.fillRect(-4, 0, 8, 2);
    ctx.fillRect(-4, 3, 8, 2);
    
    // Rifle
    ctx.fillStyle = '#333';
    ctx.fillRect(facing * 5, -2, facing * 6, 2);
    ctx.fillRect(facing * 10, -3, facing * 2, 4);
    
    // Muzzle
    ctx.fillStyle = '#555';
    ctx.fillRect(facing * 12, -1, facing * 1, 2);
    
    // Legs
    ctx.strokeStyle = '#2a4a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  drawSniper(ctx, color, facing) {
    // Ghillie hood
    ctx.fillStyle = '#5a6b3a';
    ctx.beginPath();
    ctx.arc(0, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Ghillie strands
    ctx.strokeStyle = '#6a7b4a';
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const x = Math.cos(angle) * 5;
      const y = -8 + Math.sin(angle) * 5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x * 1.3, y * 1.3);
      ctx.stroke();
    }
    
    // Scope glint
    ctx.fillStyle = '#4af';
    ctx.shadowColor = '#4af';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(2, -8, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Body
    ctx.fillStyle = '#4a5a3a';
    ctx.fillRect(-4, -3, 8, 8);
    
    // Sniper rifle
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(facing * 6, -1, facing * 10, 2);
    
    // Scope
    ctx.fillStyle = '#444';
    ctx.fillRect(facing * 8, -3, facing * 4, 5);
    
    ctx.fillStyle = '#66f';
    ctx.beginPath();
    ctx.arc(facing * 10, 0, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs (prone position)
    ctx.strokeStyle = '#4a5a3a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-3, 5);
    ctx.lineTo(-5, 10);
    ctx.moveTo(3, 5);
    ctx.lineTo(5, 10);
    ctx.stroke();
  }

  drawCommando(ctx, color, facing) {
    // Tactical helmet
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-5, -10, 10, 7);
    
    // Night vision goggles
    ctx.fillStyle = '#0f0';
    ctx.shadowColor = '#0f0';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(-2, -7, 2, 0, Math.PI * 2);
    ctx.arc(2, -7, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Body armor
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-5, -3, 10, 9);
    
    // Tactical gear
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(-4, -2, 3, 2);
    ctx.fillRect(1, -2, 3, 2);
    ctx.fillRect(-2, 1, 4, 2);
    
    // SMG
    ctx.fillStyle = '#333';
    ctx.fillRect(facing * 4, -2, facing * 6, 3);
    ctx.fillRect(facing * 9, -1, facing * 3, 2);
    
    // Magazine
    ctx.fillStyle = '#444';
    ctx.fillRect(facing * 5, 1, facing * 2, 3);
    
    // Legs
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-3, 12);
    ctx.moveTo(2, 6);
    ctx.lineTo(3, 12);
    ctx.stroke();
  }

  drawTank(ctx, color, facing) {
    const scale = 1.4;
    ctx.scale(scale, scale);
    
    // Tracks
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-9, 2, 18, 4);
    
    ctx.fillStyle = '#2a2a2a';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(-8 + i * 3, 2.5, 2, 3);
    }
    
    // Hull
    ctx.fillStyle = '#3a5a3a';
    ctx.fillRect(-8, -3, 16, 6);
    
    // Armor plating details
    ctx.strokeStyle = '#2a4a2a';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(-8, -3, 16, 6);
    ctx.beginPath();
    ctx.moveTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.stroke();
    
    // Turret
    ctx.fillStyle = '#4a6a4a';
    ctx.fillRect(-6, -7, 12, 5);
    
    // Turret hatch
    ctx.fillStyle = '#2a4a2a';
    ctx.fillRect(-2, -7, 4, 2);
    
    // Cannon
    ctx.fillStyle = '#2a4a2a';
    ctx.fillRect(facing * 6, -5, facing * 10, 3);
    
    // Muzzle brake
    ctx.fillStyle = '#1a3a1a';
    ctx.fillRect(facing * 15, -6, facing * 2, 5);
  }

  drawHelicopter(ctx, color, facing) {
    const scale = 1.3;
    ctx.scale(scale, scale);
    
    // Rotor blur
    ctx.strokeStyle = 'rgba(100, 100, 100, 0.3)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(Math.cos(angle) * 12, -10 + Math.sin(angle) * 2);
      ctx.stroke();
    }
    
    // Main rotor hub
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.arc(0, -10, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Cockpit
    ctx.fillStyle = '#4a9eff';
    ctx.fillRect(-6, -3, 12, 6);
    
    // Windshield
    ctx.fillStyle = '#8cf';
    ctx.fillRect(-5, -2, 10, 4);
    
    ctx.strokeStyle = '#3a8eef';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 2);
    ctx.stroke();
    
    // Skids
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, 4);
    ctx.lineTo(-7, 5);
    ctx.lineTo(7, 5);
    ctx.lineTo(7, 4);
    ctx.stroke();
    
    // Tail boom
    ctx.fillStyle = '#3a8eef';
    ctx.fillRect(-6, 2, 2, 8);
    
    // Tail rotor
    ctx.strokeStyle = 'rgba(100, 100, 100, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, 10);
    ctx.lineTo(-3, 10);
    ctx.moveTo(-5, 8);
    ctx.lineTo(-5, 12);
    ctx.stroke();
    
    // Weapon hardpoints
    ctx.fillStyle = '#555';
    ctx.fillRect(-8, 1, 2, 2);
    ctx.fillRect(6, 1, 2, 2);
  }

  drawPirate(ctx, color, facing) {
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -9, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Bandana
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-4, -11, 8, 3);
    ctx.fillRect(4, -10, 2, 2);
    
    // Eye patch
    ctx.fillStyle = '#000';
    ctx.fillRect(1, -10, 3, 2);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -9, 4, -0.3, 0.3);
    ctx.stroke();
    
    // Earring
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-4, -8, 1.5, 0, Math.PI * 2);
    ctx.stroke();
    
    // Body (vest)
    ctx.fillStyle = '#654321';
    ctx.fillRect(-5, -5, 10, 9);
    
    // Belt
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-5, 1, 10, 2);
    
    // Belt buckle
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-2, 1, 4, 2);
    
    // Cutlass
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -6);
    ctx.lineTo(facing * 6, 4);
    ctx.stroke();
    
    // Guard
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(facing * 4, 4);
    ctx.lineTo(facing * 8, 4);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawMusketeer(ctx, color, facing) {
    // Tricorn hat
    ctx.fillStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(0, -12);
    ctx.lineTo(6, -8);
    ctx.lineTo(5, -7);
    ctx.lineTo(-5, -7);
    ctx.closePath();
    ctx.fill();
    
    // Feather
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.lineTo(-4, -15);
    ctx.lineTo(-2, -13);
    ctx.closePath();
    ctx.fill();
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Mustache
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3, -3);
    ctx.quadraticCurveTo(-4, -2, -5, -3);
    ctx.moveTo(3, -3);
    ctx.quadraticCurveTo(4, -2, 5, -3);
    ctx.stroke();
    
    // Coat
    ctx.fillStyle = '#4a4a8b';
    ctx.fillRect(-5, -1, 10, 9);
    
    // Coat buttons
    ctx.fillStyle = '#ffd700';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, i * 3, 1, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Musket
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -1);
    ctx.lineTo(facing * 12, -1);
    ctx.stroke();
    
    // Musket stock
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(facing * 6, -2, facing * 3, 3);
    
    // Barrel end
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(facing * 11, -2, facing * 2, 3);
    
    // Legs
    ctx.strokeStyle = '#f5f5dc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 8);
    ctx.lineTo(-2, 12);
    ctx.moveTo(2, 8);
    ctx.lineTo(2, 12);
    ctx.stroke();
  }

  drawBuccaneer(ctx, color, facing) {
    // Bandana
    ctx.fillStyle = '#000';
    ctx.fillRect(-4, -11, 8, 3);
    
    // Bandana tails
    ctx.fillStyle = '#000';
    ctx.fillRect(-6, -9, 2, 4);
    ctx.fillRect(4, -9, 2, 4);
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -6, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Beard (scruffy)
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-3, -3, 6, 5);
    
    // Body (leather vest)
    ctx.fillStyle = '#654321';
    ctx.fillRect(-5, -2, 10, 8);
    
    // Vest details
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -2, 10, 8);
    
    // Sash
    ctx.fillStyle = color;
    ctx.save();
    ctx.translate(0, 2);
    ctx.rotate(0.3);
    ctx.fillRect(-6, -1, 12, 2);
    ctx.restore();
    
    // Dual sabers
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-facing * 7, -3);
    ctx.lineTo(-facing * 7, 6);
    ctx.moveTo(facing * 7, -3);
    ctx.lineTo(facing * 7, 6);
    ctx.stroke();
    
    // Saber guards
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-facing * 9, 6);
    ctx.lineTo(-facing * 5, 6);
    ctx.moveTo(facing * 5, 6);
    ctx.lineTo(facing * 9, 6);
    ctx.stroke();
    
    // Legs (baggy pants)
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-3, 6, 2, 5);
    ctx.fillRect(1, 6, 2, 5);
    
    // Boots
    ctx.fillStyle = '#654321';
    ctx.fillRect(-3, 10, 2, 2);
    ctx.fillRect(1, 10, 2, 2);
  }

  drawPirateCannon(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Carriage base
    ctx.fillStyle = '#654321';
    ctx.fillRect(-8, 3, 16, 4);
    
    // Wheels
    ctx.fillStyle = '#2a2a2a';
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-6, 7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(6, 7, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Wheel spokes
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(-6, 7);
      ctx.lineTo(-6 + Math.cos(angle) * 2.5, 7 + Math.sin(angle) * 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(6, 7);
      ctx.lineTo(6 + Math.cos(angle) * 2.5, 7 + Math.sin(angle) * 2.5);
      ctx.stroke();
    }
    
    // Cannon barrel
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-2, -4, facing * 12, 6);
    
    // Barrel bands
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(facing * (i * 3), -4);
      ctx.lineTo(facing * (i * 3), 2);
      ctx.stroke();
    }
    
    // Muzzle
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(facing * 10, -5, facing * 2, 8);
    
    // Touch hole
    ctx.fillStyle = '#654321';
    ctx.fillRect(-2, -5, 2, 1);
    
    // Cannonball stack
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.arc(-facing * 7, 2, 2, 0, Math.PI * 2);
    ctx.arc(-facing * 9, 2, 2, 0, Math.PI * 2);
    ctx.arc(-facing * 8, 0, 2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawShip(ctx, color, facing) {
    const scale = 1.5;
    ctx.scale(scale, scale);
    
    // Hull (lower)
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.moveTo(-10, 4);
    ctx.lineTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.lineTo(10, 4);
    ctx.lineTo(8, 6);
    ctx.lineTo(-8, 6);
    ctx.closePath();
    ctx.fill();
    
    // Hull planks
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-8, 1 + i * 1.5);
      ctx.lineTo(8, 1 + i * 1.5);
      ctx.stroke();
    }
    
    // Deck
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-10, -1, 20, 2);
    
    // Deck planks
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(-10 + i * 2, -1);
      ctx.lineTo(-10 + i * 2, 1);
      ctx.stroke();
    }
    
    // Mast
    ctx.fillStyle = '#654321';
    ctx.fillRect(-1, -12, 2, 12);
    
    // Crow's nest
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-2, -9, 4, 2);
    
    // Main sail
    ctx.fillStyle = '#f5f5dc';
    ctx.fillRect(-7, -11, 7, 9);
    
    // Jolly Roger (skull and crossbones)
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-3.5, -7, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye sockets
    ctx.fillStyle = '#f5f5dc';
    ctx.beginPath();
    ctx.arc(-4, -7.5, 0.5, 0, Math.PI * 2);
    ctx.arc(-3, -7.5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Crossbones
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.lineTo(-2, -5);
    ctx.moveTo(-5, -5);
    ctx.lineTo(-2, -6);
    ctx.moveTo(-2, -5);
    ctx.lineTo(-5, -6);
    ctx.stroke();
    
    // Fore sail
    ctx.fillStyle = '#e5e5cc';
    ctx.fillRect(1, -8, 5, 6);
    
    // Rigging
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(-7, -11);
    ctx.lineTo(-1, -12);
    ctx.moveTo(0, -11);
    ctx.lineTo(6, -8);
    ctx.stroke();
    
    // Cannons
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-9, 1, 3, 1.5);
    ctx.fillRect(-9, 3, 3, 1.5);
    ctx.fillRect(6, 1, 3, 1.5);
    ctx.fillRect(6, 3, 3, 1.5);
    
    // Anchor
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(8, 3);
    ctx.lineTo(10, 5);
    ctx.moveTo(10, 5);
    ctx.lineTo(9, 5);
    ctx.moveTo(10, 5);
    ctx.lineTo(10, 4);
    ctx.stroke();
    
    // Flag
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-1, -14, 3, 2);
  }

  drawCowboy(ctx, color, facing) {
    // Cowboy hat
    ctx.fillStyle = '#8b7355';
    ctx.beginPath();
    ctx.ellipse(0, -10, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.ellipse(0, -12, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -6, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Bandana
    ctx.fillStyle = color;
    ctx.fillRect(-3, -5, 6, 2);
    
    // Body (vest)
    ctx.fillStyle = '#654321';
    ctx.fillRect(-4, -3, 8, 8);
    
    // Sheriff badge
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * 2;
      const y = -1 + Math.sin(angle) * 2;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    
    // Lasso
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(facing * 6, 0, 4, 0, Math.PI * 2);
    ctx.stroke();
    
    // Belt
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-4, 2, 8, 1.5);
    
    // Buckle
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-1.5, 2, 3, 1.5);
    
    // Legs
    ctx.strokeStyle = '#4a4a8b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 10);
    ctx.stroke();
    
    // Boots
    ctx.fillStyle = '#654321';
    ctx.fillRect(-3, 9, 2, 2);
    ctx.fillRect(1, 9, 2, 2);
  }

  drawGunslinger(ctx, color, facing) {
    // Hat (flat-brimmed)
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-6, -10, 12, 2);
    ctx.fillRect(-4, -12, 8, 3);
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Stubble
    ctx.fillStyle = '#333';
    ctx.fillRect(-2, -4, 4, 2);
    
    // Body (duster coat)
    ctx.fillStyle = '#654321';
    ctx.fillRect(-5, -3, 10, 9);
    
    // Dual revolvers
    ctx.fillStyle = '#444';
    ctx.fillRect(-facing * 7, 0, -facing * 4, 2);
    ctx.fillRect(facing * 7, 0, facing * 4, 2);
    
    // Holsters
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.lineTo(-5, 6);
    ctx.moveTo(4, 3);
    ctx.lineTo(5, 6);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  drawSheriff(ctx, color, facing) {
    // Sheriff hat
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.ellipse(0, -10, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#8b7355';
    ctx.beginPath();
    ctx.ellipse(0, -12, 4, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -6, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Mustache
    ctx.fillStyle = '#654321';
    ctx.fillRect(-4, -5, 3, 1);
    ctx.fillRect(1, -5, 3, 1);
    
    // Body (vest)
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-5, -3, 10, 8);
    
    // Sheriff star badge
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const angle = (i * 4 * Math.PI / 5) - Math.PI / 2;
      const x = Math.cos(angle) * 3;
      const y = Math.sin(angle) * 3;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Revolver
    ctx.fillStyle = '#555';
    ctx.fillRect(facing * 6, 0, facing * 4, 2);
    
    // Belt
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-5, 2, 10, 1.5);
    
    // Buckle
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(-1.5, 2, 3, 1.5);
    
    // Legs
    ctx.strokeStyle = '#4a4a8b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawOutlaw(ctx, color, facing) {
    // Bandana mask
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-4, -8, 8, 4);
    
    // Eyes (menacing)
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, -7, 2, 1);
    ctx.fillRect(1, -7, 2, 1);
    
    // Hat
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(-5, -10, 10, 2);
    ctx.fillRect(-3, -12, 6, 3);
    
    // Body (dark coat)
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-5, -4, 10, 9);
    
    // Crossed bullets belt
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 2);
    ctx.stroke();
    
    // Bullets
    ctx.fillStyle = '#d4af37';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(-4 + i * 2, 0.5, 1, 1.5);
    }
    
    // Shotgun
    ctx.fillStyle = '#333';
    ctx.fillRect(facing * 5, -2, facing * 7, 2);
    
    ctx.fillStyle = '#654321';
    ctx.fillRect(facing * 5, -3, facing * 3, 3);
    
    // Legs
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawTrain(ctx, color, facing) {
    const scale = 1.4;
    ctx.scale(scale, scale);
    
    // Smoke stack
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-8, -8, 3, 6);
    
    // Smoke
    ctx.fillStyle = 'rgba(100, 100, 100, 0.6)';
    ctx.beginPath();
    ctx.arc(-6.5, -10, 2, 0, Math.PI * 2);
    ctx.arc(-7, -12, 2.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Boiler
    ctx.fillStyle = '#8b0000';
    ctx.fillRect(-8, -2, 16, 6);
    
    // Boiler details
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-6 + i * 4, 1, 1, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // Cowcatcher
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.moveTo(facing * 8, 3);
    ctx.lineTo(facing * 11, 6);
    ctx.lineTo(facing * 8, 6);
    ctx.closePath();
    ctx.fill();
    
    // Cabin
    ctx.fillStyle = '#654321';
    ctx.fillRect(-9, -4, 4, 5);
    
    // Cabin window
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(-8, -3, 2, 2);
    
    // Wheels
    ctx.fillStyle = '#2a2a2a';
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    
    for (let i = 0; i < 3; i++) {
      const x = -5 + i * 5;
      ctx.beginPath();
      ctx.arc(x, 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      
      // Spokes
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 1;
      for (let j = 0; j < 4; j++) {
        const angle = (j / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(x, 6);
        ctx.lineTo(x + Math.cos(angle) * 2, 6 + Math.sin(angle) * 2);
        ctx.stroke();
      }
      ctx.strokeStyle = '#1a1a1a';
      ctx.lineWidth = 1.5;
    }
    
    // Connecting rods
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.lineTo(5, 6);
    ctx.stroke();
  }

  drawRaider(ctx, color, facing) {
    // Viking helmet with horns
    ctx.fillStyle = '#888';
    ctx.fillRect(-5, -10, 10, 7);
    
    // Horns
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.moveTo(-5, -8);
    ctx.lineTo(-7, -12);
    ctx.lineTo(-4, -9);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(5, -8);
    ctx.lineTo(7, -12);
    ctx.lineTo(4, -9);
    ctx.closePath();
    ctx.fill();
    
    // Nose guard
    ctx.fillStyle = '#777';
    ctx.fillRect(-1, -6, 2, 4);
    
    // Beard
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-3, -2, 6, 4);
    
    // Body (leather armor)
    ctx.fillStyle = '#654321';
    ctx.fillRect(-5, -2, 10, 8);
    
    // Fur trim
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-5, -2, 10, 2);
    
    // Axe
    ctx.fillStyle = '#aaa';
    ctx.fillRect(facing * 6, -3, facing * 5, 4);
    
    ctx.fillStyle = '#654321';
    ctx.fillRect(facing * 6, -1, facing * 4, 6);
    
    // Legs
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  drawVikerserker(ctx, color, facing) {
    // Bare head with long hair
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -8, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Wild hair
    ctx.fillStyle = '#8b4513';
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI - Math.PI;
      const x = Math.cos(angle) * 4;
      const y = -8 + Math.sin(angle) * 4;
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // War paint
    ctx.strokeStyle = '#8b0000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3, -9);
    ctx.lineTo(-1, -7);
    ctx.moveTo(3, -9);
    ctx.lineTo(1, -7);
    ctx.moveTo(-2, -6);
    ctx.lineTo(2, -6);
    ctx.stroke();
    
    // Bare torso
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(-5, -4, 10, 8);
    
    // Tattoos
    ctx.strokeStyle = '#4a9eff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3, -2);
    ctx.lineTo(-3, 3);
    ctx.moveTo(3, -2);
    ctx.lineTo(3, 3);
    ctx.stroke();
    
    // Dual axes
    ctx.fillStyle = '#aaa';
    ctx.fillRect(-facing * 8, -1, -facing * 4, 3);
    ctx.fillRect(facing * 8, -1, facing * 4, 3);
    
    ctx.fillStyle = '#654321';
    ctx.fillRect(-facing * 8, 0, -facing * 3, 5);
    ctx.fillRect(facing * 8, 0, facing * 3, 5);
    
    // Pants
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 4);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawShieldmaiden(ctx, color, facing) {
    // Helmet
    ctx.fillStyle = '#888';
    ctx.fillRect(-5, -10, 10, 7);
    
    // Nose guard
    ctx.fillStyle = '#777';
    ctx.fillRect(-1, -7, 2, 4);
    
    // Braided hair
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-6, -6, 2, 8);
    ctx.fillRect(4, -6, 2, 8);
    
    // Body (chainmail)
    ctx.fillStyle = '#999';
    ctx.fillRect(-5, -3, 10, 9);
    
    // Chainmail pattern
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-5, -2 + i * 2);
      ctx.lineTo(5, -2 + i * 2);
      ctx.stroke();
    }
    
    // Round shield
    ctx.fillStyle = '#8b4513';
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-facing * 7, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Shield boss
    ctx.fillStyle = '#c0c0c0';
    ctx.beginPath();
    ctx.arc(-facing * 7, 0, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Shield cross pattern
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-facing * 10, 0);
    ctx.lineTo(-facing * 4, 0);
    ctx.moveTo(-facing * 7, -3);
    ctx.lineTo(-facing * 7, 3);
    ctx.stroke();
    
    // Sword
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 5, -8);
    ctx.lineTo(facing * 5, 4);
    ctx.stroke();
    
    // Crossguard
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 3, 4);
    ctx.lineTo(facing * 7, 4);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  drawLongship(ctx, color, facing) {
    const scale = 1.3;
    ctx.scale(scale, scale);
    
    // Hull
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.moveTo(-10, 3);
    ctx.lineTo(-8, 0);
    ctx.lineTo(8, 0);
    ctx.lineTo(10, 3);
    ctx.lineTo(8, 5);
    ctx.lineTo(-8, 5);
    ctx.closePath();
    ctx.fill();
    
    // Planks
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-8, 1 + i * 1.5);
      ctx.lineTo(8, 1 + i * 1.5);
      ctx.stroke();
    }
    
    // Dragon head prow
    ctx.fillStyle = '#8b0000';
    ctx.beginPath();
    ctx.moveTo(facing * 10, 1);
    ctx.lineTo(facing * 13, -2);
    ctx.lineTo(facing * 12, 3);
    ctx.closePath();
    ctx.fill();
    
    // Dragon eye
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(facing * 11, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Mast
    ctx.fillStyle = '#654321';
    ctx.fillRect(-1, -10, 2, 10);
    
    // Sail with raven symbol
    ctx.fillStyle = '#f5f5dc';
    ctx.fillRect(-6, -9, 6, 8);
    
    // Raven silhouette
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(-3, -5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3.5, -3.5, 1, 2);
    ctx.beginPath();
    ctx.moveTo(-4, -3.5);
    ctx.lineTo(-6, -4);
    ctx.lineTo(-5, -3);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-2, -3.5);
    ctx.lineTo(0, -4);
    ctx.lineTo(-1, -3);
    ctx.closePath();
    ctx.fill();
    
    // Shields on side
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#8b4513' : '#ff0000';
      ctx.strokeStyle = '#654321';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(-7 + i * 3.5, 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    
    // Oars
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-6 + i * 4, 3);
      ctx.lineTo(-8 + i * 4, 6);
      ctx.stroke();
    }
  }

  drawJarl(ctx, color, facing) {
    // Ornate gold helmet
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(-5, -11, 10, 8);
    
    // Helmet decorations
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-4 + i * 2, -11);
      ctx.lineTo(-4 + i * 2, -9);
      ctx.stroke();
    }
    
    // Golden horns
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.moveTo(-5, -10);
    ctx.lineTo(-8, -14);
    ctx.lineTo(-4, -11);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(5, -10);
    ctx.lineTo(8, -14);
    ctx.lineTo(4, -11);
    ctx.closePath();
    ctx.fill();
    
    // Face guard
    ctx.fillStyle = '#c9a835';
    ctx.fillRect(-1, -7, 2, 5);
    
    // Beard
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-4, -2, 8, 5);
    
    // Body (royal armor)
    ctx.fillStyle = '#4a4a8b';
    ctx.fillRect(-5, -3, 10, 9);
    
    // Gold trim
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-5, -3, 10, 9);
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(5, 0);
    ctx.stroke();
    
    // Royal sword (glowing)
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#4af';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -9);
    ctx.lineTo(facing * 6, 5);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Crossguard
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 3, 5);
    ctx.lineTo(facing * 9, 5);
    ctx.stroke();
    
    // Pommel gem
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(facing * 6, 7, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Legs
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  getUnitCounts() {
    const blue = this.allUnits.filter(u => u.team === 'blue').length;
    const red = this.allUnits.filter(u => u.team === 'red').length;
    return { blue, red };
  }

  createSkirmisherEffect(unit) {
    this.buffEffects.push({
      type: 'skirmisher',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 8 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 100,
        vy: -Math.random() * 80 - 40,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createThermopylaeEffect(unit) {
    this.buffEffects.push({
      type: 'thermopylae',
      x: unit.x,
      y: unit.y - 10,
      life: 0.6,
      maxLife: 0.6,
      particles: Array.from({ length: 20 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: (Math.random() - 0.5) * 150,
        size: Math.random() * 4 + 2
      })),
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 5,
        speed: 140 + i * 30,
        alpha: 1 - i * 0.2
      }))
    });
  }

  createPhalanxEffect(unit) {
    this.buffEffects.push({
      type: 'phalanx',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 10,
        speed: 70 + i * 20,
        alpha: 1 - i * 0.3
      }))
    });
  }

  drawHoplite(ctx, color, facing) {
    // Bronze helmet
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(-4, -10, 8, 8);
    
    // Helmet crest
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-1, -12, 2, 2);
    
    // Eye slit
    ctx.fillStyle = '#000';
    ctx.fillRect(-3, -7, 6, 1.5);
    
    // Body (armor)
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(-4, -2, 8, 8);
    
    // Shield
    ctx.fillStyle = '#8b6914';
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-facing * 6, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Lambda on shield
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-facing * 7, 2);
    ctx.lineTo(-facing * 6, -1);
    ctx.lineTo(-facing * 5, 2);
    ctx.stroke();
    
    // Spear
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 5, -8);
    ctx.lineTo(facing * 5, 8);
    ctx.stroke();
    
    // Spear head
    ctx.fillStyle = '#666';
    ctx.beginPath();
    ctx.moveTo(facing * 5, -8);
    ctx.lineTo(facing * 3, -5);
    ctx.lineTo(facing * 7, -5);
    ctx.closePath();
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#8b6914';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  drawPeltast(ctx, color, facing) {
    // Light helmet
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.arc(0, -8, 3.5, Math.PI, 0);
    ctx.fill();
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Light armor
    ctx.fillStyle = '#654321';
    ctx.fillRect(-3.5, -3, 7, 8);
    
    // Small shield
    ctx.fillStyle = '#8b7355';
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-facing * 5, 1, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Javelin
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -10);
    ctx.lineTo(facing * 6, 6);
    ctx.stroke();
    
    // Javelin head
    ctx.fillStyle = '#555';
    ctx.beginPath();
    ctx.moveTo(facing * 6, -10);
    ctx.lineTo(facing * 4, -7);
    ctx.lineTo(facing * 8, -7);
    ctx.closePath();
    ctx.fill();
    
    // Legs
    ctx.strokeStyle = '#d4a574';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 5);
    ctx.lineTo(-2, 10);
    ctx.moveTo(2, 5);
    ctx.lineTo(2, 10);
    ctx.stroke();
  }

  drawSpartanWarrior(ctx, color, facing) {
    // Corinthian helmet
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(-5, -11, 10, 9);
    
    // Red crest
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-1, -13, 2, 2);
    ctx.beginPath();
    ctx.moveTo(-2, -13);
    ctx.lineTo(-3, -15);
    ctx.lineTo(3, -15);
    ctx.lineTo(2, -13);
    ctx.closePath();
    ctx.fill();
    
    // Eye slit
    ctx.fillStyle = '#000';
    ctx.fillRect(-4, -7, 8, 2);
    
    // Nose guard
    ctx.fillStyle = '#7a5a0f';
    ctx.fillRect(-1, -5, 2, 4);
    
    // Muscled cuirass
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(-5, -2, 10, 9);
    
    // Muscle definition
    ctx.strokeStyle = '#7a5a0f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-2, 1, 2, 0, Math.PI);
    ctx.arc(2, 1, 2, 0, Math.PI);
    ctx.stroke();
    
    // Round shield
    ctx.fillStyle = '#8b6914';
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-facing * 7, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Lambda
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-facing * 8, 3);
    ctx.lineTo(-facing * 7, -1);
    ctx.lineTo(-facing * 6, 3);
    ctx.stroke();
    
    // Xiphos sword
    ctx.strokeStyle = '#aaa';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -7);
    ctx.lineTo(facing * 6, 5);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 7);
    ctx.lineTo(-2, 12);
    ctx.moveTo(2, 7);
    ctx.lineTo(2, 12);
    ctx.stroke();
  }

  drawPhalanx(ctx, color, facing) {
    const scale = 1.1;
    ctx.scale(scale, scale);
    
    // Multiple helmets (formation)
    ctx.fillStyle = '#8b6914';
    
    // Back row
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-7, -8, 4, 4);
    ctx.fillRect(3, -8, 4, 4);
    
    // Middle row
    ctx.globalAlpha = 0.7;
    ctx.fillRect(-5, -6, 4, 4);
    ctx.fillRect(1, -6, 4, 4);
    
    // Front helmet
    ctx.globalAlpha = 1;
    ctx.fillRect(-3, -10, 6, 6);
    
    // Front crest
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-1, -11, 2, 1);
    
    // Overlapping shields
    ctx.fillStyle = '#8b6914';
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1.5;
    
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(-5, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(5, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Spears extending out
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.lineTo(-6, 8);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.lineTo(0, 8);
    ctx.stroke();
    
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.moveTo(6, -5);
    ctx.lineTo(6, 8);
    ctx.stroke();
    
    ctx.globalAlpha = 1;
  }

  drawLeonidas(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Ornate Corinthian helmet
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(-5, -11, 10, 9);
    
    // Golden accents
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1;
    ctx.strokeRect(-5, -11, 10, 9);
    
    // Magnificent red crest
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-1.5, -14, 3, 3);
    ctx.beginPath();
    ctx.moveTo(-3, -14);
    ctx.lineTo(-4, -17);
    ctx.lineTo(4, -17);
    ctx.lineTo(3, -14);
    ctx.closePath();
    ctx.fill();
    
    // Eye slit with glow
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 8;
    ctx.fillRect(-4, -7, 8, 2);
    ctx.shadowBlur = 0;
    
    // Nose guard
    ctx.fillStyle = '#c9a835';
    ctx.fillRect(-1, -5, 2, 4);
    
    // Heroic cuirass
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(-5, -2, 10, 9);
    
    // Muscle definition (gold)
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-2, 1, 2, 0, Math.PI);
    ctx.arc(2, 1, 2, 0, Math.PI);
    ctx.stroke();
    
    // Cape
    ctx.fillStyle = '#8b0000';
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.lineTo(-7, 8);
    ctx.lineTo(-3, 7);
    ctx.closePath();
    ctx.fill();
    
    // Legendary shield
    ctx.fillStyle = '#d4af37';
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.shadowColor = '#d4af37';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(-facing * 7, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Lambda (glowing)
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(-facing * 8, 3);
    ctx.lineTo(-facing * 7, -1);
    ctx.lineTo(-facing * 6, 3);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Legendary spear
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -10);
    ctx.lineTo(facing * 6, 6);
    ctx.stroke();
    ctx.shadowBlur = 0;
    
    // Spear head
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -10);
    ctx.lineTo(facing * 4, -6);
    ctx.lineTo(facing * 8, -6);
    ctx.closePath();
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Legs
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 7);
    ctx.lineTo(-2, 12);
    ctx.moveTo(2, 7);
    ctx.lineTo(2, 12);
    ctx.stroke();
  }

  createBladeFuryEffect(unit) {
    this.buffEffects.push({
      type: 'blade_fury',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: unit.facing * (Math.random() * 100 + 50),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createSneakEffect(unit, target) {
    this.buffEffects.push({
      type: 'sneak',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 15 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 100,
        vy: (Math.random() - 0.5) * 100,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createDashEffect(unit) {
    this.buffEffects.push({
      type: 'dash',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      facing: unit.facing,
      particles: Array.from({ length: 12 }, () => ({
        x: -unit.facing * (Math.random() * 15 + 5),
        y: (Math.random() - 0.5) * 20,
        vx: -unit.facing * (Math.random() * 120 + 80),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 3 + 1
      }))
    });
  }

  createBerserkerJumpEffect(unit) {
    this.buffEffects.push({
      type: 'berserker_jump',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 20 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 150,
        vy: -Math.random() * 120 - 80,
        size: Math.random() * 4 + 2
      })),
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 5,
        speed: 150 + i * 30,
        alpha: 1 - i * 0.2
      }))
    });
  }

  createHarvestHealEffect(unit) {
    this.buffEffects.push({
      type: 'harvest_heal',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: -Math.random() * 30,
        vx: 0,
        vy: Math.random() * 60 + 40,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createLoyalCompanionEffect(unit) {
    this.buffEffects.push({
      type: 'loyal_companion',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      facing: unit.facing,
      particles: Array.from({ length: 8 }, () => ({
        x: -unit.facing * (Math.random() * 15 + 5),
        y: (Math.random() - 0.5) * 15,
        vx: -unit.facing * (Math.random() * 100 + 60),
        vy: (Math.random() - 0.5) * 60,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createPlowThroughEffect(unit) {
    this.buffEffects.push({
      type: 'plow_through',
      x: unit.x,
      y: unit.y,
      life: 0.3,
      maxLife: 0.3,
      facing: unit.facing,
      particles: Array.from({ length: 12 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 30,
        vx: -unit.facing * (Math.random() * 80 + 40),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createSeaDogEffect(unit) {
    this.buffEffects.push({
      type: 'sea_dog',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 25,
        y: (Math.random() - 0.5) * 25,
        vx: (Math.random() - 0.5) * 80,
        vy: -Math.random() * 60 - 30,
        size: Math.random() * 2 + 1
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 80 + i * 20,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createBlackPowderEffect(unit, target) {
    this.buffEffects.push({
      type: 'black_powder',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 20 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: (Math.random() - 0.5) * 150,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 5,
        speed: 120 + i * 30,
        alpha: 1 - i * 0.25
      }))
    });
  }

  createBoardingActionEffect(unit) {
    this.buffEffects.push({
      type: 'boarding_action',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 18 }, () => ({
        x: (Math.random() - 0.5) * 35,
        y: (Math.random() - 0.5) * 35,
        vx: (Math.random() - 0.5) * 140,
        vy: -Math.random() * 100 - 60,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 5,
        speed: 140 + i * 30,
        alpha: 1 - i * 0.2
      }))
    });
  }

  createGrapeshotEffect(unit, angle) {
    this.buffEffects.push({
      type: 'grapeshot',
      x: unit.x,
      y: unit.y,
      angle: angle,
      life: 0.4,
      maxLife: 0.4,
      particles: Array.from({ length: 15 }, () => ({
        x: 0,
        y: 0,
        vx: Math.cos(angle + (Math.random() - 0.5) * Math.PI / 3) * (Math.random() * 100 + 80),
        vy: Math.sin(angle + (Math.random() - 0.5) * Math.PI / 3) * (Math.random() * 100 + 80),
        size: Math.random() * 3 + 2
      }))
    });
  }

  createJollyRogerEffect(unit) {
    this.buffEffects.push({
      type: 'jolly_roger',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      particles: Array.from({ length: 8 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 60,
        vy: -Math.random() * 50 - 30,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createOceanFuryWaveEffect(x, y) {
    this.buffEffects.push({
      type: 'ocean_fury_wave',
      x: x,
      y: y,
      life: 0.8,
      maxLife: 0.8,
      rings: Array.from({ length: 5 }, (_, i) => ({
        radius: 10,
        speed: 100 + i * 20,
        alpha: 1 - i * 0.15
      })),
      particles: Array.from({ length: 30 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 200,
        vy: (Math.random() - 0.5) * 200,
        size: Math.random() * 4 + 2
      }))
    });
  }

  drawFarmer(ctx, color, facing) {
    // Straw hat
    ctx.fillStyle = '#f5deb3';
    ctx.beginPath();
    ctx.ellipse(0, -9, 5, 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#d2b48c';
    ctx.beginPath();
    ctx.ellipse(0, -11, 3.5, 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -5, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Overalls
    ctx.fillStyle = '#4169e1';
    ctx.fillRect(-4, -2, 8, 8);
    
    // Overalls straps
    ctx.strokeStyle = '#4169e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(-2, 0);
    ctx.moveTo(2, -2);
    ctx.lineTo(2, 0);
    ctx.stroke();
    
    // Pitchfork
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(facing * 6, -6);
    ctx.lineTo(facing * 6, 6);
    ctx.stroke();
    
    // Pitchfork prongs
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(facing * 4, -6);
    ctx.lineTo(facing * 4, -2);
    ctx.moveTo(facing * 6, -6);
    ctx.lineTo(facing * 6, -2);
    ctx.moveTo(facing * 8, -6);
    ctx.lineTo(facing * 8, -2);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#4169e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
  }

  drawScarecrow(ctx, color, facing) {
    // Hat
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-5, -10, 10, 2);
    ctx.fillRect(-3.5, -12, 7, 2);
    
    // Straw head
    ctx.fillStyle = '#f5deb3';
    ctx.fillRect(-3.5, -8, 7, 6);
    
    // Straw sticking out
    ctx.strokeStyle = '#f5deb3';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-4, -7 + i * 2);
      ctx.lineTo(-5, -7 + i * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4, -7 + i * 2);
      ctx.lineTo(5, -7 + i * 2);
      ctx.stroke();
    }
    
    // Face (X eyes and stitched mouth)
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-2, -6);
    ctx.lineTo(-1, -5);
    ctx.moveTo(-1, -6);
    ctx.lineTo(-2, -5);
    ctx.moveTo(1, -6);
    ctx.lineTo(2, -5);
    ctx.moveTo(2, -6);
    ctx.lineTo(1, -5);
    ctx.stroke();
    
    // Stitched mouth
    ctx.beginPath();
    ctx.moveTo(-2, -3);
    ctx.lineTo(2, -3);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-1.5 + i * 1.5, -3.5);
      ctx.lineTo(-1.5 + i * 1.5, -2.5);
      ctx.stroke();
    }
    
    // Shirt (burlap)
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-4, -2, 8, 7);
    
    // Patches
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1;
    ctx.strokeRect(-2, 0, 2, 2);
    ctx.strokeRect(1, 2, 2, 2);
    
    // Arms (stick out)
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-7, -2);
    ctx.moveTo(4, 0);
    ctx.lineTo(7, -2);
    ctx.stroke();
    
    // Legs (pole)
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 5);
    ctx.lineTo(0, 11);
    ctx.stroke();
  }

  drawFarmDog(ctx, color, facing) {
    // Body
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-5, -2, 10, 5);
    
    // Head
    ctx.fillStyle = '#8b4513';
    ctx.beginPath();
    ctx.arc(facing * 6, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Ears (floppy)
    ctx.fillStyle = '#654321';
    ctx.beginPath();
    ctx.ellipse(facing * 4, -6, 2, 3, facing > 0 ? -0.5 : 0.5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.beginPath();
    ctx.ellipse(facing * 8, -6, 2, 3, facing > 0 ? 0.5 : -0.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Nose
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 8, -3, 1.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Eye
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(facing * 6, -5, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Collar
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(facing * 6, -1, 4.5, 0.5, Math.PI - 0.5);
    ctx.stroke();
    
    // Legs
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-3, 3);
    ctx.lineTo(-3, 8);
    ctx.moveTo(0, 3);
    ctx.lineTo(0, 8);
    ctx.moveTo(3, 3);
    ctx.lineTo(3, 8);
    ctx.stroke();
    
    // Tail
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.quadraticCurveTo(-8, -2, -7, -5);
    ctx.stroke();
  }

  drawTractor(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Cab
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(-4, -6, 8, 8);
    
    // Window
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(-3, -5, 6, 4);
    
    // Engine hood
    ctx.fillStyle = '#cc0000';
    ctx.fillRect(facing > 0 ? 4 : -8, -4, 4, 6);
    
    // Exhaust pipe
    ctx.fillStyle = '#333';
    ctx.fillRect(facing > 0 ? 3 : -3, -9, 1.5, 4);
    
    // Smoke puff
    ctx.fillStyle = 'rgba(100, 100, 100, 0.4)';
    ctx.beginPath();
    ctx.arc(facing > 0 ? 3.5 : -2.5, -10, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Big rear wheel
    ctx.fillStyle = '#2a2a2a';
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(facing > 0 ? -3 : 3, 4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Wheel treads
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      ctx.strokeStyle = '#444';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo((facing > 0 ? -3 : 3) + Math.cos(angle) * 2, 4 + Math.sin(angle) * 2);
      ctx.lineTo((facing > 0 ? -3 : 3) + Math.cos(angle) * 3.5, 4 + Math.sin(angle) * 3.5);
      ctx.stroke();
    }
    
    // Small front wheel
    ctx.fillStyle = '#2a2a2a';
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(facing > 0 ? 5 : -5, 2, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  drawCombineHarvester(ctx, color, facing) {
    const scale = 1.3;
    ctx.scale(scale, scale);
    
    // Main body
    ctx.fillStyle = '#ff8c00';
    ctx.fillRect(-6, -6, 12, 10);
    
    // Cab
    ctx.fillStyle = '#ffa500';
    ctx.fillRect(-4, -8, 6, 4);
    
    // Windows
    ctx.fillStyle = '#87ceeb';
    ctx.fillRect(-3, -7, 4, 2);
    
    // Header (cutting platform)
    ctx.fillStyle = '#888';
    ctx.fillRect(facing > 0 ? 6 : -10, -3, 4, 6);
    
    // Cutting blades
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(facing > 0 ? 6 : -10, -2 + i * 2);
      ctx.lineTo(facing > 0 ? 10 : -6, -2 + i * 2);
      ctx.stroke();
    }
    
    // Reel (rotating)
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(facing > 0 ? 8 : -8, -5);
      ctx.lineTo((facing > 0 ? 8 : -8) + Math.cos(angle) * 2, -5 + Math.sin(angle) * 2);
      ctx.stroke();
    }
    
    // Grain tank
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(-5, -4, 4, 6);
    
    // Unloading auger
    ctx.strokeStyle = '#888';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -4);
    ctx.lineTo(-8, -7);
    ctx.stroke();
    
    // Wheels
    ctx.fillStyle = '#2a2a2a';
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-4, 5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, 5, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  drawMinotaur(ctx, color, facing) {
    const scale = 1.1;
    ctx.scale(scale, scale);
    
    // Bull head
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(-4, -10, 8, 6);
    
    // Horns
    ctx.fillStyle = '#f5f5dc';
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.quadraticCurveTo(-6, -11, -7, -13);
    ctx.lineTo(-5, -10);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(4, -9);
    ctx.quadraticCurveTo(6, -11, 7, -13);
    ctx.lineTo(5, -10);
    ctx.closePath();
    ctx.fill();
    
    // Snout
    ctx.fillStyle = '#a0826d';
    ctx.fillRect(-3, -6, 6, 3);
    
    // Nostrils
    ctx.fillStyle = '#000';
    ctx.fillRect(-2, -5, 1, 1.5);
    ctx.fillRect(1, -5, 1, 1.5);
    
    // Eyes (angry)
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(-2, -8, 1, 0, Math.PI * 2);
    ctx.arc(2, -8, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Muscular body
    ctx.fillStyle = '#654321';
    ctx.fillRect(-5, -3, 10, 9);
    
    // Chest muscles
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-2, 0, 2, 0, Math.PI);
    ctx.arc(2, 0, 2, 0, Math.PI);
    ctx.stroke();
    
    // Battle axe
    ctx.fillStyle = '#666';
    ctx.fillRect(facing * 6, -4, facing * 6, 4);
    
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(facing * 6, -1, facing * 4, 7);
    
    // Legs
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-2, 6);
    ctx.lineTo(-2, 11);
    ctx.moveTo(2, 6);
    ctx.lineTo(2, 11);
    ctx.stroke();
    
    // Hooves
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(-3, 10, 2, 2);
    ctx.fillRect(1, 10, 2, 2);
  }

  drawCentaur(ctx, color, facing) {
    const scale = 1.1;
    ctx.scale(scale, scale);
    
    // Human torso
    ctx.fillStyle = '#d4a574';
    ctx.fillRect(-3, -8, 6, 5);
    
    // Head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -10, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Hair
    ctx.fillStyle = '#654321';
    ctx.fillRect(-3, -12, 6, 3);
    
    // Bow
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-facing * 5, -5, 6, facing > 0 ? -Math.PI/2 : Math.PI/2, facing > 0 ? Math.PI/2 : -Math.PI/2);
    ctx.stroke();
    
    // Arrow
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(facing * 3, -5);
    ctx.lineTo(facing * 6, -5);
    ctx.stroke();
    
    // Horse body
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-6, -3, 12, 6);
    
    // Horse head/neck
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(facing * 6, -5, facing * 3, 4);
    
    // Mane
    ctx.fillStyle = '#654321';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(facing * (7 - i), -6 + i, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Legs
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-4, 3);
    ctx.lineTo(-4, 8);
    ctx.moveTo(0, 3);
    ctx.lineTo(0, 8);
    ctx.moveTo(4, 3);
    ctx.lineTo(4, 8);
    ctx.stroke();
    
    // Tail
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-9, 2, -8, 5);
    ctx.stroke();
  }

  drawHarpy(ctx, color, facing) {
    // Bird body
    ctx.fillStyle = '#8a2be2';
    ctx.fillRect(-3, -2, 6, 5);
    
    // Human-like head
    ctx.fillStyle = '#d4a574';
    ctx.beginPath();
    ctx.arc(0, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Wild hair
    ctx.fillStyle = '#000';
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI - Math.PI;
      const x = Math.cos(angle) * 3;
      const y = -6 + Math.sin(angle) * 3;
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Fierce eyes
    ctx.fillStyle = '#ffff00';
    ctx.shadowColor = '#ffff00';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(-1.5, -6, 1, 0, Math.PI * 2);
    ctx.arc(1.5, -6, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Wings spread
    ctx.fillStyle = '#9370db';
    ctx.beginPath();
    ctx.moveTo(-3, -1);
    ctx.lineTo(-8, -5);
    ctx.lineTo(-6, 1);
    ctx.closePath();
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(3, -1);
    ctx.lineTo(8, -5);
    ctx.lineTo(6, 1);
    ctx.closePath();
    ctx.fill();
    
    // Wing feathers
    ctx.strokeStyle = '#8a2be2';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-3 - i * 1.5, -1);
      ctx.lineTo(-4 - i * 1.5, -3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(3 + i * 1.5, -1);
      ctx.lineTo(4 + i * 1.5, -3);
      ctx.stroke();
    }
    
    // Talons
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-2, 3);
    ctx.lineTo(-3, 7);
    ctx.moveTo(0, 3);
    ctx.lineTo(0, 7);
    ctx.moveTo(2, 3);
    ctx.lineTo(3, 7);
    ctx.stroke();
    
    // Tail feathers
    ctx.fillStyle = '#8a2be2';
    ctx.beginPath();
    ctx.moveTo(-1, 3);
    ctx.lineTo(-2, 6);
    ctx.lineTo(0, 5);
    ctx.lineTo(2, 6);
    ctx.lineTo(1, 3);
    ctx.closePath();
    ctx.fill();
  }

  drawCyclops(ctx, color, facing) {
    const scale = 1.2;
    ctx.scale(scale, scale);
    
    // Large head
    ctx.fillStyle = '#a0826d';
    ctx.beginPath();
    ctx.arc(0, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    
    // Single large eye
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#ffaa00';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ff6600';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(0, -6, 2, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#000';
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(0, -6, 1, 0, Math.PI * 2);
    ctx.fill();
    
    // Brow ridge
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -7, 4, Math.PI, 0);
    ctx.stroke();
    
    // Mouth
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -3, 2, 0, Math.PI);
    ctx.stroke();
    
    // Massive body
    ctx.fillStyle = '#8b7355';
    ctx.fillRect(-6, -1, 12, 10);
    
    // Boulder
    ctx.fillStyle = '#888';
    ctx.strokeStyle = '#666';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(facing * 8, -4, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    
    // Boulder cracks
    ctx.strokeStyle = '#555';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(facing * 7, -5);
    ctx.lineTo(facing * 9, -3);
    ctx.moveTo(facing * 6, -4);
    ctx.lineTo(facing * 8, -2);
    ctx.stroke();
    
    // Tree trunk club
    ctx.fillStyle = '#654321';
    ctx.fillRect(-facing * 7, 0, -facing * 3, 5);
    
    // Legs
    ctx.strokeStyle = '#8b7355';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-3, 9);
    ctx.lineTo(-3, 13);
    ctx.moveTo(3, 9);
    ctx.lineTo(3, 13);
    ctx.stroke();
  }

  drawHydra(ctx, color, facing) {
    const scale = 1.3;
    ctx.scale(scale, scale);
    
    // Main body
    ctx.fillStyle = '#228b22';
    ctx.fillRect(-7, 0, 14, 6);
    
    // Scales
    ctx.fillStyle = '#1e7a1e';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-5 + i * 3, 2, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    
    // Central head (largest)
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -6);
    ctx.stroke();
    
    ctx.fillStyle = '#228b22';
    ctx.beginPath();
    ctx.arc(0, -8, 3.5, 0, Math.PI * 2);
    ctx.fill();
    
    // Left head
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-2, 0);
    ctx.quadraticCurveTo(-4, -2, -4, -5);
    ctx.stroke();
    
    ctx.fillStyle = '#228b22';
    ctx.beginPath();
    ctx.arc(-4, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Right head
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(4, -2, 4, -5);
    ctx.stroke();
    
    ctx.fillStyle = '#228b22';
    ctx.beginPath();
    ctx.arc(4, -6, 3, 0, Math.PI * 2);
    ctx.fill();
    
    // Eyes on all heads (glowing)
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = '#ff0000';
    ctx.shadowBlur = 8;
    // Center head eyes
    ctx.beginPath();
    ctx.arc(-1, -8, 1, 0, Math.PI * 2);
    ctx.arc(1, -8, 1, 0, Math.PI * 2);
    ctx.fill();
    // Left head eyes
    ctx.beginPath();
    ctx.arc(-4.5, -6.5, 0.8, 0, Math.PI * 2);
    ctx.arc(-3.5, -6.5, 0.8, 0, Math.PI * 2);
    ctx.fill();
    // Right head eyes
    ctx.beginPath();
    ctx.arc(3.5, -6.5, 0.8, 0, Math.PI * 2);
    ctx.arc(4.5, -6.5, 0.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    // Fangs
    ctx.fillStyle = '#fff';
    // Center
    ctx.fillRect(-0.5, -6, 1, 2);
    // Left
    ctx.fillRect(-4.5, -4.5, 0.7, 1.5);
    // Right
    ctx.fillRect(4, -4.5, 0.7, 1.5);
    
    // Legs
    ctx.strokeStyle = '#1e7a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-5, 6);
    ctx.lineTo(-5, 10);
    ctx.moveTo(0, 6);
    ctx.lineTo(0, 10);
    ctx.moveTo(5, 6);
    ctx.lineTo(5, 10);
    ctx.stroke();
    
    // Tail with spikes
    ctx.strokeStyle = '#228b22';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.quadraticCurveTo(-10, 3, -9, -2);
    ctx.stroke();
    
    ctx.fillStyle = '#1e7a1e';
    for (let i = 0; i < 3; i++) {
      const t = i / 3;
      const x = -7 - t * 2;
      const y = 2 - t * 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 1.5, y - 2);
      ctx.lineTo(x - 0.5, y + 0.5);
      ctx.closePath();
      ctx.fill();
    }
  }

  createRaidSpoilsEffect(unit) {
    this.buffEffects.push({
      type: 'raid_spoils',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 15 }, () => ({
        x: (Math.random() - 0.5) * 25,
        y: (Math.random() - 0.5) * 25,
        vx: (Math.random() - 0.5) * 90,
        vy: -Math.random() * 90 - 50,
        size: Math.random() * 3 + 1
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 90 + i * 25,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createBloodFrenzyEffect(unit) {
    this.buffEffects.push({
      type: 'blood_frenzy',
      x: unit.x,
      y: unit.y - 10,
      life: 0.6,
      maxLife: 0.6,
      particles: Array.from({ length: 25 }, () => ({
        x: (Math.random() - 0.5) * 40,
        y: (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 160,
        vy: -Math.random() * 130 - 90,
        size: Math.random() * 4 + 2
      })),
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 5,
        speed: 160 + i * 35,
        alpha: 1 - i * 0.2
      }))
    });
  }

  createWarChiefEffect(unit) {
    this.buffEffects.push({
      type: 'war_chief',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 10,
        speed: 90 + i * 25,
        alpha: 1 - i * 0.25
      }))
    });
  }

  createLabyrinthRageEffect(unit) {
    this.buffEffects.push({
      type: 'labyrinth_rage',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 15 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 100 - 60,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 100 + i * 25,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createSwiftShotEffect(unit) {
    this.buffEffects.push({
      type: 'swift_shot',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      facing: unit.facing,
      particles: Array.from({ length: 10 }, () => ({
        x: -unit.facing * (Math.random() * 20 + 10),
        y: (Math.random() - 0.5) * 25,
        vx: -unit.facing * (Math.random() * 100 + 80),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createDiveStrikeEffect(unit, target) {
    this.buffEffects.push({
      type: 'dive_strike',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 12 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 150,
        vy: (Math.random() - 0.5) * 150,
        size: Math.random() * 3 + 2
      }))
    });
  }

  createMultiHeadEffect(unit) {
    this.buffEffects.push({
      type: 'multi_head',
      x: unit.x,
      y: unit.y - 10,
      life: 0.6,
      maxLife: 0.6,
      particles: Array.from({ length: 20 }, () => ({
        x: (Math.random() - 0.5) * 40,
        y: (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 140,
        vy: -Math.random() * 120 - 80,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 3 }, (_, i) => ({
        radius: 5,
        speed: 120 + i * 30,
        alpha: 1 - i * 0.2
      }))
    });
  }

  createLabyrinthFuryEffect(unit) {
    this.buffEffects.push({
      type: 'labyrinth_fury',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      stacks: unit.furyStacks || 0,
      particles: Array.from({ length: 15 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: (Math.random() - 0.5) * 30,
        vx: (Math.random() - 0.5) * 120,
        vy: -Math.random() * 100 - 60,
        size: Math.random() * 3 + 2
      })),
      rings: Array.from({ length: 2 }, (_, i) => ({
        radius: 5,
        speed: 100 + i * 25,
        alpha: 1 - i * 0.3
      }))
    });
  }

  createLabyrinthFuryStackEffect(unit) {
    this.buffEffects.push({
      type: 'labyrinth_fury_stack',
      x: unit.x,
      y: unit.y - 10,
      life: 0.3,
      maxLife: 0.3,
      stacks: unit.furyStacks || 0,
      particles: Array.from({ length: 10 }, () => ({
        x: (Math.random() - 0.5) * 20,
        y: (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 80,
        vy: -Math.random() * 60 - 40,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createWildHuntEffect(unit) {
    this.buffEffects.push({
      type: 'wild_hunt',
      x: unit.x,
      y: unit.y - 10,
      life: 0.4,
      maxLife: 0.4,
      facing: unit.facing,
      particles: Array.from({ length: 12 }, () => ({
        x: -unit.facing * (Math.random() * 20 + 10),
        y: (Math.random() - 0.5) * 25,
        vx: -unit.facing * (Math.random() * 120 + 100),
        vy: (Math.random() - 0.5) * 80,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createSonicScreechEffect(unit, target) {
    this.buffEffects.push({
      type: 'sonic_screech',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 15 }, () => ({
        angle: Math.random() * Math.PI * 2,
        distance: Math.random() * 80 + 40,
        speed: Math.random() * 120 + 80,
        size: Math.random() * 2 + 1
      }))
    });
  }

  createPetrifyingGazeEffect(unit, target) {
    this.buffEffects.push({
      type: 'petrifying_gaze',
      x: unit.x,
      y: unit.y - 10,
      targetX: target.x,
      targetY: target.y,
      life: 0.6,
      maxLife: 0.6,
      particles: Array.from({ length: 12 }, () => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 100,
        vy: (Math.random() - 0.5) * 100,
        size: Math.random() * 3 + 1
      }))
    });
  }

  createHydraRegenEffect(unit) {
    this.buffEffects.push({
      type: 'hydra_regen',
      x: unit.x,
      y: unit.y - 10,
      life: 0.5,
      maxLife: 0.5,
      particles: Array.from({ length: 15 }, () => ({
        x: (Math.random() - 0.5) * 30,
        y: -Math.random() * 40 - 20,
        vx: 0,
        vy: Math.random() * 80 + 60,
        size: Math.random() * 3 + 1
      }))
    });
  }
}