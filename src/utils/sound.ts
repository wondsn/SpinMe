import TrackPlayer from 'react-native-track-player';

// 트랙 정보 (배열)
const TRACKS = [
  {
    id: 'roulette',
    url: require('../assets/sounds/roulette_sound2.mp3'),
    title: 'Roulette Sound',
    artist: 'SpinMe',
  },
  {
    id: 'tick',
    url: require('../assets/sounds/roulette_tick.mp3'),
    title: 'Tick Sound',
    artist: 'SpinMe',
  },
];

// 사운드 초기화
export const initializeSounds = async () => {
  try {
    await TrackPlayer.setupPlayer();
    await TrackPlayer.reset();
    await TrackPlayer.add(TRACKS);
    await TrackPlayer.setVolume(0.7);
    console.log('TrackPlayer 사운드 초기화 완료');
  } catch (error) {
    console.error('TrackPlayer 사운드 초기화 실패:', error);
  }
};

// 룰렛 사운드 재생
export const playRouletteSound = async () => {
  try {
    await TrackPlayer.stop();
    await TrackPlayer.skip(0); // 인덱스로 접근
    await TrackPlayer.play();
    console.log('룰렛 사운드 재생 시작');
  } catch (error) {
    console.error('룰렛 사운드 재생 실패:', error);
  }
};

// 틱 사운드 재생
export const playTickSound = async () => {
  try {
    await TrackPlayer.stop();
    await TrackPlayer.skip(1); // 인덱스로 접근
    await TrackPlayer.setVolume(0.3);
    await TrackPlayer.play();
    console.log('틱 사운드 재생 시작');
  } catch (error) {
    console.error('틱 사운드 재생 실패:', error);
  }
};

// 모든 사운드 정지
export const stopAllSounds = async () => {
  try {
    await TrackPlayer.stop();
    console.log('모든 사운드 정지');
  } catch (error) {
    console.error('사운드 정지 실패:', error);
  }
};

// 사운드 정리
export const cleanupSounds = async () => {
  try {
    await TrackPlayer.reset();
    console.log('TrackPlayer 사운드 정리 완료');
  } catch (error) {
    console.error('TrackPlayer 사운드 정리 실패:', error);
  }
};

// 사운드 볼륨 설정
export const setSoundVolume = async (volume: number) => {
  try {
    await TrackPlayer.setVolume(volume);
    console.log('사운드 볼륨 설정:', volume);
  } catch (error) {
    console.error('사운드 볼륨 설정 실패:', error);
  }
}; 