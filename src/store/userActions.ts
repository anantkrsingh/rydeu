import { AppDispatch } from './store';
import { loginSuccess, setLoading, logout } from './userSlice';
import { LoginResponse } from '../types/login';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://api-staging.rydeu.com';

export const loginUser = (email: string, password: string, type: string = 'customer') => {
  return async (dispatch: AppDispatch) => {
    try {
      dispatch(setLoading(true));
      const response = await axios.post<LoginResponse>(
        `${API_BASE_URL}/api/login`,
        {
          email,
          password,
          type,
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.status === 200 && response.data.data) {
        const { user, token } = response.data.data;
        dispatch(loginSuccess({ user, token }));
        
        // Save to AsyncStorage
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(user));
        await AsyncStorage.setItem('isSignedIn', 'true');
        
        return { success: true };
      } else {
        dispatch(setLoading(false));
        return { success: false, error: response.data.message || 'Login failed' };
      }
    } catch (error: any) {
      dispatch(setLoading(false));
      return {
        success: false,
        error: error.response?.data?.message || error.message || 'An error occurred during login',
      };
    }
  };
};

export const logoutUser = () => {
  return async (dispatch: AppDispatch) => {
    try {
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
      await AsyncStorage.removeItem('isSignedIn');
      dispatch(logout());
    } catch (error) {
      console.error('Error during logout:', error);
      dispatch(logout());
    }
  };
};

export const checkAuthState = () => {
  return async (dispatch: AppDispatch) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userData = await AsyncStorage.getItem('userData');
      const isSignedIn = await AsyncStorage.getItem('isSignedIn');

      if (token && userData && isSignedIn === 'true') {
        const user = JSON.parse(userData);
        dispatch(loginSuccess({ user, token }));
      } else {
        dispatch(logout());
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      dispatch(logout());
    }
  };
};
