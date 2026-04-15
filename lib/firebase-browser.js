"use client";

function hasPlaceholderConfig(config) {
  if (!config) return true;

  return Object.values(config).some((value) =>
    typeof value === "string" ? value.includes("YOUR_") : false
  );
}

export function getFirebaseDatabase() {
  if (typeof window === "undefined") {
    return null;
  }

  const firebase = window.firebase;
  const firebaseConfig = window.firebaseConfig;

  if (!firebase || !firebaseConfig || hasPlaceholderConfig(firebaseConfig)) {
    return null;
  }

  if (!window.__solarFirebaseApp) {
    if (!firebase.apps || firebase.apps.length === 0) {
      window.__solarFirebaseApp = firebase.initializeApp(firebaseConfig);
    } else {
      window.__solarFirebaseApp = firebase.app();
    }
  }

  return firebase.database();
}

export function subscribeToFirebase(path, onData, onError) {
  const db = getFirebaseDatabase();

  if (!db) {
    return null;
  }

  const ref = db.ref(path);
  const handleValue = (snapshot) => onData(snapshot.val());
  const handleError = (error) => {
    if (onError) {
      onError(error);
    }
  };

  ref.on("value", handleValue, handleError);

  return () => {
    ref.off("value", handleValue);
  };
}
