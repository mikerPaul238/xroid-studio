import { CHANGE_PASSWORD, FORGOT_PASSWORD, LOGIN, LOGIN_EMAIL, LOGIN_EMAIL_V2, REGISTER, REGISTER_EMAIL } from '@src/auth/urls';
import { COOKIE_XROID_USER_INFO_KEY } from '@src/configs/constants';
import { auth } from '@src/configs/firebase';
import { AUTH } from '@src/constants/auth';
import axios from 'axios';
import { deleteCookie } from 'cookies-next';
import { signInWithEmailAndPassword, User } from 'firebase/auth';

interface IRegisterAccount {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    code: string;
}

interface IChangePassword {
    oldPassword: string;
    newPassword: string;
}

export async function registerEmailAsync(email: string, redirectURL: string) {
    const postData = {
        email,
        redirectUrl: redirectURL,
        auth: AUTH.xroid
    };

    return await axios.post(REGISTER_EMAIL, postData);
}

export async function changePassword(data: IChangePassword) {
    const resp = await axios.post(CHANGE_PASSWORD, data)
    return resp;
}

export function register(data, then) {
    axios
        .post(REGISTER, data)
        .then((response) => {
            // handle success
            if (then) then(null, response);
        })
        .catch((error) => {
            // handle error
            if (then) then(error, null);
        });
}

export async function loginEmailAsync(email: string) {
    const { data } = await axios.post<{ data: User }>(LOGIN_EMAIL, { email });

    return data;
}
export async function loginEmailV2Async(email: string) {
    return await axios.post(LOGIN_EMAIL_V2, { email });
}

export function login(email: string, password: string, then) {
    deleteCookie(COOKIE_XROID_USER_INFO_KEY);
    const postData = {
        email,
        password,
        redirect_url: window.location.origin + '/login',
    };
    axios
        .post(LOGIN, postData)
        .then((res) => {
            if (then) then(null, res);
        })
        .catch((e) => {
            if (then) then(e, null);
        });
}

export async function loginAsync(email, password, params = {}) {
    deleteCookie(COOKIE_XROID_USER_INFO_KEY);
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return user;
}

export const registerAccount = async ({ email, password, firstName, lastName, code }: IRegisterAccount) => {
    await axios.post(REGISTER, {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        code,
    });
};

export const forgotPassword = async (params: { email: string; redirectURL: string }) => {
    await axios.post(FORGOT_PASSWORD, {
        email: params.email,
        redirect_url: params.redirectURL,
        auth: AUTH.xroid
    });
};