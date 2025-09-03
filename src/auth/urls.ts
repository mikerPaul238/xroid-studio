export const API_PREFIX = process.env.NEXT_PUBLIC_MENTOROID_API;
export const BASE_API_URL = process.env.NEXT_PUBLIC_MENTOROID_API;
export const BASE_API_URL_V2 = process.env.NEXT_PUBLIC_MENTOROID_API + '/v2';
export const METAMORS_PREFIX = process.env.REACT_APP_METAMORS_PREFIX;
export const MENTOROID_PREFIX = process.env.NEXT_STUDIO_XROID_URL;

export const HEALTHCHECK_URL = API_PREFIX + '/healthcheck';
export const REGISTER_EMAIL = BASE_API_URL + '/v2/signup';
export const REGISTER = BASE_API_URL + '/v2/signup-complete';
export const LOGIN_EMAIL = BASE_API_URL + '/v2/login';
export const CHANGE_PASSWORD = BASE_API_URL + '/v2/change-password';
export const FRESH_TOKEN = BASE_API_URL + '/v2/refresh';
export const FORGOT_PASSWORD = BASE_API_URL_V2 + '/forgot-password';
export const LOGIN_EMAIL_V2 = API_PREFIX + '/login-xroid';
export const LOGIN = API_PREFIX + '/login2';
export const USER_INFO = API_PREFIX + '/getuserdata';
export const CHANGE_ACCOUNT_INFO_URL = API_PREFIX + '/change-account-info';
export const LOGOUT_URL = BASE_API_URL + '/v2/logout';
export const FORGOT_PASSWORD_URL = BASE_API_URL_V2 + '/forgot-password';
export const REFRESH_TOKEN_URL = API_PREFIX + '/refresh';
export const DELETE_ACCOUNT = API_PREFIX + '/account/delete';

export const CREATE_DATA_STRUCTURE = BASE_API_URL + '/v2/data-structure/create';
export const DELETE_DATA_STRUCTURE = BASE_API_URL + '/v2/data-structure/delete';
export const CREATE_TEXT = BASE_API_URL + '/v2/texts/create';
export const GET_ALL_TEXT = BASE_API_URL + '/v2/texts';

export const ADMIN_BANNER = BASE_API_URL + '/v2/banners';
export const ADMIN_POPUP = BASE_API_URL + '/v2/popups';

export const DATA_STRUCTURE_URL = BASE_API_URL_V2 + '/data-structure';
export const CHAPTER_API_V2 = BASE_API_URL_V2 + '/chapters';
export const USER = BASE_API_URL_V2 + '/user';
export const USER_TOKEN = BASE_API_URL_V2 + '/user-token';
export const CONTENTS = BASE_API_URL_V2 + '/contents';
export const SLIDE_URL = BASE_API_URL_V2 + '/slides';
export const SHEET_URL = BASE_API_URL_V2 + '/sheets';
export const BANNER_URL = BASE_API_URL_V2 + '/banners';
export const POPUP_URL = BASE_API_URL_V2 + '/popups';
export const STUDIO_URL = BASE_API_URL_V2 + '/studios';
export const LLM_MODELS_URL = BASE_API_URL_V2 + '/llmModels';
export const CATEGORIES_URL = BASE_API_URL_V2 + '/categories';
export const PROMPT_CATEGORIES_URL = BASE_API_URL_V2 + '/prompt/categories';
export const PROMPTS_URL = BASE_API_URL_V2 + '/prompts';
export const ENECOLOR_RANK_SETTING = BASE_API_URL_V2 + '/enecolorRanks';

export const CHARACTER = BASE_API_URL_V2 + '/characters';
export const OGP = BASE_API_URL_V2 + '/ogp';
export const EXTRA_CHAPTER = BASE_API_URL_V2 + '/extra-chapters';
export const ROIDS_TEMPLATE = BASE_API_URL_V2 + '/uRoids';
export const ENECOLORS = BASE_API_URL_V2 + '/enecolors';
export const ASSOCIATE_AI = BASE_API_URL_V2 + '/qaDocuments-structs';
export const ASSOCIATE_AI_V2 = BASE_API_URL_V2 + '/qaDocuments';
export const CUBEHISTORY = BASE_API_URL_V2 + '/cube-histories';
export const INQUIRY_URL = BASE_API_URL_V2 + '/inquiry';
export const PACKAGE_LIST_URL = BASE_API_URL_V2 + '/packages/all';
export const PACKAGE_URL = BASE_API_URL_V2 + '/packages';
