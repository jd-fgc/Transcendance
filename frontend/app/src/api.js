function isTokenValid(token) {
    if (!token) return false;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        const now = Math.floor(Date.now() / 1000);
        return payload.exp > now;
    } catch (e) {
        return false;
    }
}

export async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    if (token && !isTokenValid(token)) {
        console.error('Invalid token, request refused');
        localStorage.removeItem('token');
        if (window.location.pathname !== '/') {
            window.location.href = '/'; 
        }
        throw new Error('Session expired');
    }

    const isFormData = options.body instanceof FormData;

    const config = {
        ...options,
        headers: {
            ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers,
        },
    };

    const response = await fetch(endpoint, config);

    if (response.status === 401) {
        localStorage.removeItem('token');
        if (window.location.pathname !== '/') window.location.href = '/'; 
        throw new Error('Not authorized');
    }

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error HTTP ${response.status}`);
    }

    if (response.status !== 204) {
        return await response.json();
    }
    return null;
}