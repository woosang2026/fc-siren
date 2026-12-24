/* ============================================================
   FC Siren 공유 동기화 스위치
   - firestore: false → 이 기기에만 저장(localStorage). Firebase에 요청하지 않음.
   - Firebase Console에서 Firestore 규칙이 아래 두 칸의 읽기/쓰기를 허용하도록
     설정한 뒤 true로 바꾸면, 앱이 켜질 때 자동으로 실시간 동기화를 시작한다.
         fcSirenData/{docId}
         fcSirenPhotos/{photoId}
   - 기존 Our Kickers Forever 데이터(appData/main)는 이 앱이 건드리지 않는다.
============================================================ */
window.FC_SIREN_SYNC = { firestore: false };
