declare namespace chrome {
  namespace runtime {
    function sendMessage<T = any>(
      message: any,
      callback?: (response: T) => void
    ): void;
    const onMessage: {
      addListener(callback: (message: any, sender: any, sendResponse: (response?: any) => void) => void): void;
    };
    const lastError: { message?: string } | undefined;
  }
  namespace alarms {
    function create(name: string, alarmInfo: { delayInMinutes?: number; periodInMinutes?: number }): void;
    const onAlarm: {
      addListener(callback: (alarm: { name: string }) => void): void;
    };
  }
  namespace notifications {
    function create(notificationId: string | undefined, options: {
      type: 'basic';
      iconUrl: string;
      title: string;
      message: string;
      priority?: number;
    }): void;
  }
}

interface Window {
  chrome: typeof chrome;
}