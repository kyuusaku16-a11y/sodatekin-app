const companions = {
  "female": [
    {
      "id": "welcome",
      "name": "お出迎え",
      "front": "../../../src/assets/character/poses/welcome.webp",
      "back": "../../../src/assets/character/poses/welcome-back.webp"
    },
    {
      "id": "stretch",
      "name": "肩のストレッチ",
      "front": "../../../src/assets/character/poses/stretch.webp",
      "back": "../../../src/assets/character/poses/stretch-back.webp"
    },
    {
      "id": "rest",
      "name": "腰かけて休憩",
      "front": "../../../src/assets/character/poses/rest.webp",
      "back": "../../../src/assets/character/poses/rest-back.webp"
    },
    {
      "id": "jacket",
      "name": "ジャケットを羽織る",
      "front": "../../../src/assets/character/poses/jacket.webp",
      "back": "../../../src/assets/character/poses/jacket-back.webp"
    },
    {
      "id": "hair",
      "name": "髪を結う",
      "front": "../../../src/assets/character/poses/hair.webp",
      "back": "../../../src/assets/character/poses/hair-back.webp"
    },
    {
      "id": "water",
      "name": "水分補給",
      "front": "../../../src/assets/character/poses/water.webp",
      "back": "../../../src/assets/character/poses/water-back.webp"
    },
    {
      "id": "boot",
      "name": "ブーツを整える",
      "front": "../../../src/assets/character/poses/boot.webp",
      "back": "../../../src/assets/character/poses/boot-back.webp"
    },
    {
      "id": "turn",
      "name": "振り返る",
      "front": "../../../src/assets/character/poses/turn.webp",
      "back": "../../../src/assets/character/poses/turn-back.webp"
    }
  ],
  "male": [
    {
      "id": "welcome",
      "name": "お出迎え",
      "front": "../../../src/assets/character/poses/male/welcome.webp",
      "back": "../../../src/assets/character/poses/male/welcome-back.webp"
    },
    {
      "id": "stretch",
      "name": "肩のストレッチ",
      "front": "../../../src/assets/character/poses/male/stretch.webp",
      "back": "../../../src/assets/character/poses/male/stretch-back.webp"
    },
    {
      "id": "rest",
      "name": "腰かけて休憩",
      "front": "../../../src/assets/character/poses/male/rest.webp",
      "back": "../../../src/assets/character/poses/male/rest-back.webp"
    },
    {
      "id": "water",
      "name": "水分補給",
      "front": "../../../src/assets/character/poses/male/water.webp",
      "back": "../../../src/assets/character/poses/male/water-back.webp"
    },
    {
      "id": "boot",
      "name": "ブーツを整える",
      "front": "../../../src/assets/character/poses/male/boot.webp",
      "back": "../../../src/assets/character/poses/male/boot-back.webp"
    }
  ]
};
const stages = ["はじめ","少し成長","成長中","たくましく","最大"];

const scenes = {
  female: [
    ['窓辺のウォームアップ', 'warmup'], ['朝のコーヒー', 'coffee'],
    ['ひと休み', 'seated'], ['お出迎え', 'welcome'], ['肩のストレッチ', 'stretch'],
    ['水分補給', 'water'], ['靴ひもを結ぶ', 'laces'], ['振り返る', 'turn'],
  ],
  male: [['リストバンドを整える', 'bench'], ['窓辺のストレッチ', 'stretch']],
};
