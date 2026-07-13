/**
 * AsyncStorage 封装工具
 * 提供类型安全的本地存储读写方法
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_INFO: 'user_info',
  QUIZ_PROGRESS: 'quiz_progress',     // 刷题进度缓存
  FAVORITES: 'favorites',             // 收藏题目ID列表
} as const;

/** 存储数据 */
async function setData(key: string, value: string): Promise<void> {
  try {
    await AsyncStorage.setItem(key, value);
  } catch (error) {
    console.error('[Storage] 写入失败:', key, error);
    throw error;
  }
}

/** 读取数据 */
async function getData(key: string): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.error('[Storage] 读取失败:', key, error);
    return null;
  }
}

/** 删除数据，返回是否成功 */
async function removeData(key: string): Promise<boolean> {
  try {
    await AsyncStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error('[Storage] 删除失败:', key, error);
    return false;
  }
}

/** 批量读取 */
async function getMultiData(keys: readonly string[]): Promise<(string | null)[]> {
  try {
    const pairs = await AsyncStorage.multiGet(keys as string[]);
    return pairs.map(p => p[1]);
  } catch (error) {
    console.error('[Storage] 批量读取失败:', error);
    return keys.map(() => null);
  }
}

/** 批量删除，返回是否成功 */
async function removeMultiData(keys: readonly string[]): Promise<boolean> {
  try {
    await AsyncStorage.multiRemove(keys as string[]);
    return true;
  } catch (error) {
    console.error('[Storage] 批量删除失败:', error);
    return false;
  }
}

/** 清空所有存储，返回是否成功 */
async function clearAll(): Promise<boolean> {
  try {
    await AsyncStorage.clear();
    return true;
  } catch (error) {
    console.error('[Storage] 清空失败:', error);
    return false;
  }
}

export const storage = {
  KEYS,
  setData,
  getData,
  removeData,
  getMultiData,
  removeMultiData,
  clearAll,
};
