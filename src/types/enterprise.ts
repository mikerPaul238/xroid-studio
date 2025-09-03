export type TEnterpriseSetting = {
    studioKey?: string;
    openAPIKey?: string;
    endpoint?: string;
    disableEndButton?: boolean;
    isPublic?: boolean;
    isEnterprise?: boolean;
    firebaseConfig?: any;
};

export type FirebaseConfig = {
    apiKey?: string;
    authDomain?: string;
    databaseURL?: string;
    projectId?: string;
    storageBucket?: string;
    messagingSenderId?: string;
    appId?: string;
    measurementId?: string;
};
