import "./index.css";
import React, { useState, useEffect } from "react";

const App: React.FC = () => {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    chrome.storage.sync.get("enabled", (data) => {
      setEnabled(data.enabled ?? true);
    });
  }, []);

  const sendTestNotification = () => {
    chrome.runtime.sendMessage({ type: "testNotification" }, (response) => {
      console.log("Test notification response:", response);
    });
  };

  const toggleNotifications = () => {
    const newValue = !enabled;
    setEnabled(newValue);
    chrome.storage.sync.set({ enabled: newValue });
    chrome.runtime.sendMessage({ type: "toggleAlarm", enabled: newValue });
  };

  return (
    <div style={{ width: "200px", padding: "10px" }}>
      <h1>Job Notifier</h1>
      <p>Notifications every 1 min!</p>
      <button onClick={sendTestNotification}>Test Notification</button>
      <button onClick={toggleNotifications}>
        {enabled ? "Disable" : "Enable"} Notifications
      </button>
    </div>
  );
};

export default App;
