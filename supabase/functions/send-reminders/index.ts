import { createClient } from 'jsr:@supabase/supabase-js@2';

import { sendPushMessages, type PushMessage } from '../_shared/expo.ts';

type DueReminder = { habit_id: string; title: string; user_id: string; expo_push_token: string };

const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

Deno.serve(async (req) => {
  // Only pg_cron (which sends the service role key) may trigger a send.
  if (req.headers.get('Authorization') !== `Bearer ${serviceRoleKey}`) {
    return new Response('forbidden', { status: 403 });
  }

  const { data, error } = await supabase.rpc('due_habit_reminders', { window_minutes: 15 });
  if (error) {
    console.error('due_habit_reminders failed', error.message);
    return new Response(error.message, { status: 500 });
  }

  const reminders = data as DueReminder[];
  const messages: PushMessage[] = reminders.map((reminder) => ({
    to: reminder.expo_push_token,
    title: 'Habit reminder',
    body: `Time for: ${reminder.title}`,
    data: { habitId: reminder.habit_id },
  }));

  const deadTokens = await sendPushMessages(messages);

  if (deadTokens.length > 0) {
    await supabase
      .from('profiles')
      .update({ expo_push_token: null })
      .in('expo_push_token', deadTokens);
  }

  return Response.json({ sent: messages.length, cleared: deadTokens.length });
});
