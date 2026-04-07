import type { NextApiRequest, NextApiResponse } from 'next';

export const getBlob = async (endpoint: string) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error('API base URL not configured');
  const response = await fetch(`${baseUrl}${endpoint}`, {
    next: { revalidate: 600 },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.blob();
};

export const post = async (endpoint: string, data: any) => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!baseUrl) throw new Error('API base URL not configured');
  const response = await fetch(`${baseUrl}/api${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
    next: { revalidate: 600 },
  });
  if (!response.ok) {
    throw new Error('Network response was not ok');
  }
  return response.json();
};

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}

export async function get(relativeURL: string): Promise<ApiResponse<any>> {
  const apiHost = process.env.NEXT_PUBLIC_API_BASE_URL;
  const isCachingEnabled =
    process.env.NEXT_PRIVATE_ENABLE_CACHING?.toUpperCase() === 'TRUE';

  if (!apiHost) {
    console.warn('API base URL not configured');
    return { status: 500, data: [] };
  }

  const url = `${apiHost}/api${relativeURL}`;
  let options: any = {};
  if (isCachingEnabled) {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname;
      const tag = path
        .split('/')
        .filter((x) => x)
        .filter((x) => x !== 'api')
        .join('_');
      options = { next: { revalidate: 3600, tags: [tag] } };
    } catch (e) {
      console.warn('Failed to compute cache tag for URL:', url);
    }
  }

  if (process.env.NEXT_PRIVATE_DEBUG_CACHE) {
    console.log(`Fetching ${url} with options: ${JSON.stringify(options)}`);
  }

  try {
    const res = await fetch(url, options);
    if (res.status === 404) {
      return { status: 404, data: [] };
    }

    if(res.status === 502){
      return { status: 502, data: [] };
    }

    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}`);
    }

    return await res.json();
  } catch (error) {
    // console.error('Error fetching data:', relativeURL, error);
    return { status: 500, data: [] };
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { url } = req.query;
    if (!url || typeof url !== 'string') return res.status(400).send('Missing URL');

    const response = await fetch(url);
    if (!response.ok) return res.status(500).send('Failed to fetch PDF');

    const buffer = await response.arrayBuffer();
    res.setHeader('Content-Type', 'application/pdf');
    res.send(Buffer.from(buffer));
  } catch (err) {
    res.status(500).send('Error fetching PDF');
  }
}