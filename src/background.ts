chrome.runtime.onInstalled.addListener(() => {
  console.log("Extension installed");
  chrome.alarms.create("jobNotifier", { periodInMinutes: 1 });
});

async function i() {
  await new Audio(chrome.runtime.getURL("notification.mp3"))
    .play()
    .catch((o) => console.error("Audio play error:", o));
}

type Title = {
  title: string;
};

chrome.alarms.onAlarm.addListener(async (e) => {
  console.log("Alarm triggered:", e.name);
  if (e.name === "jobNotifier") {
    try {
      const response = await fetch("http://localhost:8080/v1/api/jobs");
      const data = await response.json();
      const jobs = data.data || [{ title: "No New Jobs" }] || [];
      jobs?.forEach((r: Title) => {
        console.log("Notifying job:", r.title);
        i();
        chrome.notifications.create({
          type: "basic",
          iconUrl: "icon.png",
          title: "New Job Alert!",
          message: r?.title,
          priority: 2,
        });
      });
    } catch (o) {
      console.error("Fetch error:", o);
      i();
      chrome.notifications.create({
        type: "basic",
        iconUrl: "icon.png",
        title: "Job Notifier",
        message: "Error fetching jobs!",
        priority: 2,
      });
    }
  }
});

chrome.runtime.onMessage.addListener((e, _o, t) => {
  if (e.type === "testNotification") {
    console.log("Test notification triggered");
    i();
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icon.png",
      title: "Test Notification",
      message: "This is a test notification, bro!",
      priority: 2,
    });
    t({ success: true });
  } else if (e.type === "toggleAlarm") {
    console.log("Toggling alarm:", e.enabled);
    if (e.enabled) {
      chrome.alarms.create("jobNotifier", { periodInMinutes: 1 });
    } else {
      chrome.alarms.clear("jobNotifier");
    }
    t({ success: true });
  }
  return true;
});
