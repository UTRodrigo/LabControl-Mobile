
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'labcontrol_jwt';

// Guardar JWT
export const saveToken = async (token: string): Promise<void> => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

// Recuperar JWT
export const getToken = async (): Promise<string | null> => {
  return await SecureStore.getItemAsync(TOKEN_KEY);
};

// Eliminar JWT
export const removeToken = async (): Promise<void> => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};
