export const API_STAGING_BASE_URL : string = "https://9yse07sbzb.execute-api.us-east-1.amazonaws.com";
export const API_LIVE_BASE_URL : string = "";
export const API_LOCAL_BASE_URL : string = 'http://localhost:3000';
export const SOD_IMAGE_GENERATION_API_ENDPOINT = 'http://127.0.0.1:8001';
export const GEN_URL = 'https://gabrielny-sod-data.s3.amazonaws.com/tempgen';
export const N8N_ESTIMATION_API_ENDPOINT = 'https://nein.gabrielny.com/v2/webhook/65cc3316-6f87-485e-8ae5-af763ebce65b';
export const N8N_ESTIMATION_API_ENDPOINT2 = 'https://nein.gabrielny.com/v2/webhook/65cc3316-6f87-485e-8ae5-af763ebce64b\'';

export const API_PREFIX = '/api';

export const AUTH_STAGING_API_ENDPOINT = API_STAGING_BASE_URL + '/auth';
export const SOD_STAGING_API_ENDPOINT = API_STAGING_BASE_URL + API_PREFIX + '/sod';
export const UOS_STAGING_API_ENDPOINT = API_STAGING_BASE_URL + API_PREFIX + '/universalOrderSystem';
// export const SOD_STAGING_API_ENDPOINT = API_LOCAL_BASE_URL + API_PREFIX + '/sod';

export const AUTH_LIVE_API_ENDPOINT = API_LIVE_BASE_URL + '/auth';
export const AUTH_LIVE_CAD_API_ENDPOINT = API_LIVE_BASE_URL + '/auth-ca';
export const SOD_LIVE_API_ENDPOINT = API_LIVE_BASE_URL + API_PREFIX + '/sod';
export const UOS_LIVE_API_ENDPOINT = API_LIVE_BASE_URL + API_PREFIX + '/universalOrderSystem';
