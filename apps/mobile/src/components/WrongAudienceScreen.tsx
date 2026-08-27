import { Pressable, Text, View } from 'react-native';

export function WrongAudienceScreen({
  title,
  message,
  onSignOut,
}: {
  title: string;
  message: string;
  onSignOut: () => void;
}) {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="mb-2 text-center text-xl font-semibold">{title}</Text>
      <Text className="mb-6 text-center text-base text-neutral-600">{message}</Text>
      <Pressable onPress={onSignOut} className="rounded-lg bg-neutral-900 px-5 py-3">
        <Text className="font-medium text-white">Sign out</Text>
      </Pressable>
    </View>
  );
}
