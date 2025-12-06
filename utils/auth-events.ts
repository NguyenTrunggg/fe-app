export type LogoutListener = () => void;

let logoutListeners: LogoutListener[] = [];

export const authEvents = {
  /**
   * Đăng ký lắng nghe sự kiện logout toàn cục
   * Trả về hàm để hủy đăng ký khi unmount
   */
  onLogout(listener: LogoutListener): () => void {
    logoutListeners.push(listener);
    return () => {
      logoutListeners = logoutListeners.filter((l) => l !== listener);
    };
  },

  /**
   * Phát sự kiện logout cho toàn bộ app
   */
  emitLogout(): void {
    logoutListeners.forEach((listener) => {
      try {
        listener();
      } catch (error) {
        console.error('[AuthEvents] Error in logout listener:', error);
      }
    });
  },
};


