import { request } from '../helpers/http-client.js';
import { check } from 'k6';
import { loginDuration, usersRegistered } from '../metrics/custom-metrics.js';

export function register(name, email, password) {
    const res = request('POST', `/auth/register`, {
        endpoint: 'auth_register',
        body: { name: name, email: email, password: password }
    });
    const body = res.json();
    const ok = check(res, {
        'register: status 201': (r) => r.status === 201,
        'register: retornou usuário': () => !!(body && body.user),
    });
    if (ok) { usersRegistered.add(1); }
    return ok ? body.user : null;
}

export function login(email, password) {
    const res = request('POST', `/auth/login`, {
        endpoint: 'auth_login',
        body: { email, password }
    });
    loginDuration.add(res.timings.duration);
    const body = res.json();
    const ok = check(res, {
        'login: status 200': (r) => r.status === 200,
        'login: retornou token': () => !!(body && body.token),
    });
    return ok ? body.token : null;
}

export function getProfile(token) {
    const res = request('GET', '/auth/me', {
        endpoint: 'auth_me',
        token,
    });
    const body = res.json();
    const ok = check(res, {
        'profile: status 200': (r) => r.status === 200,
        'profile: retornou usuário': () => !!(body && body.user),
    });
    return ok ? body.user : null;
}
