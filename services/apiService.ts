import { UserSettings } from '../types';

export interface ApiResponse {
  success: boolean;
  data?: any;
  error?: string;
}

/**
 * Publishes an image post to a Facebook Page.
 */
export const publishToFacebook = async (
  settings: UserSettings,
  imageUrl: string,
  caption: string
): Promise<ApiResponse> => {
  if (!settings.facebookPageId || !settings.pageAccessToken) {
    return { success: false, error: 'Missing Facebook Page ID or Access Token' };
  }

  const url = `https://graph.facebook.com/v18.0/${settings.facebookPageId}/photos`;
  
  try {
    const params = new URLSearchParams({
      url: imageUrl,
      caption: caption,
      access_token: settings.pageAccessToken,
      published: 'true',
    });

    const response = await fetch(`${url}?${params.toString()}`, {
      method: 'POST',
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.error?.message || 'Unknown Facebook API error', data };
    }

    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
};

/**
 * Publishes an image post to an Instagram Business Account.
 * Requires 2 steps: Create Media Container -> Publish Media.
 */
export const publishToInstagram = async (
  settings: UserSettings,
  imageUrl: string,
  caption: string
): Promise<ApiResponse> => {
  if (!settings.instagramBusinessId || !settings.pageAccessToken) {
    return { success: false, error: 'Missing Instagram Business ID or Access Token' };
  }

  try {
    // Step 1: Create Media Container
    const createUrl = `https://graph.facebook.com/v18.0/${settings.instagramBusinessId}/media`;
    const createParams = new URLSearchParams({
      image_url: imageUrl,
      caption: caption,
      access_token: settings.pageAccessToken,
    });

    const createRes = await fetch(`${createUrl}?${createParams.toString()}`, {
      method: 'POST',
    });
    const createData = await createRes.json();

    if (!createRes.ok || !createData.id) {
      return { 
        success: false, 
        error: createData.error?.message || 'Failed to create IG media container', 
        data: createData 
      };
    }

    const creationId = createData.id;

    // Step 2: Publish Media
    const publishUrl = `https://graph.facebook.com/v18.0/${settings.instagramBusinessId}/media_publish`;
    const publishParams = new URLSearchParams({
      creation_id: creationId,
      access_token: settings.pageAccessToken,
    });

    const publishRes = await fetch(`${publishUrl}?${publishParams.toString()}`, {
      method: 'POST',
    });
    const publishData = await publishRes.json();

    if (!publishRes.ok) {
      return { 
        success: false, 
        error: publishData.error?.message || 'Failed to publish IG media', 
        data: publishData 
      };
    }

    return { success: true, data: publishData };

  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
};

/**
 * Fetches the user's Facebook Pages and connected Instagram accounts.
 * Useful for auto-filling settings.
 */
export const fetchFacebookPages = async (accessToken: string): Promise<ApiResponse> => {
  try {
    // We request the page access_token as well, so we can use the specific page token for better security/permissions
    const url = `https://graph.facebook.com/v18.0/me/accounts?fields=name,id,access_token,instagram_business_account,picture{url}&access_token=${accessToken}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
        return { success: false, error: data.error?.message || 'Failed to fetch pages', data };
    }

    return { success: true, data };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
};