const poseDirectory = './src/assets/character/poses/';
const defaultPose = { id: 'standard', name: '基本の立ち姿' };
const poseNames = {
  welcome: 'お出迎え', stretch: '肩のストレッチ', rest: '腰かけて休憩',
  jacket: 'ジャケットを羽織る', hair: '髪を結う', water: '水分補給',
  boot: 'ブーツを整える', turn: '振り返る',
};
function poseList(ids, folder = '') {
  return [defaultPose, ...ids.map(id => ({
    id, name: poseNames[id],
    image: poseDirectory + folder + id + '.webp',
    rearImage: poseDirectory + folder + id + '-back.webp',
  }))];
}
export const STUDIO_POSES = poseList(Object.keys(poseNames));
const malePoses = poseList(['welcome', 'stretch', 'rest', 'water', 'boot'], 'male/');

export const studioPosesFor = bodyType => bodyType === 'studio-f' ? STUDIO_POSES : malePoses;
export const studioPoseOf = (id, bodyType = 'studio-f') => studioPosesFor(bodyType).find(pose => pose.id === id) ?? defaultPose;

export function homePoseKeys(bodyType) {
  return bodyType === 'studio-f'
    ? { poseKey: 'homePose', backKey: 'homePoseBack' }
    : { poseKey: 'maleHomePose', backKey: 'maleHomePoseBack' };
}

// Turning a pose and looking at its growth are independent controls.
export function homePoseView(settings, backOverride = null, showGrowth = false) {
  const { poseKey, backKey } = homePoseKeys(settings.bodyType);
  const pose = studioPoseOf(settings[poseKey], settings.bodyType);
  const back = backOverride ?? (settings[backKey] === true);
  return {
    pose, back, turnLabel: back ? '正面へ' : '後ろ姿',
    image: showGrowth ? undefined : back ? pose.rearImage : pose.image,
    growthLabel: pose.image && (showGrowth ? 'ポーズに戻る' : '基本姿勢で見る'),
  };
}
