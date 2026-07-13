import React from 'react';
import { StatusBar, LogBox, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';

// 开发模式下禁用 LogBox，避免原始 JSON 错误对象在屏幕底部显示
LogBox.ignoreAllLogs(true);

/**
 * 内层组件：必须在 SafeAreaProvider 内部才能使用 useSafeAreaInsets
 * 通过安全区域插入顶部 padding，防止状态栏遮挡内容
 */
function AppContent() {
  const insets = useSafeAreaInsets();
  return (
    <>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="transparent"
        translucent={true}
      />
      <View style={{ flex: 1, paddingTop: insets.top, backgroundColor: '#F7F7F7' }}>
        <AppNavigator />
      </View>
    </>
  );
}

/**
 * 无师APP 应用入口
 */
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
