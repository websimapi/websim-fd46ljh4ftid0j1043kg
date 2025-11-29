export const factions = {
  prehistoric: {
    name: 'Prehistoric',
    units: [
      { 
        name: 'Caveman', 
        health: 100, 
        damage: 10, 
        range: 30, 
        speed: 1.0, 
        cost: 15,
        buff: { type: 'primal_rage', value: 1.25, description: 'Primal Rage: +25% damage when below 50% HP' }
      },
      { 
        name: 'Hunter', 
        health: 80, 
        damage: 15, 
        range: 170, 
        speed: 1.1, 
        cost: 30,
        buff: { type: 'tracking', value: 1.4, description: 'Tracking: +40% damage to enemies below 30% HP' }
      },
      { 
        name: 'Sabertooth', 
        health: 120, 
        damage: 20, 
        range: 32, 
        speed: 1.5, 
        cost: 50,
        buff: { type: 'sneak', value: 1.6, description: 'Sneak Attack: +60% damage on first attack per target' }
      },
      { 
        name: 'Mammoth', 
        health: 300, 
        damage: 25, 
        range: 35, 
        speed: 0.6, 
        cost: 80,
        buff: { type: 'relentless_charge', value: 1.35, description: 'Relentless Charge: +35% damage while charging' }
      },
      { 
        name: 'T-Rex', 
        health: 350, 
        damage: 45, 
        range: 40, 
        speed: 0.8, 
        cost: 120,
        buff: { type: 'apex_predator', value: 0.8, description: 'Apex Predator: Nearby enemies deal 20% less damage' }
      }
    ]
  },
  medieval: {
    name: 'Medieval',
    units: [
      { 
        name: 'Knight', 
        health: 180, 
        damage: 18, 
        range: 32, 
        speed: 0.9, 
        cost: 45,
        buff: { type: 'knight_charge', value: 1.5, description: 'Knight Charge: +50% movement speed when below 60% HP' }
      },
      { 
        name: 'Archer', 
        health: 70, 
        damage: 12, 
        range: 150, 
        speed: 1.0, 
        cost: 25,
        buff: { type: 'piercing_shot', value: 1.0, description: 'Piercing Shot: Arrows can pierce through enemies' }
      },
      { 
        name: 'Swordsman', 
        health: 110, 
        damage: 15, 
        range: 30, 
        speed: 1.2, 
        cost: 30,
        buff: { type: 'blade_fury', value: 1.35, description: 'Blade Fury: +35% damage when above 50% HP' }
      },
      { 
        name: 'Pikeman', 
        health: 130, 
        damage: 20, 
        range: 45, 
        speed: 0.8, 
        cost: 55,
        buff: { type: 'formation_bonus', value: 1.3, description: 'Formation Bonus: +30% damage when near allies' }
      },
      { 
        name: 'Catapult', 
        health: 200, 
        damage: 50, 
        range: 180, 
        speed: 0.5, 
        cost: 100,
        buff: { type: 'siege_weapon', value: 1.15, description: 'Siege Weapon: Deals area damage to nearby enemies' }
      }
    ]
  },
  dynasty: {
    name: 'Dynasty',
    units: [
      { 
        name: 'Warrior', 
        health: 130, 
        damage: 14, 
        range: 30, 
        speed: 1.1, 
        cost: 28,
        buff: { type: 'iron_discipline', value: 1.25, description: 'Iron Discipline: +25% damage when above 70% HP' }
      },
      { 
        name: 'Crossbowman', 
        health: 75, 
        damage: 16, 
        range: 160, 
        speed: 0.95, 
        cost: 35,
        buff: { type: 'armor_piercing', value: 0.5, description: 'Armor Piercing: Ignores 50% of enemy damage reduction' }
      },
      { 
        name: 'Monk', 
        health: 90, 
        damage: 8, 
        range: 28, 
        speed: 1.0, 
        cost: 40,
        buff: { type: 'inner_peace', value: 1.4, description: 'Inner Peace: Nearby allies gain 40% attack speed' }
      },
      { 
        name: 'War Elephant', 
        health: 280, 
        damage: 28, 
        range: 35, 
        speed: 0.65, 
        cost: 85,
        buff: { type: 'mobile_fortress', value: 0.7, description: 'Mobile Fortress: Nearby allies take 30% less damage' }
      },
      { 
        name: 'Dragon', 
        health: 320, 
        damage: 50, 
        range: 190, 
        speed: 1.2, 
        cost: 150,
        buff: { type: 'dragon_breath', value: 1.4, description: 'Dragon Breath: Attacks deal burn damage and +40% damage' }
      }
    ]
  },
  modern: {
    name: 'Modern',
    units: [
      { 
        name: 'Infantry', 
        health: 110, 
        damage: 16, 
        range: 130, 
        speed: 1.15, 
        cost: 35,
        buff: { type: 'suppressive_fire', value: 1.2, description: 'Suppressive Fire: Enemies hit move 20% slower for 2s' }
      },
      { 
        name: 'Sniper', 
        health: 65, 
        damage: 35, 
        range: 210, 
        speed: 0.85, 
        cost: 55,
        buff: { type: 'headshot', value: 2.0, description: 'Headshot: Critical hits deal double damage' }
      },
      { 
        name: 'Commando', 
        health: 140, 
        damage: 22, 
        range: 115, 
        speed: 1.4, 
        cost: 65,
        buff: { type: 'close_quarters', value: 1.4, description: 'Close Quarters: +40% damage at close range' }
      },
      { 
        name: 'Tank', 
        health: 400, 
        damage: 30, 
        range: 150, 
        speed: 0.55, 
        cost: 110,
        buff: { type: 'armor_plating', value: 0.5, description: 'Armor Plating: Takes 50% less damage' }
      },
      { 
        name: 'Helicopter', 
        health: 250, 
        damage: 55, 
        range: 200, 
        speed: 1.3, 
        cost: 160,
        buff: { type: 'missile_barrage', value: 1.3, description: 'Missile Barrage: Attacks deal splash damage' }
      }
    ]
  },
  pirate: {
    name: 'Pirate',
    units: [
      { 
        name: 'Pirate', 
        health: 95, 
        damage: 12, 
        range: 30, 
        speed: 1.2, 
        cost: 20,
        buff: { type: 'sea_dog', value: 1.4, description: 'Sea Dog: +40% damage when near 3+ allies' }
      },
      { 
        name: 'Musketeer', 
        health: 85, 
        damage: 18, 
        range: 140, 
        speed: 0.95, 
        cost: 32,
        buff: { type: 'black_powder', value: 2.0, description: 'Black Powder: First shot deals double damage' }
      },
      { 
        name: 'Buccaneer', 
        health: 135, 
        damage: 20, 
        range: 32, 
        speed: 1.3, 
        cost: 50,
        buff: { type: 'boarding_action', value: 80, description: 'Boarding Action: Leaps to enemies when below 60% HP' }
      },
      { 
        name: 'Cannon', 
        health: 180, 
        damage: 45, 
        range: 170, 
        speed: 0.4, 
        cost: 95,
        buff: { type: 'grapeshot', value: 60, description: 'Grapeshot: Deals cone damage hitting multiple enemies' }
      },
      { 
        name: 'Ship', 
        health: 380, 
        damage: 40, 
        range: 185, 
        speed: 0.7, 
        cost: 140,
        buff: { type: 'jolly_roger', value: 8, description: 'Jolly Roger: Nearby enemies lose 8 HP per second' }
      }
    ]
  },
  wildwest: {
    name: 'Wild West',
    units: [
      { 
        name: 'Cowboy', 
        health: 90, 
        damage: 13, 
        range: 35, 
        speed: 1.1, 
        cost: 18,
        buff: { type: 'rope_em_down', value: 0.5, description: 'Rope \'Em Down: Attacks slow enemies by 50% for 3s' }
      },
      { 
        name: 'Gunslinger', 
        health: 75, 
        damage: 17, 
        range: 145, 
        speed: 1.2, 
        cost: 30,
        buff: { type: 'deadeye', value: 1.8, description: 'Deadeye: +80% damage when health is above 80%' }
      },
      { 
        name: 'Sheriff', 
        health: 125, 
        damage: 16, 
        range: 130, 
        speed: 0.9, 
        cost: 45,
        buff: { type: 'deputize', value: 0.25, description: 'Deputize: Nearby allies take 25% less damage' }
      },
      { 
        name: 'Outlaw', 
        health: 100, 
        damage: 22, 
        range: 120, 
        speed: 1.3, 
        cost: 60,
        buff: { type: 'wanted_man', value: 1.15, description: 'Wanted Man: Gains +15% damage stacking per kill (max 5 stacks)' }
      },
      { 
        name: 'Train', 
        health: 350, 
        damage: 35, 
        range: 150, 
        speed: 0.5, 
        cost: 130,
        buff: { type: 'iron_horse', value: 25, description: 'Iron Horse: Deals 25 damage to enemies in path while moving' }
      }
    ]
  },
  viking: {
    name: 'Viking',
    units: [
      { 
        name: 'Raider', 
        health: 105, 
        damage: 14, 
        range: 32, 
        speed: 1.15, 
        cost: 22,
        buff: { type: 'raid_spoils', value: 1.4, description: 'Raid Spoils: +40% damage for 5s after a kill' }
      },
      { 
        name: 'Berserker', 
        health: 95, 
        damage: 20, 
        range: 30, 
        speed: 1.3, 
        cost: 40,
        buff: { type: 'blood_frenzy', value: 160, description: 'Blood Frenzy: Leaps to low HP enemies when enraged' }
      },
      { 
        name: 'Shieldmaiden', 
        health: 140, 
        damage: 12, 
        range: 33, 
        speed: 0.95, 
        cost: 48,
        buff: { type: 'norse_resilience', value: 0.55, description: 'Norse Resilience: Takes 45% less damage' }
      },
      { 
        name: 'Longship', 
        health: 220, 
        damage: 28, 
        range: 155, 
        speed: 0.75, 
        cost: 90,
        buff: { type: 'ocean_fury', value: 1.3, description: 'Ocean Fury: Attacks create massive water waves' }
      },
      { 
        name: 'Jarl', 
        health: 180, 
        damage: 30, 
        range: 35, 
        speed: 1.0, 
        cost: 125,
        buff: { type: 'war_chief', value: 1.35, description: 'War Chief: Nearby allies deal +35% damage and take 20% less damage' }
      }
    ]
  },
  farmland: {
    name: 'FarmLand',
    units: [
      { 
        name: 'Farmer', 
        health: 95, 
        damage: 11, 
        range: 32, 
        speed: 1.0, 
        cost: 16,
        buff: { type: 'harvest', value: 15, description: 'Harvest: Heals nearby allies for 15 HP when killing an enemy' }
      },
      { 
        name: 'Scarecrow', 
        health: 70, 
        damage: 14, 
        range: 155, 
        speed: 0.7, 
        cost: 28,
        buff: { type: 'fear_aura', value: 0.8, description: 'Fear Aura: Nearby enemies move 20% slower' }
      },
      { 
        name: 'Farm Dog', 
        health: 85, 
        damage: 18, 
        range: 30, 
        speed: 1.6, 
        cost: 42,
        buff: { type: 'loyal_companion', value: 1.5, description: 'Loyal Companion: +50% movement speed when chasing enemies' }
      },
      { 
        name: 'Tractor', 
        health: 280, 
        damage: 22, 
        range: 38, 
        speed: 0.6, 
        cost: 85,
        buff: { type: 'plow_through', value: 15, description: 'Plow Through: Deals 15 damage to enemies while moving through them' }
      },
      { 
        name: 'Combine Harvester', 
        health: 340, 
        damage: 38, 
        range: 145, 
        speed: 0.55, 
        cost: 135,
        buff: { type: 'reaping', value: 90, description: 'Reaping: Attacks hit all enemies in a wide arc' }
      }
    ]
  },
  myth: {
    name: 'Myth',
    units: [
      { 
        name: 'Minotaur', 
        health: 160, 
        damage: 22, 
        range: 35, 
        speed: 1.0, 
        cost: 40,
        buff: { type: 'labyrinth_fury', value: 0.2, description: 'Labyrinth Fury: Gains +20% damage per hit taken (max 5 stacks)' }
      },
      { 
        name: 'Centaur', 
        health: 100, 
        damage: 18, 
        range: 165, 
        speed: 1.4, 
        cost: 45,
        buff: { type: 'wild_hunt', value: 1.5, description: 'Wild Hunt: +50% damage and speed when chasing wounded enemies' }
      },
      { 
        name: 'Harpy', 
        health: 75, 
        damage: 16, 
        range: 150, 
        speed: 1.5, 
        cost: 55,
        buff: { type: 'sonic_screech', value: 0.5, description: 'Sonic Screech: Attacks slow enemy attack speed by 50% for 3s' }
      },
      { 
        name: 'Cyclops', 
        health: 250, 
        damage: 32, 
        range: 140, 
        speed: 0.75, 
        cost: 90,
        buff: { type: 'petrifying_gaze', value: 0.3, description: 'Petrifying Gaze: 30% chance to slow enemy by 70% for 2s' }
      },
      { 
        name: 'Hydra', 
        health: 300, 
        damage: 48, 
        range: 38, 
        speed: 0.7, 
        cost: 145,
        buff: { type: 'regenerating_heads', value: 30, description: 'Regenerating Heads: Heals 30 HP per kill, attacks 3 nearest enemies' }
      }
    ]
  }
};