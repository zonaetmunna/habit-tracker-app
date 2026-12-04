const EXPO_PUSH_URL = 'https://exp.host/--/api/v2/push/send';
// Expo accepts at most 100 messages per request.
const BATCH_SIZE = 100;

export type PushMessage = {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
};

type PushTicket = { status: 'ok' | 'error'; message?: string; details?: { error?: string } };

// Sends the messages and returns the tokens Expo reported as no longer registered.
export async function sendPushMessages(messages: PushMessage[]): Promise<string[]> {
  const deadTokens: string[] = [];
  const accessToken = Deno.env.get('EXPO_ACCESS_TOKEN');

  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    const batch = messages.slice(i, i + BATCH_SIZE);
    const response = await fetch(EXPO_PUSH_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(batch.map((message) => ({ ...message, sound: 'default' }))),
    });

    if (!response.ok) {
      throw new Error(`expo push failed: ${response.status} ${await response.text()}`);
    }

    // Tickets come back in the same order as the messages.
    const { data: tickets } = (await response.json()) as { data: PushTicket[] };
    tickets.forEach((ticket, index) => {
      if (ticket.details?.error === 'DeviceNotRegistered') {
        deadTokens.push(batch[index].to);
      } else if (ticket.status === 'error') {
        console.warn('push ticket error', ticket.message);
      }
    });
  }

  return deadTokens;
}
