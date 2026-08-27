import { Flex, Heading, Text } from '@radix-ui/themes';

export function PageLoading({ message = 'Loading…' }: { message?: string }) {
  return (
    <Flex align="center" justify="center" className="min-h-screen" direction="column" gap="3">
      <Heading size="4">Timed Fit Admin</Heading>
      <Text color="gray">{message}</Text>
    </Flex>
  );
}
