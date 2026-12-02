import type {LobbyStatus} from './lobbyAccess';
/** Copy only. Never converts display state to an entry permission. */
export const LOBBY_PRESENTATION_STATUS:Record<LobbyStatus,string>={
 unknown:'Status akses belum diketahui',locked:'Akses terkunci',available:'Sesi VR tersedia',
 in_progress:'Sesi VR sedang berlangsung',completed:'Sesi VR selesai',
};
export const MAP_TITLE='Peta 13 ruang';
export const MAP_DISCLAIMER='Maket skematis • bukan denah fasilitas tervalidasi';
