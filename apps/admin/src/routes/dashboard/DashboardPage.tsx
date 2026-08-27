import { Button, Flex, Heading, Text } from '@radix-ui/themes';
import { useQuery } from '@apollo/client/react';
import { useAuth } from '@/context/AuthContext';
import { PageLoading } from '@/components/PageLoading';
import { ADMIN_HEALTH } from './graphql';
import type { AdminHealthQuery } from '@/generated/graphql-types';

export function DashboardPage() {
  const { clearSession } = useAuth();
  const { data, loading } = useQuery<AdminHealthQuery>(ADMIN_HEALTH);

  if (loading && !data) {
    return <PageLoading />;
  }

  return (
    <Flex align="center" justify="center" className="min-h-screen" direction="column" gap="4">
      <Heading size="8">Hello World</Heading>
      <Text color="gray">Admin dashboard is ready. API health: {data?.admin.health ?? '…'}</Text>
      <Button variant="soft" onClick={() => void clearSession()}>
        Sign out
      </Button>
    </Flex>
  );
}
