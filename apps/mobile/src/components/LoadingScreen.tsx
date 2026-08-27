import { ActivityIndicator, Text, View } from 'react-native';

export function LoadingScreen({ message = 'Loading…' }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <ActivityIndicator />
      <Text className="mt-4 text-base text-neutral-600">{message}</Text>
    </View>
  );
}
