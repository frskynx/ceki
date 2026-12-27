export interface GoogleAndroidRedirect {
  scheme: string;
  uri: string;
}

export declare function googleRedirectForClient(clientId: string): GoogleAndroidRedirect | null;
