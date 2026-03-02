import { useAuthStore } from './useAuthStore';
import Cookies from 'js-cookie';

// 1. MOCKING: Kita berpura-pura menjadi js-cookie dan localStorage agar tidak error di environment Node.js (Jest)
jest.mock('js-cookie', () => ({
  set: jest.fn(),
  remove: jest.fn(),
}));

describe('Frontend State Management: useAuthStore [Zustand]', () => {
  // Membersihkan memori sebelum setiap pengujian dimulai
  beforeEach(() => {
    useAuthStore.setState({ user: null, token: null });
    jest.clearAllMocks();
    localStorage.clear();
  });

  it('[AUTH-FE-01] Harus memiliki state awal (initial state) yang kosong', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });

  it('[AUTH-FE-02] Harus berhasil menyimpan data User & Token saat login (setAuth)', () => {
    // Siapkan data dummy
    const mockUser = { id: 'user-123', email: 'test@unram.ac.id', role: 'customer', name: 'Test User' };
    const mockToken = 'mock_jwt_token_123';

    // Panggil fungsi setAuth
    useAuthStore.getState().setAuth(mockUser, mockToken);

    // Ambil state terbaru
    const state = useAuthStore.getState();

    // Validasi 1: State Zustand terisi
    expect(state.user).toEqual(mockUser);
    expect(state.token).toBe(mockToken);

    // Validasi 2: Cookies.set dipanggil dengan parameter yang benar (Aman dari kebocoran sesi)
    expect(Cookies.set).toHaveBeenCalledWith('token', mockToken, { expires: 7, path: '/' });
    expect(Cookies.set).toHaveBeenCalledWith('user_role', 'customer', { expires: 7, path: '/' });
  });

  it('[AUTH-FE-03] Harus menghapus seluruh state, cookie, dan localStorage saat logout', () => {
    // Set kondisi seolah-olah user sedang login
    useAuthStore.setState({
      user: { id: 'user-123', email: 'test@unram.ac.id', role: 'customer', name: 'Test' },
      token: 'mock_jwt_token_123'
    });
    localStorage.setItem('auth-storage', 'some_saved_data');

    // Panggil fungsi logout
    useAuthStore.getState().logout();

    // Ambil state terbaru
    const state = useAuthStore.getState();

    // Validasi 1: State Zustand kembali kosong
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();

    // Validasi 2: Cookies dihapus
    expect(Cookies.remove).toHaveBeenCalledWith('token', { path: '/' });
    expect(Cookies.remove).toHaveBeenCalledWith('user_role', { path: '/' });

    // Validasi 3: LocalStorage (Persist) terhapus bersih
    expect(localStorage.getItem('auth-storage')).toBeNull();
  });
});