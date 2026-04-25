import TrackPlayer, { Event } from 'react-native-track-player';

export async function setupTrackPlayer() {
  try {
    await TrackPlayer.setupPlayer();
    
    // TrackPlayer 이벤트 리스너 등록
    TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
    TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
    TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());
    TrackPlayer.addEventListener(Event.RemoteNext, () => TrackPlayer.skipToNext());
    TrackPlayer.addEventListener(Event.RemotePrevious, () => TrackPlayer.skipToPrevious());
    
    console.log('TrackPlayer 서비스 설정 완료');
  } catch (error) {
    console.error('TrackPlayer 서비스 설정 실패:', error);
  }
}

export async function addTrack(track: any) {
  try {
    await TrackPlayer.add(track);
    console.log('트랙 추가 완료:', track.title);
  } catch (error) {
    console.error('트랙 추가 실패:', error);
  }
}

export async function playTrack() {
  try {
    await TrackPlayer.play();
    console.log('트랙 재생 시작');
  } catch (error) {
    console.error('트랙 재생 실패:', error);
  }
}

export async function pauseTrack() {
  try {
    await TrackPlayer.pause();
    console.log('트랙 재생 일시정지');
  } catch (error) {
    console.error('트랙 일시정지 실패:', error);
  }
}

export async function stopTrack() {
  try {
    await TrackPlayer.stop();
    console.log('트랙 재생 중지');
  } catch (error) {
    console.error('트랙 중지 실패:', error);
  }
}

export async function resetTrackPlayer() {
  try {
    await TrackPlayer.reset();
    console.log('TrackPlayer 리셋 완료');
  } catch (error) {
    console.error('TrackPlayer 리셋 실패:', error);
  }
} 