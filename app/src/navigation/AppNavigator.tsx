import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, createNavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/HomeScreen';
import { ChapterListScreen } from '../screens/ChapterListScreen';
import { QuizScreen } from '../screens/QuizScreen';
import { ExplanationScreen } from '../screens/ExplanationScreen';
import { ErrorBookScreen } from '../screens/ErrorBookScreen';
import { MembershipScreen } from '../screens/MembershipScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { SplashScreen } from '../screens/SplashScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { Colors } from '../constants/theme';
import { authEvents } from '../services/authEvents';
import { useAuthStore } from '../stores/authStore';

export const navigationRef = createNavigationContainerRef();

// Stack Navigator（页面栈）
const Stack = createStackNavigator();
// Tab Navigator（底部标签栏）
const Tab = createBottomTabNavigator();

/**
 * 底部Tab导航（首页 / 题库 / 我的）
 */
function MainTabs() {
  /** 简易文字图标（无第三方图标库依赖） */
  const TabIcon = ({ name, color }: { name: string; color: string }) => {
    const iconMap: Record<string, string> = {
      home: '🏠',
      book: '📚',
      person: '👤',
    };
    return (
      <React.Fragment>
        {React.createElement(
          require('react-native').Text,
          { style: { fontSize: 20, color } },
          iconMap[name] || '●',
        )}
      </React.Fragment>
    );
  };

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.primary.blue,
        tabBarInactiveTintColor: Colors.text.tertiary,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: Colors.border.light,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500' as const,
          marginTop: 2,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ focused, color }) => <TabIcon name="home" color={color} />,
        }}
      />
      <Tab.Screen
        name="Quizzes"
        component={ChapterListScreen}
        options={{
          tabBarLabel: '题库',
          tabBarIcon: ({ focused, color }) => <TabIcon name="book" color={color} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: '我的',
          tabBarIcon: ({ focused, color }) => <TabIcon name="person" color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * 全局导航配置
 * 包含：启动页 → 登录页(未登录时) → 主Tab → 各功能页面栈
 */
export function AppNavigator() {
  const setUser = useAuthStore((s) => s.setUser);

  // 监听 Token 失效事件，自动跳转登录页
  useEffect(() => {
    const unsub = authEvents.onLogout((reason) => {
      setUser(null);
      // 延迟跳转，确保 Alert 在导航前弹出
      if (reason) {
        const { Alert } = require('react-native');
        Alert.alert('登录失效', reason, [{
          text: '确定',
          onPress: () => {
            if (navigationRef.isReady()) {
              navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
            }
          },
        }]);
      } else if (navigationRef.isReady()) {
        navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
      }
    });
    return unsub;
  }, [setUser]);

  return (
    <NavigationContainer
      ref={navigationRef}
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: Colors.primary.blue,
          background: Colors.background.page,
          card: Colors.background.card,
          text: Colors.text.primary,
          border: Colors.border.default,
          notification: Colors.primary.orange,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* 启动页 */}
        <Stack.Screen name="Splash" component={SplashScreen} />
        
        {/* 千人千面：首次启动引导 */}
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />

        {/* 认证流程 */}
        <Stack.Screen name="Login" component={LoginScreen} />

        {/* 主界面 */}
        <Stack.Screen name="MainTabs" component={MainTabs} />

        {/* 刷题相关页面 */}
        <Stack.Screen 
          name="ChapterList" 
          component={ChapterListScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen 
          name="Quiz" 
          component={QuizScreen}
          options={{ animation: 'slide_from_bottom', gestureEnabled: true }}
        />
        <Stack.Screen 
          name="Explanation" 
          component={ExplanationScreen}
          options={{ animation: 'slide_from_right' }}
        />

        {/* 错题本 */}
        <Stack.Screen 
          name="ErrorBook" 
          component={ErrorBookScreen}
          options={{ animation: 'slide_from_right' }}
        />

        {/* 会员购买 */}
        <Stack.Screen 
          name="Membership" 
          component={MembershipScreen}
          options={{ animation: 'slide_from_bottom', gestureEnabled: true }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
