import { Button, Flex, Heading, Text } from '@radix-ui/themes';

export function WrongAudienceScreen({ onSignOut }: { onSignOut: () => void }) {
  return (
    <Flex align="center" justify="center" className="min-h-screen" direction="column" gap="4">
      <Heading size="6">Admin portal only</Heading>
      <Text color="gray" align="center">
        This dashboard is for administrators. Sign in with an admin account.
      </Text>
      <Button onClick={onSignOut}>Sign out</Button>
    </Flex>
  );
}
