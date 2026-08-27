import { Pressable, Text, View } from 'react-native';
import { useFocusedQuery } from '@/hooks/useFocusedQuery';
import { useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ME } from '@/app/graphql';
import type { MeQuery } from '@/generated/graphql-types';

export default function HomeScreen() {
  const { clearSession } = useAuth();
  const { data, loading } = useFocusedQuery<MeQuery>(ME);

  if (loading && !data) {
    return <LoadingScreen />;
  }

  return (
    <View className="flex-1 items-center justify-center bg-white px-6">
      <Text className="mb-2 text-3xl font-semibold">Hello World</Text>
      <Text className="mb-8 text-center text-base text-neutral-600">
        Timed Fit is ready. {data?.me?.email ? `Signed in as ${data.me.email}.` : ''}
      </Text>
      <Pressable onPress={() => void clearSession()} className="rounded-lg bg-neutral-900 px-5 py-3">
        <Text className="font-medium text-white">Sign out</Text>
      </Pressable>
    </View>
  );
}
