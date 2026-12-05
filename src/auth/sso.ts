import * as AppleAuthentication from 'expo-apple-authentication';
import * as AuthSession from 'expo-auth-session';
import * as Facebook from 'expo-auth-session/providers/facebook';
import * as Google from 'expo-auth-session/providers/google';
import Constants from 'expo-constants';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { saveClientSession, type ClientProfile, type SsoProvider } from './clientAuth';

WebBrowser.maybeCompleteAuthSession();

export type SsoResult =
  | { profile: ClientProfile }
  | { error: 'notConfigured' | 'cancelled' | 'unavailable' | 'failed' };

function extra(): { googleClientId?: string; facebookAppId?: string } {
  return (Constants.expoConfig?.extra ?? {}) as { googleClientId?: string; facebookAppId?: string };
}

function redirectUri(): string {
  return AuthSession.makeRedirectUri({ scheme: 'wini', path: 'auth' });
}

async function fetchJson(url: string, accessToken: string) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.ok ? response.json() : null;
}

export async function signInWithGoogle(): Promise<SsoResult> {
  const clientId = extra().googleClientId;

  if (!clientId) {
    return { error: 'notConfigured' };
  }

  try {
    const request = new AuthSession.AuthRequest({
      clientId,
      redirectUri: redirectUri(),
      responseType: AuthSession.ResponseType.Token,
      scopes: ['openid', 'profile', 'email'],
    });

    const result = await request.promptAsync(Google.discovery);

    if (result.type === 'cancel' || result.type === 'dismiss') {
      return { error: 'cancelled' };
    }

    if (result.type !== 'success') {
      return { error: 'failed' };
    }

    const accessToken = result.params.access_token;
    const info = await fetchJson('https://openidconnect.googleapis.com/v1/userinfo', accessToken);

    if (!info) {
      return { error: 'failed' };
    }

    const profile: ClientProfile = {
      id: `google:${info.sub}`,
      name: info.name ?? info.email ?? 'Google user',
      email: info.email,
      photoUrl: info.picture,
      provider: 'google',
    };
    await saveClientSession(profile);
    return { profile };
  } catch {
    return { error: 'failed' };
  }
}

export async function signInWithFacebook(): Promise<SsoResult> {
  const appId = extra().facebookAppId;

  if (!appId) {
    return { error: 'notConfigured' };
  }

  try {
    const request = new AuthSession.AuthRequest({
      clientId: appId,
      redirectUri: redirectUri(),
      responseType: AuthSession.ResponseType.Token,
      scopes: ['public_profile', 'email'],
    });

    const result = await request.promptAsync(Facebook.discovery);

    if (result.type === 'cancel' || result.type === 'dismiss') {
      return { error: 'cancelled' };
    }

    if (result.type !== 'success') {
      return { error: 'failed' };
    }

    const accessToken = result.params.access_token;
    const info = await fetchJson(
      'https://graph.facebook.com/me?fields=id,name,email,picture.type(large)',
      accessToken,
    );

    if (!info) {
      return { error: 'failed' };
    }

    const profile: ClientProfile = {
      id: `facebook:${info.id}`,
      name: info.name ?? 'Facebook user',
      email: info.email,
      photoUrl: info.picture?.data?.url,
      provider: 'facebook',
    };
    await saveClientSession(profile);
    return { profile };
  } catch {
    return { error: 'failed' };
  }
}

export async function signInWithApple(): Promise<SsoResult> {
  if (Platform.OS === 'web' || !(await AppleAuthentication.isAvailableAsync())) {
    return { error: 'unavailable' };
  }

  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    const name = [credential.fullName?.givenName, credential.fullName?.familyName]
      .filter(Boolean)
      .join(' ');

    const profile: ClientProfile = {
      id: `apple:${credential.user}`,
      name: name || credential.email || 'Apple user',
      email: credential.email ?? undefined,
      provider: 'apple',
    };
    await saveClientSession(profile);
    return { profile };
  } catch (error) {
    const code = (error as { code?: string }).code;
    return { error: code === 'ERR_REQUEST_CANCELED' ? 'cancelled' : 'failed' };
  }
}

export async function signInWithProvider(provider: SsoProvider): Promise<SsoResult> {
  if (provider === 'google') {
    return signInWithGoogle();
  }

  if (provider === 'facebook') {
    return signInWithFacebook();
  }

  return signInWithApple();
}
