const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_BASE_URL;

const API_APP_TOKEN =
    process.env.EXPO_PUBLIC_API_APP_TOKEN;

if (!API_BASE_URL || !API_APP_TOKEN) {
    throw new Error(
        'Faltan las variables de entorno de la API. Revisa el archivo .env'
    );
}

interface ApiOptions extends RequestInit {
    token?: string | null;
}

type UnauthorizedHandler = (
    failedToken: string
) => void | Promise<void>;

let unauthorizedHandler: UnauthorizedHandler | null = null;

export const setUnauthorizedHandler = (
    handler: UnauthorizedHandler | null
) => {
    unauthorizedHandler = handler;
};

export const apiRequest = async <T>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<T> => {
    const {
        token,
        headers,
        ...requestOptions
    } = options;

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...requestOptions,
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                'x-api-token': API_APP_TOKEN,
                ...(token
                    ? { Authorization: `Bearer ${token}` }
                    : {}),
                ...headers,
            },
        }
    );

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        if (response.status === 401 && token) {
            await unauthorizedHandler?.(token);
        }

        if (response.status === 403) {
            throw new Error(
                'Acceso restringido. No tienes permisos para realizar esta acción.'
            );
        }

        throw new Error(
            data?.message || `Error en la API: ${response.status}`
        );
    }

    return data as T;
};