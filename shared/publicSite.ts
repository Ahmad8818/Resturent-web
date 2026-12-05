interface FirebaseWebSettings {
    apiKey: string;
    authDomain: string;
    projectId: string;
    appId: string;
    storageBucket?: string;
    messagingSenderId?: string;
}

declare global {
    interface Window {
        DINORA_SITE?: { firebase?: FirebaseWebSettings; restaurantSlug?: string };
    }
}

export const publicSite = window.DINORA_SITE ?? {};
