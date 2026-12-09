// Edit the Home stations and guide dialogue here.
registerStudentPack({
  "schemaVersion": 1,
  "manifest": {
    "id": "relay_workshop",
    "name": "Relay Workshop",
    "author": "Class starter",
    "description": "Restore power by pairing numbered cells.",
    "iconColor": "purple",
    "position": {
      "x": 640,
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
});
